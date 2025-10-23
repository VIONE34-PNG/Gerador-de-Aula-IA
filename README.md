Gerador de Planos de Aula com IA (Supabase + Gemini)

Este projeto foi desenvolvido como parte do Teste Técnico 2 – Gerador de Planos de Aula com IA, com o objetivo de construir um sistema que gera automaticamente planos de aula personalizados, utilizando a API Gemini (Google AI Studio) e o Supabase como backend.

Objetivo

O sistema tem como finalidade gerar planos de aula completos e personalizados com base nas informações fornecidas pelo usuário, contendo:

Introdução lúdica: forma criativa e envolvente de introduzir o tema.
Objetivo BNCC: alinhado à Base Nacional Comum Curricular.

Passo a passo da atividade: 

roteiro detalhado de execução.
Rubrica de avaliação: critérios para avaliação do aprendizado.

Stack Utilizada

Backend: Node.js + Express
Banco de Dados: Supabase (PostgreSQL + Auth + RLS)
IA: Google Gemini (Google AI Studio)
Frontend: HTML, CSS e JavaScript puro

Estrutura do Projeto

projeto-gerador-plano-aula
api
index.js — Servidor Express com integração Gemini + Supabase
.env.example — Exemplo de variáveis de ambiente

sql
schema.sql — Estrutura da tabela lesson_plans com políticas RLS

web
index.html — Interface de entrada de dados
app.js — Lógica de envio e exibição do plano
style.css — Estilos e aprimoramentos de UX/UI

README.md — Documentação completa do projeto

Instalação e Configuração
1. Pré-requisitos

Node.js 18 ou superior
Conta no Supabase com projeto ativo
Chave de API do Google AI Studio (Gemini)

2. Clonar o Repositório
git clone https://github.com/usuario/gerador-planos-ia.git
cd gerador-planos-ia

3. Instalar Dependências
npm install

4. Configurar Variáveis de Ambiente

Crie um arquivo .env na pasta api/ com base no exemplo abaixo:

PORT=3000  
CORS_ORIGIN=http://localhost:3000  

GOOGLE_AI_API_KEY=sua_chave_gemini  
SUPABASE_URL=https://seu-projeto.supabase.co  
SUPABASE_SERVICE_ROLE=sua_chave_service_role  

5. Criar a Tabela no Supabase

No painel do Supabase, acesse o SQL Editor e execute o conteúdo do arquivo:

/sql/schema.sql

6. Executar o Projeto

Para ambiente de desenvolvimento:

npm run dev


Para execução padrão:

npm start


A aplicação estará disponível em:
http://localhost:3000

Modelagem de Dados

A aplicação foi estruturada para utilizar uma única tabela denominada lesson_plans, responsável por armazenar os planos de aula gerados pela inteligência artificial.
Cada registro contém os dados fornecidos pelo usuário e o plano completo retornado pela API em formato JSON.

Estrutura da tabela:

id (uuid – PK): identificador único de cada plano de aula.

user_id (uuid – FK → auth.users): referência ao usuário autenticado responsável pela criação do plano.

tema (text): tema central do conteúdo trabalhado na aula.

disciplina (text): área do conhecimento à qual o plano está vinculado.

faixa_etaria (text): grupo etário dos alunos para os quais a aula é destinada.

ano_serie (text): ano ou série escolar correspondente ao público-alvo.

duracao_min (integer): tempo estimado de duração da atividade, em minutos (entre 10 e 300).

habilidades_bncc (text – opcional): competências ou habilidades da BNCC relacionadas ao conteúdo.

objetivos_especificos (text – opcional): objetivos de aprendizagem esperados ao final da aula.

plano_json (jsonb): estrutura completa do plano de aula gerado pela IA.

created_at (timestamptz): data e hora de criação do registro.

Essa modelagem prioriza clareza, escalabilidade e integridade dos dados, garantindo que todas as informações essenciais estejam organizadas em uma única estrutura relacional, de fácil manutenção e integração com a API.

Modelo de IA Utilizado

O modelo selecionado para a geração dos planos de aula foi o Gemini 2.5 Flash, disponibilizado pelo Google AI Studio.
A escolha foi baseada em critérios técnicos que consideraram desempenho, confiabilidade e compatibilidade com a proposta do sistema.

Motivos da escolha:

Modelo mais recente e estável disponível publicamente (lançado em 2025).
Respostas rápidas, adequadas para aplicações interativas.
Suporte nativo à geração de conteúdo em JSON, facilitando o processamento e armazenamento.
Capacidade de lidar com prompts extensos (até 1 milhão de tokens).
Disponibilidade gratuita, sem necessidade de autenticação paga.
O Gemini 2.5 Flash apresentou o melhor equilíbrio entre desempenho, custo e integração técnica, sendo a opção ideal para este projeto.

Decisões Técnicas

Supabase: utilizado como backend completo (banco, autenticação e RLS).
Zod: empregado para validação robusta dos dados no backend.
Express.js: escolhido por sua estrutura leve e modular.
Frontend simples (HTML/CSS/JS): prioriza clareza, portabilidade e fácil manutenção.
Formato JSON estruturado: facilita o parsing e o armazenamento das respostas geradas pela IA.

Desafios e Soluções
Desafio	Solução Adotada
Garantir retorno em JSON válido pela IA	Sanitização e validação da resposta com JSON.parse()
Evitar falhas de comunicação com o Gemini	Tratamento de erros HTTP e fallback para respostas vazias
Garantir controle de acesso aos dados	Políticas RLS com auth.uid() no Supabase
Melhorar a experiência do usuário	Interface responsiva, campos claros e feedback visual durante a geração
Fluxo de Uso

O usuário acessa o formulário via navegador.
Preenche os campos obrigatórios e opcionais.
O sistema envia os dados à API do Gemini.
A IA retorna o plano completo em formato JSON.
O plano é exibido na interface e salvo no Supabase automaticamente.

Entregáveis

Código-fonte completo (backend e frontend).
Scripts SQL e políticas de segurança (RLS).
Documentação da escolha do modelo de IA.
README detalhado com setup, decisões e desafios.
Aplicação funcional rodando localmente.