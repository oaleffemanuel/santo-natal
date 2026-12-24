(() => {
  const CENAS = window.CENAS;
  const N = CENAS.length;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Gradientes compartilhados
  document.body.insertAdjacentHTML("afterbegin",
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <radialGradient id="gEst" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#fff6d8"/><stop offset=".45" stop-color="#f1cf7a"/><stop offset="1" stop-color="#b8862e"/></radialGradient>
    </defs></svg>`);

  // Nome do destinatário (?para=Nome)
  const params = new URLSearchParams(location.search);
  const nome = (params.get("para") || "").trim().slice(0, 40);
  if (nome) {
    $("#saudacao").textContent = nome;
    $("#final-titulo").textContent = "Feliz e Santo Natal";
    document.title = `Feliz e Santo Natal, ${nome}`;
  }

  /* ---------- CÉU ESTRELADO ---------- */
  const cv = $("#ceu"), cx = cv.getContext("2d");
  let estrelas = [], W = 0, H = 0, dpr = 1;
  function dimensiona() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const qtd = Math.round((W * H) / 5200);
    estrelas = Array.from({ length: qtd }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.2 + 0.2, f: Math.random() * Math.PI * 2, v: 0.6 + Math.random() * 1.6
    }));
  }
  let cadentes = [];
  function desenha(t) {
    cx.clearRect(0, 0, W, H);
    for (const e of estrelas) {
      const a = reduz ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(e.f + t / 1000 * e.v * 0.6));
      cx.globalAlpha = a; cx.fillStyle = "#fff4d6";
      cx.beginPath(); cx.arc(e.x, e.y, e.r, 0, 7); cx.fill();
    }
    if (!reduz && Math.random() < 0.004) cadentes.push({ x: Math.random() * W, y: Math.random() * H * 0.4, vida: 1 });
    cadentes = cadentes.filter(c => c.vida > 0);
    for (const c of cadentes) {
      cx.globalAlpha = c.vida; cx.strokeStyle = "#f1d995"; cx.lineWidth = 1.2;
      cx.beginPath(); cx.moveTo(c.x, c.y); cx.lineTo(c.x - 60, c.y - 22); cx.stroke();
      c.x += 7; c.y += 2.6; c.vida -= 0.025;
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(desenha);
  }
  addEventListener("resize", dimensiona);
  dimensiona(); requestAnimationFrame(desenha);

  /* ---------- ESTADO ---------- */
  const CHAVE = "santo-natal-vistos";
  let vistos = new Set();
  try { vistos = new Set(JSON.parse(localStorage.getItem(CHAVE) || "[]")); } catch (e) {}
  let finalMostrado = false;
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify([...vistos])); } catch (e) {} };

  /* ---------- TELAS ---------- */
  let telaAtual = "abertura";
  function mostra(id) {
    $$(".tela").forEach(t => t.classList.toggle("ativa", t.id === id));
    $$("#menu button").forEach(b => b.classList.toggle("on", b.dataset.tela === id));
    telaAtual = id;
    if (id === "carta") escreveCarta();
    if (id !== "arvore") $("#" + id).scrollTop = 0;
  }
  $$("#menu button").forEach(b => b.addEventListener("click", () => mostra(b.dataset.tela)));

  /* ---------- ABERTURA ---------- */
  let aberto = false;
  $("#estrela-abertura").addEventListener("click", () => {
    if (aberto) return; aberto = true;
    const ab = $("#abertura"), est = $("#estrela-abertura");
    ab.classList.add("saindo");
    est.classList.add("subindo");
    const r = est.getBoundingClientRect();
    est.style.transform = `translateY(${-(r.top + r.height / 2) + 60}px) scale(.45)`;
    setTimeout(() => {
      mostra("arvore");
      $("#menu").hidden = false;
      requestAnimationFrame(() => $("#arvore").classList.add("arvore-viva"));
    }, reduz ? 50 : 900);
  });

  /* ---------- ÁRVORE DE JESSÉ ---------- */
  const VB = { w: 400, h: 760 };
  const pts = CENAS.map((c, i) => {
    const lado = i % 2 === 0 ? -1 : 1;
    const amp = 100 - i * 4.5;
    return { x: 200 + lado * amp, y: 690 - i * 47, s: 74 - i * 1.6, lado };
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

  function montaVinha() {
    const svg = $("#vinha");
    const caminho = [{ x: 200, y: 726 }, { x: 198, y: 706 }, ...pts, { x: 200, y: 52 }];
    let ramos = "", folhas = "";
    const folha = (x, y, ang, tam, d) =>
      `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(0)})"><path class="folha" style="--d:${d}s" d="M0 0 C ${tam * .4} ${-tam * .5}, ${tam} ${-tam * .3}, ${tam * 1.3} 0 C ${tam} ${tam * .3}, ${tam * .4} ${tam * .5}, 0 0z"/></g>`;
    for (let i = 0; i < pts.length; i++) {
      const a = i === 0 ? { x: 196, y: 714 } : pts[i - 1], b = pts[i];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const lado = b.lado * -1;
      const ex = mx + lado * 34, ey = my - 18;
      ramos += `<path class="ramo desenha" d="M${mx},${my} Q${mx + lado * 18},${my - 22} ${ex},${ey}"/>`;
      const atraso = 0.25 + i * 0.2;
      folhas += folha(ex, ey, lado > 0 ? -25 : 205, 13, atraso + .3);
      folhas += folha(mx + lado * 14, my - 12, lado > 0 ? -70 : 250, 9, atraso + .4);
      folhas += folha(mx - lado * 8, my + 4, lado > 0 ? 160 : 20, 10, atraso + .35);
    }
    svg.innerHTML = `
      <defs>
        <linearGradient id="gCaule" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8a6326"/><stop offset=".5" stop-color="#d9b25f"/><stop offset="1" stop-color="#f6e3a8"/></linearGradient>
        <linearGradient id="gTronco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3f18"/><stop offset=".5" stop-color="#a47a2c"/><stop offset="1" stop-color="#4a3312"/></linearGradient>
        <radialGradient id="gLuz" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f1d995" stop-opacity=".35"/><stop offset="1" stop-color="#f1d995" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="200" cy="60" rx="150" ry="110" fill="url(#gLuz)"/>
      <path class="tronco" d="M166 760 C174 752 178 742 180 726 L220 726 C222 742 226 752 234 760 Z"/>
      <path d="M180 744 C170 752 160 756 150 758 M220 744 C230 752 242 756 252 758" stroke="#a47a2c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="200" cy="726" rx="20" ry="5.5" fill="#e6c77d"/>
      <ellipse cx="200" cy="726" rx="12" ry="3" fill="none" stroke="#a47a2c" stroke-width="1"/>
      ${ramos}
      <path class="caule desenha" d="${catmull(caminho)}"/>
      ${folhas}`;
    $$(".desenha", svg).forEach(p => p.style.setProperty("--len", Math.ceil(p.getTotalLength())));
  }

  function montaMedalhoes() {
    const box = $("#medalhoes");
    box.innerHTML = CENAS.map((c, i) => {
      const p = pts[i];
      return `<button class="med ${p.lado < 0 ? "esq" : "dir"} ${vistos.has(c.id) ? "visto" : ""}" data-i="${i}"
        style="left:${p.x / VB.w * 100}%;top:${p.y / VB.h * 100}%;width:${p.s / VB.w * 100}%;aspect-ratio:1;--d:${(0.5 + i * 0.2).toFixed(2)}s"
        aria-label="${i + 1}. ${c.titulo}">
        <span class="moldura"><img src="img/${c.id}-p.jpg" alt="" loading="eager" decoding="async"></span>
        <span class="num">${i + 1}</span>
        <span class="rotulo">${c.titulo}</span>
      </button>`;
    }).join("");
    $$(".med", box).forEach(b => b.addEventListener("click", () => abreCena(+b.dataset.i)));
  }

  function atualizaProgresso() {
    const n = vistos.size;
    $("#progresso").textContent = n === 0
      ? "Toque em cada enfeite, na ordem, e na estrela"
      : n < N ? `${n} de ${N} cenas contempladas` : "A árvore está completa";
    $$(".med").forEach(b => b.classList.toggle("visto", vistos.has(CENAS[+b.dataset.i].id)));
  }

  $("#estrela-topo").addEventListener("click", () => {
    if (vistos.size >= N) abreFinal(); else mostra("carta");
  });

  /* ---------- LEITOR ---------- */
  const leitor = $("#leitor");
  let atual = 0, ultimoFoco = null;
  function preenche(i) {
    const c = CENAS[i];
    atual = i;
    const img = $("#l-img");
    img.src = `img/${c.id}.jpg`; img.alt = c.obra;
    $("#l-obra").textContent = c.obra;
    $("#l-num").textContent = `${i + 1} de ${N}`;
    $("#l-titulo").textContent = c.titulo;
    $("#l-sub").textContent = c.sub;
    $("#l-cit").innerHTML = `«${c.citacao}»<cite>${c.ref}</cite>`;
    $("#l-texto").innerHTML = c.texto.map(t => `<p>${t}</p>`).join("");
    $("#l-lit").textContent = c.liturgia;
    $("#l-pag").textContent = `${i + 1} de ${N}`;
    $("#l-ant").disabled = i === 0;
    $("#l-prox").textContent = i === N - 1 ? "✦" : "›";
    $("#l-prox").setAttribute("aria-label", i === N - 1 ? "Concluir" : "Próxima cena");
    $(".leitor-card", leitor).scrollTop = 0;
    vistos.add(c.id); salva(); atualizaProgresso();
    const prox = CENAS[i + 1]; if (prox) new Image().src = `img/${prox.id}.jpg`;
  }
  function abreCena(i) {
    ultimoFoco = document.activeElement;
    preenche(i);
    leitor.hidden = false;
    document.body.style.overflow = "hidden";
    $(".fechar", leitor).focus({ preventScroll: true });
  }
  function fechaLeitor() {
    leitor.hidden = true;
    if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
    if (vistos.size >= N && !finalMostrado && telaAtual === "arvore") setTimeout(abreFinal, 350);
  }
  $("#l-ant").addEventListener("click", () => atual > 0 && preenche(atual - 1));
  $("#l-prox").addEventListener("click", () => {
    if (atual < N - 1) preenche(atual + 1);
    else { fechaLeitor(); if (telaAtual !== "arvore") abreFinal(); }
  });
  $$("[data-fechar]", leitor).forEach(e => e.addEventListener("click", fechaLeitor));

  // Gesto de deslizar
  let x0 = null, y0 = null;
  const card = $(".leitor-card", leitor);
  card.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  card.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 && atual < N - 1) preenche(atual + 1);
      if (dx > 0 && atual > 0) preenche(atual - 1);
    }
    x0 = null;
  });

  addEventListener("keydown", e => {
    if (!leitor.hidden) {
      if (e.key === "Escape") fechaLeitor();
      if (e.key === "ArrowRight" && atual < N - 1) preenche(atual + 1);
      if (e.key === "ArrowLeft" && atual > 0) preenche(atual - 1);
    } else if (!$("#final").hidden && e.key === "Escape") fechaFinal();
  });

  /* ---------- FINAL ---------- */
  function abreFinal() {
    finalMostrado = true;
    $("#final").hidden = false;
    $("#final .fechar").focus({ preventScroll: true });
  }
  function fechaFinal() { $("#final").hidden = true; }
  $$("#final [data-fechar]").forEach(e => e.addEventListener("click", fechaFinal));
  $("#final-carta").addEventListener("click", () => { fechaFinal(); mostra("carta"); });

  /* ---------- LINHA DO TEMPO ---------- */
  function montaLinha() {
    $("#linha-lista").innerHTML = CENAS.map((c, i) => `
      <li class="passo">
        <span class="marca">${i + 1}</span>
        <img src="img/${c.id}.jpg" alt="${c.obra}" loading="lazy" decoding="async" data-i="${i}">
        <p class="obra">${c.obra}</p>
        <h3>${c.titulo}</h3>
        <p class="sub">${c.sub}</p>
        <blockquote>«${c.citacao}»<cite>${c.ref}</cite></blockquote>
        ${c.texto.map(t => `<p>${t}</p>`).join("")}
        <span class="lit">${c.liturgia}</span>
      </li>`).join("");
    $("#linha").insertAdjacentHTML("beforeend",
      `<p class="creditos-linha">Pinturas em domínio público, via Wikimedia Commons. Citações bíblicas em tradução livre da Vulgata.</p>`);
    $$("#linha-lista img").forEach(img => img.addEventListener("click", () => abreCena(+img.dataset.i)));
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("visivel"); io.unobserve(en.target); }
    }), { root: $("#linha"), threshold: 0.12 });
    $$(".passo").forEach(p => io.observe(p));
  }

  /* ---------- ABAS (latim / português / calendários) ---------- */
  $$(".alterna").forEach(grupo => {
    const botoes = $$("button", grupo);
    botoes.forEach(b => b.addEventListener("click", () => {
      botoes.forEach(o => { o.classList.toggle("on", o === b); $("#" + o.dataset.alvo).hidden = o !== b; });
    }));
  });
  $$(".indice a").forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    const alvo = $(a.getAttribute("href"));
    $("#padres").scrollTo({ top: alvo.offsetTop - 12, behavior: reduz ? "auto" : "smooth" });
  }));

  /* ---------- CARTA ---------- */
  const CARTA = [
    nome ? `${nome},` : "Que alegria te escrever neste Natal.",
    "Este ano quis te mandar algo um pouco diferente de uma imagem no WhatsApp. Montei esta pequena árvore à maneira da antiga Árvore de Jessé, que a Igreja pinta nos vitrais: cada enfeite é um passo que Deus deu até nós, da promessa no Éden à casa de Nazaré, com a Palavra e uma pintura dos mestres que rezaram com o pincel.",
    "Percorra com calma, como quem se ajoelha diante do presépio. E que o Menino encontre em você uma casa aquecida, e não uma hospedaria sem lugar.",
    "Rezo por você e pelos seus nestes dias santos. Lembre-se de mim também diante da manjedoura.",
    "Feliz e Santo Natal!"
  ];
  let cartaEscrita = false;
  function escreveCarta() {
    if (cartaEscrita) return; cartaEscrita = true;
    const el = $("#carta-texto");
    const assin = `<p class="assin">Com amizade, Aleff</p>`;
    if (reduz) { el.innerHTML = CARTA.map(p => `<p>${esc(p)}</p>`).join("") + assin; return; }
    let pi = 0, ci = 0;
    el.innerHTML = "<p></p>";
    const passo = () => {
      const pEl = el.lastElementChild, txt = CARTA[pi];
      ci = Math.min(ci + 2, txt.length);
      pEl.innerHTML = esc(txt.slice(0, ci)) + '<span class="cursor"></span>';
      if (ci >= txt.length) {
        pEl.innerHTML = esc(txt);
        pi++; ci = 0;
        if (pi >= CARTA.length) { el.insertAdjacentHTML("beforeend", assin); return; }
        el.insertAdjacentHTML("beforeend", "<p></p>");
        return setTimeout(passo, 380);
      }
      setTimeout(passo, 26);
    };
    setTimeout(passo, 500);
  }
  function esc(s) { return s.replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch])); }

  montaVinha();
  montaMedalhoes();
  atualizaProgresso();
  montaLinha();
})();
