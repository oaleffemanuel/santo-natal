(() => {
  const CENAS = window.CENAS;
  const N = CENAS.length;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const palco = $("#palco"), final = $('[data-tipo="final"]');
  const params = new URLSearchParams(location.search);

  // Nome (?para=Nome)
  const nome = (params.get("para") || "").trim().slice(0, 40);
  if (nome) { $("#nome").textContent = nome; $("#nome").hidden = false; document.title = `Feliz Natal, ${nome}`; }

  // Modo padre (?padre=1 ou ?padre=0 pula a pergunta)
  let modoPadre = params.get("padre") === "1";
  if (params.has("padre")) $('[data-tipo="quiz"]').remove();
  document.body.classList.toggle("modo-padre", modoPadre);

  /* ---------- CENAS ---------- */
  CENAS.forEach((c, i) => {
    final.insertAdjacentHTML("beforebegin", `
      <section class="passo" data-tipo="cena" data-i="${i}">
        <article class="cena">
          <figure><img data-src="img/${c.id}.jpg" alt="${c.obra}"></figure>
          <div class="cena-texto">
            <p class="cena-num">${i + 1} de ${N}</p>
            <h3>${c.titulo}</h3>
            <blockquote>«${c.citacao}»<cite>${c.ref}</cite></blockquote>
            <p class="comenta so-leigo">${c.leigo}</p>
            <p class="comenta so-padre"><b>Para a homilia</b>${c.padre}</p>
            <p class="meta">Na liturgia: ${c.liturgia}<br>${c.obra}</p>
          </div>
        </article>
      </section>`);
  });

  /* ---------- MATERIAL DOS PADRES ---------- */
  $$("article", $("#tpl-padres").content).forEach(art => {
    const sec = document.createElement("section");
    sec.className = "passo";
    sec.dataset.tipo = "altar";
    const wrap = document.createElement("div");
    wrap.className = "bloco-tela";
    wrap.appendChild(art.cloneNode(true));
    sec.appendChild(wrap);
    palco.insertBefore(sec, final);
  });
  $$(".alterna").forEach(grupo => {
    const botoes = $$("button", grupo);
    botoes.forEach(b => b.addEventListener("click", () => {
      botoes.forEach(o => { o.classList.toggle("on", o === b); $("#" + o.dataset.alvo).hidden = o !== b; });
    }));
  });

  /* ---------- ÁRVORE ---------- */
  const pts = CENAS.map((c, i) => {
    const lado = i % 2 === 0 ? -1 : 1, amp = 100 - i * 4.5;
    return { x: 200 + lado * amp, y: 690 - i * 47, s: 76 - i * 1.5, lado };
  });
  function catmull(p) {
    let d = `M${p[0].x},${p[0].y}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      d += ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)},${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)},${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x},${p2.y}`;
    }
    return d;
  }
  const folha = (x, y, ang, t, d) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang})"><path class="folha" style="--d:${d}s" d="M0 0 C ${t * .4} ${-t * .5}, ${t} ${-t * .3}, ${t * 1.3} 0 C ${t} ${t * .3}, ${t * .4} ${t * .5}, 0 0z"/></g>`;
  let ramos = "", folhas = "";
  pts.forEach((b, i) => {
    const a = i === 0 ? { x: 198, y: 708 } : pts[i - 1];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, l = -b.lado, ex = mx + l * 32, ey = my - 18, at = 0.3 + i * 0.15;
    ramos += `<path class="ramo desenha" d="M${mx},${my} Q${mx + l * 16},${my - 22} ${ex},${ey}"/>`;
    folhas += folha(ex, ey, l > 0 ? -25 : 205, 12, at + .3) + folha(mx + l * 13, my - 12, l > 0 ? -70 : 250, 8, at + .4);
  });
  const svg = $("#vinha");
  svg.innerHTML = `<path class="tronco desenha" d="M172 756 C178 748 180 740 181 728 L219 728 C220 740 222 748 228 756 M181 728 C190 722 210 722 219 728 M160 756 L240 756"/>
    ${ramos}<path class="caule desenha" d="${catmull([{ x: 200, y: 728 }, { x: 198, y: 708 }, ...pts, { x: 200, y: 52 }])}"/>${folhas}`;
  $$(".desenha", svg).forEach(p => p.style.setProperty("--len", Math.ceil(p.getTotalLength())));
  $("#medalhoes").innerHTML = CENAS.map((c, i) => {
    const p = pts[i];
    return `<button class="med ${p.lado < 0 ? "esq" : "dir"}" data-i="${i}" aria-label="${i + 1}. ${c.titulo}"
      style="left:${p.x / 4}%;top:${p.y / 7.6}%;width:${p.s / 4}%;aspect-ratio:1;--d:${(0.4 + i * 0.13).toFixed(2)}s">
      <span class="moldura"><img src="img/${c.id}-p.jpg" alt=""></span><span class="num">${i + 1}</span><span class="rotulo">${c.titulo}</span></button>`;
  }).join("");
  $$(".med").forEach(b => b.addEventListener("click", () => {
    vai(passos.findIndex(p => p.dataset.tipo === "cena" && p.dataset.i === b.dataset.i));
  }));

  /* ---------- NAVEGAÇÃO ---------- */
  let passos = [], atual = 0;
  const iArvore = () => passos.findIndex(p => p.dataset.tipo === "arvore");
  function montaPassos() {
    passos = $$(".passo", palco).filter(p => p.dataset.tipo !== "altar" || modoPadre);
    $$(".passo", palco).forEach(p => { if (!passos.includes(p)) p.classList.remove("on", "antes"); });
    $("#progresso").innerHTML = passos.slice(iArvore()).map(() => "<i></i>").join("");
  }
  function carregaImg(p) {
    const img = p && $("img[data-src]", p);
    if (img) { img.src = img.dataset.src; img.removeAttribute("data-src"); }
  }
  function vai(i) {
    if (i < 0 || i >= passos.length) return;
    atual = i;
    passos.forEach((p, k) => { p.classList.toggle("on", k === i); p.classList.toggle("antes", k < i); });
    const p = passos[i], tipo = p.dataset.tipo, ia = iArvore();
    carregaImg(p); carregaImg(passos[i + 1]);
    document.body.classList.toggle("com-controles", i >= ia);
    $$("#progresso i").forEach((el, k) => el.classList.toggle("feito", k <= i - ia));
    if (tipo === "arvore") requestAnimationFrame(() => $("#tronco-wrap").classList.add("viva"));
    if (tipo === "cena") $(`.med[data-i="${p.dataset.i}"]`).classList.add("visto");
    $$(".bloco-tela, .cena-texto", p).forEach(el => el.scrollTop = 0);
    $("#rotulo").textContent =
      tipo === "cena" ? `${+p.dataset.i + 1} de ${N}` :
      tipo === "altar" ? "Para o altar" :
      tipo === "arvore" ? "Árvore de Jessé" : "";
    $("#ant").disabled = i <= ia;
    $("#prox").disabled = i === passos.length - 1;
  }

  $$('[data-ir="proximo"]').forEach(b => b.addEventListener("click", () => vai(atual + 1)));
  $$('[data-ir="inicio"]').forEach(b => b.addEventListener("click", () => vai(iArvore())));
  $$("[data-padre]").forEach(b => b.addEventListener("click", () => {
    modoPadre = b.dataset.padre === "1";
    document.body.classList.toggle("modo-padre", modoPadre);
    montaPassos();
    vai(iArvore());
  }));
  $("#prox").addEventListener("click", () => vai(atual + 1));
  $("#ant").addEventListener("click", () => vai(atual - 1));
  addEventListener("keydown", e => {
    if (!document.body.classList.contains("com-controles")) return;
    if (e.key === "ArrowRight") vai(atual + 1);
    if (e.key === "ArrowLeft" && !$("#ant").disabled) vai(atual - 1);
  });
  let x0 = null, y0 = 0;
  palco.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  palco.addEventListener("touchend", e => {
    if (x0 === null || !document.body.classList.contains("com-controles")) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) vai(atual + 1); else if (!$("#ant").disabled) vai(atual - 1);
    }
    x0 = null;
  });

  montaPassos();
  vai(0);
})();
