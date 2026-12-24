(() => {
  const CENAS = window.CENAS;
  const N = CENAS.length;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Nome do destinatário (?para=Nome)
  const nome = (new URLSearchParams(location.search).get("para") || "").trim().slice(0, 40);
  if (nome) {
    $("#nome").textContent = nome;
    $("#nome").hidden = false;
    $("#carta-abre").textContent = `${nome},`;
    document.title = `Feliz e Santo Natal, ${nome}`;
  }

  /* ---------- ÁRVORE DE JESSÉ ---------- */
  const pts = CENAS.map((c, i) => {
    const lado = i % 2 === 0 ? -1 : 1;
    const amp = 100 - i * 4.5;
    return { x: 200 + lado * amp, y: 690 - i * 47, s: 76 - i * 1.5, lado };
  });

  function catmull(p) {
    let d = `M${p[0].x},${p[0].y}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function montaArvore() {
    const caminho = [{ x: 200, y: 728 }, { x: 198, y: 708 }, ...pts, { x: 200, y: 52 }];
    const folha = (x, y, ang, t, d) =>
      `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang})"><path class="folha" style="--d:${d}s" d="M0 0 C ${t * .4} ${-t * .5}, ${t} ${-t * .3}, ${t * 1.3} 0 C ${t} ${t * .3}, ${t * .4} ${t * .5}, 0 0z"/></g>`;
    let ramos = "", folhas = "";
    pts.forEach((b, i) => {
      const a = i === 0 ? { x: 198, y: 708 } : pts[i - 1];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, l = -b.lado;
      const ex = mx + l * 32, ey = my - 18, at = 0.3 + i * 0.16;
      ramos += `<path class="ramo desenha" d="M${mx},${my} Q${mx + l * 16},${my - 22} ${ex},${ey}"/>`;
      folhas += folha(ex, ey, l > 0 ? -25 : 205, 12, at + .3) + folha(mx + l * 13, my - 12, l > 0 ? -70 : 250, 8, at + .4);
    });
    const svg = $("#vinha");
    svg.innerHTML = `
      <path class="tronco desenha" d="M172 756 C178 748 180 740 181 728 L219 728 C220 740 222 748 228 756 M181 728 C190 722 210 722 219 728 M160 756 L240 756"/>
      ${ramos}
      <path class="caule desenha" d="${catmull(caminho)}"/>
      ${folhas}`;
    $$(".desenha", svg).forEach(p => p.style.setProperty("--len", Math.ceil(p.getTotalLength())));

    $("#medalhoes").innerHTML = CENAS.map((c, i) => {
      const p = pts[i];
      return `<a class="med ${p.lado < 0 ? "esq" : "dir"}" href="#cena-${i + 1}"
        style="left:${p.x / 4}%;top:${p.y / 7.6}%;width:${p.s / 4}%;aspect-ratio:1;--d:${(0.4 + i * 0.14).toFixed(2)}s"
        aria-label="${i + 1}. ${c.titulo}">
        <span class="moldura"><img src="img/${c.id}-p.jpg" alt="" decoding="async"></span>
        <span class="num">${i + 1}</span>
        <span class="rotulo">${c.titulo}</span>
      </a>`;
    }).join("");
  }

  /* ---------- CENAS ---------- */
  function montaCenas() {
    $("#lista-cenas").innerHTML = CENAS.map((c, i) => `
      <article class="cena" id="cena-${i + 1}">
        <div class="cena-topo">
          <p class="cena-num">${i + 1} de ${N}</p>
          <h3>${c.titulo}</h3>
          <p class="sub">${c.sub}</p>
        </div>
        <figure>
          <img src="img/${c.id}.jpg" width="${c.w}" height="${c.h}" style="aspect-ratio:${c.w}/${c.h};width:min(100%, calc(72svh * ${(c.w / c.h).toFixed(4)}))" alt="${c.obra}" loading="lazy" decoding="async">
          <figcaption>${c.obra}</figcaption>
        </figure>
        <blockquote>«${c.citacao}»<cite>${c.ref}</cite></blockquote>
        ${c.texto.map(t => `<p>${t}</p>`).join("")}
        <p class="lit"><b>Na liturgia</b>${c.liturgia}</p>
        <a class="subir" href="#arvore">Voltar à árvore</a>
      </article>`).join("");
  }

  montaArvore();
  montaCenas();

  /* ---------- ANIMAÇÕES AO ROLAR ---------- */
  const io = new IntersectionObserver(ents => ents.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add(en.target.id === "tronco-wrap" ? "viva" : "visivel");
    io.unobserve(en.target);
  }), { threshold: 0.12 });
  io.observe($("#tronco-wrap"));
  $$(".cena").forEach(c => io.observe(c));

  /* ---------- BARRA DE NAVEGAÇÃO ---------- */
  const barra = $("#barra"), prog = $("#progresso-barra");
  const links = $$("#barra a");
  const secoes = links.map(a => $(a.getAttribute("href")));
  function aoRolar() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    barra.classList.toggle("visivel", y > innerHeight * 0.6);
    prog.style.width = `${h > 0 ? (y / h) * 100 : 0}%`;
    let atual = -1;
    secoes.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) atual = i; });
    links.forEach((a, i) => a.classList.toggle("on", i === atual));
  }
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* ---------- ABAS (latim / português / calendários) ---------- */
  $$(".alterna").forEach(grupo => {
    const botoes = $$("button", grupo);
    botoes.forEach(b => b.addEventListener("click", () => {
      botoes.forEach(o => { o.classList.toggle("on", o === b); $("#" + o.dataset.alvo).hidden = o !== b; });
    }));
  });
})();
