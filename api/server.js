import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const PORT = process.env.PORT || 3000;
const ORIGIN = process.env.CORS_ORIGIN || `http://localhost:${PORT}`;
const { GOOGLE_AI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE } = process.env;


if (!GOOGLE_AI_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
  console.error("Erro: variáveis de ambiente ausentes no arquivo .env");
  process.exit(1);
}

// Conexão com Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE);


const app = express();
app.use(cors({ origin: ORIGIN }));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "../web")));


const InputSchema = z.object({
  tema: z.string().min(3),
  disciplina: z.string().min(2),
  faixaEtaria: z.string().min(1),
  anoSerie: z.string().min(1),
  duracaoMin: z.coerce.number().int().positive().max(300),
  habilidadesBNCC: z.string().optional().default(""),
  objetivosEspecificos: z.string().optional().default(""),
});

// Criação do prompt para a IA
function buildPrompt(input) {
  return `
Gere um plano de aula em formato JSON com a estrutura:
{
  "introducao_ludica": "string",
  "objetivo_bncc": "string",
  "passo_a_passo": ["etapa 1", "etapa 2", "..."],
  "rubrica_avaliacao": [
    {"criterio": "Exemplo", "iniciante": "string", "intermediario": "string", "avancado": "string"}
  ]
}

Contexto:
- Tema: ${input.tema}
- Disciplina: ${input.disciplina}
- Faixa etária: ${input.faixaEtaria}
- Ano/série: ${input.anoSerie}
- Duração (min): ${input.duracaoMin}
- Habilidades BNCC: ${input.habilidadesBNCC || "N/A"}
- Objetivos específicos: ${input.objetivosEspecificos || "N/A"}

Regras:
- Retorne apenas JSON válido.
- Inclua de 5 a 8 etapas no passo_a_passo.
- A rubrica deve conter pelo menos 3 critérios de avaliação.
  `;
}

// Geração do plano
app.post("/api/generate", async (req, res) => {
  try {
    const validation = InputSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: "Dados inválidos",
        details: validation.error.errors,
      });
    }

    const input = validation.data;
    const prompt = buildPrompt(input);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GOOGLE_AI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) {
      const details = await response.text();
      return res.status(502).json({
        error: "Falha na comunicação com a API Gemini",
        details,
      });
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    if (!text) {
      return res.status(502).json({ error: "A resposta da IA veio vazia" });
    }

    const jsonText = text.replace(/^```json\s*|\s*```$/g, "").trim();

    let plan;
    try {
      plan = JSON.parse(jsonText);
    } catch {
      return res.status(502).json({
        error: "Erro ao interpretar a resposta da IA",
        raw: text,
      });
    }

    // Salva o plano gerado no Supabase
    const { data: saved, error } = await supabase
      .from("lesson_plans")
      .insert({
        tema: input.tema,
        disciplina: input.disciplina,
        faixa_etaria: input.faixaEtaria,
        ano_serie: input.anoSerie,
        duracao_min: input.duracaoMin,
        habilidades_bncc: input.habilidadesBNCC || null,
        objetivos_especificos: input.objetivosEspecificos || null,
        plano_json: plan,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        error: "Erro ao salvar no Supabase",
        details: error.message,
      });
    }

    res.json({ plan, saved });
  } catch (err) {
    console.error("Erro interno:", err);
    res.status(500).json({
      error: "Erro interno do servidor",
      details: String(err),
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
