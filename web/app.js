const form = document.getElementById("planForm");
const pretty = document.getElementById("pretty");
const result = document.getElementById("result");
const submitBtn = form.querySelector('button[type="submit"]');

function renderPlan(plan) {
  const { introducao_ludica, objetivo_bncc, passo_a_passo, rubrica_avaliacao } = plan;

  const steps = (passo_a_passo || [])
    .map((s, i) => `<li><strong>Etapa ${i + 1}:</strong> ${s}</li>`)
    .join("");

  const rubric = (rubrica_avaliacao || [])
    .map(
      (r) => `
      <div class="rubric-item">
        <h4>${r.criterio}</h4>
        <ul>
          <li><strong>Iniciante:</strong> ${r.iniciante}</li>
          <li><strong>Intermediário:</strong> ${r.intermediario}</li>
          <li><strong>Avançado:</strong> ${r.avancado}</li>
        </ul>
      </div>
    `
    )
    .join("");

  return `
    <article class="card">
      <h2>Objetivo BNCC</h2>
      <p>${objetivo_bncc || "—"}</p>

      <h2>Introdução Lúdica</h2>
      <p>${introducao_ludica || "—"}</p>

      <h2>Passo a Passo</h2>
      <ol>${steps}</ol>

      <h2>Rubrica de Avaliação</h2>
      ${rubric}
    </article>
  `;
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "Gerando..." : "Gerar plano";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  result.classList.remove("hidden");
  pretty.classList.remove("show");
  pretty.innerHTML = `<p>Gerando plano de aula...</p>`;
  setLoading(true);

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data?.error || "Falha ao gerar o plano. Tente novamente.";
      pretty.innerHTML = `<p style="color:#ff7b7b">${msg}</p>`;
      return;
    }

    pretty.innerHTML = renderPlan(data.plan);
    setTimeout(() => pretty.classList.add("show"), 80);
  } catch (err) {
    pretty.innerHTML = `<p style="color:#ff7b7b">Erro inesperado: ${String(err)}</p>`;
  } finally {
    setLoading(false);
  }
});
