(() => {
  "use strict";
  const data = window.UNIPRICE_DATA;
  const courses = data.courses;
  const money = new Intl.NumberFormat("pt-BR", {style:"currency", currency:"BRL"});
  const state = {query:"", area:"all", modality:"all", compare:new Set(), selectedId:"", discount:0};
  const byId = (id) => document.getElementById(id);
  const grid = byId("course-grid");
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const priceText = (cents) => cents == null ? "Valor não divulgado" : `${money.format(cents / 100)} <small>/ mês</small>`;
  const filteredCourses = () => courses.filter((c) => {
    const queryMatch = c.name.toLocaleLowerCase("pt-BR").includes(state.query.toLocaleLowerCase("pt-BR"));
    return queryMatch && (state.area === "all" || c.area === state.area) && (state.modality === "all" || c.modality === state.modality);
  });

  function renderCourses() {
    const list = filteredCourses();
    byId("course-count").textContent = `${list.length} ${list.length === 1 ? "curso encontrado" : "cursos encontrados"}`;
    byId("results-label").textContent = `Exibindo ${list.length} ${list.length === 1 ? "curso" : "cursos"}`;
    byId("empty-results").hidden = list.length !== 0;
    grid.innerHTML = list.map((c) => {
      const image = c.image ? `<img src="${escapeHTML(c.image)}" alt="" loading="lazy" onerror="this.closest('.course-image').classList.add('image-missing');this.remove()">` : "";
      const tags = [c.modality, c.turn].filter(Boolean).map((x) => `<span>${escapeHTML(x)}</span>`).join("");
      const checked = state.compare.has(c.id) ? "checked" : "";
      const simButton = c.price == null ? `<a class="card-action disabled" href="${data.investmentSource}" target="_blank" rel="noopener noreferrer" aria-label="Consultar valor oficial de ${escapeHTML(c.name)}">Consultar valor ↗</a>` : `<button class="card-action simulate-course" type="button" data-course="${c.id}">Simular mensalidade <span aria-hidden="true">→</span></button>`;
      return `<article class="course-card"><div class="course-image ${c.image ? "" : "image-missing"}">${image}<span class="area-tag">${escapeHTML(c.area)}</span>${c.newCourse ? '<span class="new-tag">Novo</span>' : ""}<label class="compare-check"><input type="checkbox" data-compare="${c.id}" ${checked} aria-label="Selecionar ${escapeHTML(c.name)} para comparação"><span>Comparar</span></label></div><div class="course-card-body"><h3>${escapeHTML(c.name)}</h3><div class="course-tags">${tags}</div><div class="course-price ${c.price == null ? "price-unavailable" : ""}">${priceText(c.price)}</div>${simButton}</div></article>`;
    }).join("");
    grid.querySelectorAll("[data-compare]").forEach((input) => input.addEventListener("change", () => toggleCompare(input.dataset.compare, input.checked)));
    grid.querySelectorAll(".simulate-course").forEach((button) => button.addEventListener("click", () => selectCourse(button.dataset.course, true)));
    updateCompareCount();
  }

  function toggleCompare(id, checked) {
    if (checked && state.compare.size >= 4) {
      const input = grid.querySelector(`[data-compare="${CSS.escape(id)}"]`);
      if (input) input.checked = false;
      announce("Você pode comparar até quatro cursos por vez.");
      return;
    }
    checked ? state.compare.add(id) : state.compare.delete(id);
    updateCompareCount();
    if (!byId("comparison").hidden) renderComparison();
  }

  function updateCompareCount() {
    byId("compare-count").textContent = state.compare.size;
    byId("compare-toggle").disabled = state.compare.size < 2;
  }

  function selectCourse(id, focusSimulator) {
    state.selectedId = id;
    state.discount = 0;
    byId("selecao").value = id;
    byId("desconto").value = "";
    byId("discount-error").hidden = true;
    const c = courses.find((item) => item.id === id);
    byId("simulator-status").textContent = c ? "Valores atualizados conforme o curso selecionado." : "Selecione um curso para iniciar sua simulação.";
    byId("simulator-results").hidden = !c || c.price == null;
    if (c?.price != null) {
      byId("original-price").textContent = money.format(c.price / 100);
      updateSimulation();
    }
    if (c?.price == null && c) byId("simulator-status").textContent = `${c.name}: valor ainda não publicado na tabela oficial de investimentos 2027.`;
    if (focusSimulator) byId("simulador").scrollIntoView({behavior:"smooth", block:"start"});
  }

  function updateSimulation() {
    const c = courses.find((item) => item.id === state.selectedId);
    if (!c || c.price == null) return;
    const discount = state.discount;
    // Arredonda uma única vez para centavos inteiros.
    const finalCents = Math.round(c.price * (100 - discount) / 100);
    const savedCents = c.price - finalCents;
    byId("economy-price").textContent = money.format(savedCents / 100);
    byId("final-price").textContent = money.format(finalCents / 100);
    if (!byId("comparison").hidden) renderComparison();
  }

  function renderComparison() {
    const selected = [...state.compare].map((id) => courses.find((c) => c.id === id)).filter(Boolean);
    const priced = selected.filter((c) => c.price != null);
    const min = priced.length ? Math.min(...priced.map((c) => c.price)) : 0;
    byId("comparison-body").innerHTML = selected.map((c) => {
      if (c.price == null) return `<tr><th scope="row">${escapeHTML(c.name)}</th><td colspan="4" class="comparison-unavailable">Valor não divulgado oficialmente para 2027</td></tr>`;
      const discount = state.discount;
      const finalCents = Math.round(c.price * (100 - discount) / 100);
      return `<tr><th scope="row">${escapeHTML(c.name)}</th><td>${money.format(c.price / 100)}</td><td>${discount.toLocaleString("pt-BR", {maximumFractionDigits:2})}%</td><td class="comparison-final">${money.format(finalCents / 100)}</td><td>${money.format((c.price - min) / 100)}</td></tr>`;
    }).join("");
  }

  function announce(message) {
    const status = byId("simulator-status");
    status.textContent = message;
  }

  courses.forEach((c) => {
    const option = document.createElement("option");
    option.value = c.id;
    option.textContent = c.price == null ? `${c.name} — valor não divulgado` : c.name;
    byId("selecao").append(option);
  });

  byId("search-course").addEventListener("input", (e) => {state.query = e.target.value.trim(); renderCourses();});
  byId("area-filter").addEventListener("change", (e) => {state.area = e.target.value; renderCourses();});
  byId("modality-filter").addEventListener("change", (e) => {state.modality = e.target.value; renderCourses();});
  byId("clear-filters").addEventListener("click", () => {
    byId("search-course").value = ""; byId("area-filter").value = "all"; byId("modality-filter").value = "all";
    state.query = ""; state.area = "all"; state.modality = "all"; renderCourses();
  });
  byId("selecao").addEventListener("change", (e) => selectCourse(e.target.value, false));
  byId("desconto").addEventListener("input", (e) => {
    const text = e.target.value.trim();
    if (text === "") { state.discount = 0; byId("discount-error").hidden = true; updateSimulation(); return; }
    const amount = Number(text.replace(",", "."));
    if (!Number.isFinite(amount) || amount < 0 || amount > 100) { byId("discount-error").hidden = false; return; }
    state.discount = amount; byId("discount-error").hidden = true; updateSimulation();
  });
  byId("clear-discount").addEventListener("click", () => {state.discount = 0; byId("desconto").value = ""; byId("discount-error").hidden = true; updateSimulation(); byId("desconto").focus();});
  byId("compare-toggle").addEventListener("click", () => {
    byId("comparison").hidden = false; renderComparison(); byId("comparison").scrollIntoView({behavior:"smooth", block:"start"});
  });
  byId("close-comparison").addEventListener("click", () => {byId("comparison").hidden = true;});

  const root = document.body;
  const themeButton = byId("theme-toggle");
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") root.classList.add("dark-mode");
  function syncThemeButton() {
    const dark = root.classList.contains("dark-mode");
    themeButton.textContent = dark ? "☀" : "☾";
    themeButton.setAttribute("aria-label", dark ? "Ativar tema claro" : "Ativar tema escuro");
  }
  syncThemeButton();
  themeButton.addEventListener("click", () => {
    root.classList.toggle("dark-mode"); localStorage.setItem("theme", root.classList.contains("dark-mode") ? "dark" : "light"); syncThemeButton();
  });

  const menuButton = byId("menu-toggle");
  menuButton.addEventListener("click", () => {
    const opened = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(opened)); menuButton.setAttribute("aria-label", opened ? "Fechar menu" : "Abrir menu");
    byId("main-nav").classList.toggle("nav-open", opened);
  });
  byId("main-nav").querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    menuButton.setAttribute("aria-expanded", "false"); byId("main-nav").classList.remove("nav-open");
  }));

  const dialog = byId("contact-dialog");
  byId("contact-btn").addEventListener("click", () => dialog.showModal());
  byId("close-modal").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {if (event.target === dialog) dialog.close();});
  byId("contact-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`Contato UniPrice — ${form.get("nome")}`);
    const body = encodeURIComponent(`Nome: ${form.get("nome")}\nE-mail: ${form.get("email")}\n\n${form.get("mensagem")}`);
    byId("contact-status").textContent = "Abrindo seu aplicativo de e-mail para concluir o envio.";
    window.location.href = `mailto:falecom@unimar.br?subject=${subject}&body=${body}`;
  });
  byId("current-year").textContent = new Date().getFullYear();
  renderCourses();
})();
