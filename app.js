(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = {};
  const eur = (n) => {
    const k = n % 1 ? 2 : 0;
    fmt[k] = fmt[k] || new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: k, maximumFractionDigits: 2 });
    return fmt[k].format(n);
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const live = $("#live");
  const say = (t) => { live.textContent = ""; setTimeout(() => { live.textContent = t; }, 30); };

  /* ---------- images ---------- */
  const src = (path, w) => (path.startsWith("local:") ? path.slice(6) : img(path, w));
  const srcset = (path) => (path.startsWith("local:") ? "" : `srcset="${[480, 800, 1200, 1600].map((w) => `${img(path, w)} ${w}w`).join(", ")}"`);
  const productUrl = (p) => `${SHOP}/products/${p.handle}`;

  /* ---------- variant state ---------- */
  const sel = {};   // piece key -> chosen option values
  const shot = {};  // piece key -> photo index
  const parts = (label) => label.split(" / ");
  for (const [key, p] of Object.entries(PIECES)) {
    const first = p.v.find((v) => v[2]) || p.v[0];
    sel[key] = first ? parts(first[1]) : [];
    shot[key] = 0;
    if (p.variantPhoto && first) shot[key] = p.variantPhoto[parts(first[1])[0]] ?? 0;
  }
  const HERO = "blackbike-2"; // the piece on the front page
  const hd = $(".hd");
  const current = (key) => PIECES[key].v.find((v) => v[1] === sel[key].join(" / "));
  const unit = (p, i) => (p.units && p.units[i] ? ` ${p.units[i]}` : "");
  const valueAvailable = (key, i, val) => {
    const p = PIECES[key];
    return p.v.some((v) => { const a = parts(v[1]); return v[2] && a[i] === val && a.every((x, j) => j === i || x === sel[key][j]); });
  };

  /* ---------- shared fragments ---------- */
  const PUCK = `<span class="puck" aria-hidden="true"><svg viewBox="0 0 16 16"><path class="i-plus" d="M8 2.5v11M2.5 8h11"/><path class="i-check" d="M2.8 8.6l3.4 3.3 7-7.6"/></svg></span>`;
  // the name says which piece, and still starts with the words on the button, for voice control
  const addBtn = (key, cls = "", label = `Añadir<span class="btn-x"> al carrito</span>`) =>
    `<button class="btn btn-add${cls}" type="button" data-add="${key}" aria-label="Añadir al carrito: ${esc(PIECES[key].name)}"><span class="btn-l">${label}</span>${PUCK}</button>`;
  const marks = (p) => `<dl class="marks">${p.specs.map(([v, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;

  function buy(key, small) {
    const p = PIECES[key], v = current(key), ok = !!(v && v[2]);
    const opts = p.options.map((name, i) => {
      const values = [...new Set(p.v.map((x) => parts(x[1])[i]))];
      return `<fieldset class="opt"><legend>${esc(name)}</legend><div class="chips">${values.map((val) => {
        const on = sel[key][i] === val, avail = valueAvailable(key, i, val);
        return `<button type="button" class="chip${avail ? "" : " out"}" data-piece="${key}" data-opt="${i}" data-val="${esc(val)}" aria-pressed="${on}"${avail ? "" : ` aria-label="${esc(val + unit(p, i))}, agotado"`}>${esc(val + unit(p, i))}</button>`;
      }).join("")}</div></fieldset>`;
    }).join("");
    const off = p.was ? Math.round((p.was - p.price) * 100) / 100 : 0;
    const was = p.was ? `<s class="was"><span class="sr">Antes </span>${eur(p.was)}</s><span class="save"><span aria-hidden="true">−${eur(off)}</span><span class="sr">, ahorras ${eur(off)}</span></span>` : "";
    const note = ok ? "" : `<p class="stock">${p.options.length > 1 ? "Esta combinación está agotada. Prueba otra medida." : "Esta opción está agotada ahora mismo."}</p>`;
    return `<div class="buy${small ? " buy-sm" : ""}" data-region="buy" data-piece="${key}">
      ${opts}
      <div class="buy-row">
        <p class="price"><span class="now">${eur(p.price)}</span>${was}</p>
        ${ok
          ? addBtn(key, small ? " btn-sm" : "")
          : `<button class="btn${small ? " btn-sm" : ""}" type="button" disabled>Agotado</button>`}
      </div>${note}
    </div>`;
  }

  /* photos: one swipeable strip per piece (swipe, drag, trackpad, arrow keys); arrows on hover, a segment bar below */
  const arrow = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
  // big: the full-screen viewer's copy (larger files, no "open" button)
  const bigset = (path) => (path.startsWith("local:") ? "" : `srcset="${img(path, 1100)} 1100w, ${img(path, 1600)} 1600w, ${img(path, 2400)} 2400w"`);
  function gallery(key, sizes, big) {
    const p = PIECES[key], n = p.photos.length, i = Math.min(shot[key], n - 1);
    const slides = p.photos.map(([path, alt], j) =>
      `<figure class="slide"${n > 1 ? ` role="group" aria-roledescription="foto" aria-label="${j + 1} de ${n}"` : ""}><img class="main" src="${src(path, big ? 1600 : 1100)}" ${big ? bigset(path) : srcset(path)} sizes="${sizes}" alt="${esc(alt)}" loading="${j === i ? "eager" : "lazy"}" draggable="false"></figure>`).join("");
    const open = big ? "" : `<button type="button" class="g-zoom" data-view="${key}" aria-label="Ver las fotos de ${esc(p.name)} a pantalla completa">${arrow("M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10")}</button>`;
    const cls = big ? "gal v-gal" : "gal";
    if (n < 2) return `<div class="${cls}" data-piece="${key}"><div class="gal-view"><div class="shot">${slides}</div>${open}</div></div>`;
    return `<div class="${cls}" data-piece="${key}" data-gal="${key}" data-i="${i}">
      <div class="gal-view">
        <div class="shot" data-track tabindex="0" role="region" aria-roledescription="carrusel" aria-label="Fotos de ${esc(p.name)}">${slides}</div>
        <button type="button" class="g-btn g-prev" data-go="-1" aria-label="Foto anterior"${i === 0 ? ' aria-disabled="true"' : ""}>${arrow("M10 3 5 8l5 5")}</button>
        <button type="button" class="g-btn g-next" data-go="1" aria-label="Foto siguiente"${i === n - 1 ? ' aria-disabled="true"' : ""}>${arrow("M6 3l5 5-5 5")}</button>${open}
      </div>
      <div class="dots">${p.photos.map((_, j) => `<button type="button" class="dot" data-to="${j}" aria-label="Ver foto ${j + 1} de ${n}"${j === i ? ' aria-current="true"' : ""}></button>`).join("")}</div>
    </div>`;
  }
  const track = (gal) => $(".shot", gal);
  function setIndex(gal, i) {
    const n = $$(".slide", gal).length;
    gal.dataset.i = i;
    $$(".dot", gal).forEach((d, j) => { if (j === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
    $(".g-prev", gal).setAttribute("aria-disabled", i === 0);
    $(".g-next", gal).setAttribute("aria-disabled", i === n - 1);
    if (gal.dataset.gal) shot[gal.dataset.gal] = i;
  }
  // the photo trails its frame a little and settles from a slight zoom, so a change of photo reads as a camera move.
  // Driven by the strip's position, so arrows, dots, drag, swipe and keys all get it.
  function glide(t) {
    const w = t.clientWidth;
    if (calm || !w) return;
    const pos = t.scrollLeft / w;
    [...t.children].forEach((s, j) => {
      const im = s.firstElementChild, p = Math.max(-1, Math.min(1, j - pos)), a = Math.abs(p);
      im.style.translate = a < 0.002 ? "" : `${(-p * 34).toFixed(2)}% 0`;
      im.style.scale = a < 0.002 ? "" : (1 + 0.07 * a).toFixed(4);
    });
  }
  // arrows, dots and keys: our own eased glide instead of the browser's flat smooth scroll
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  function slideTo(t, left) {
    cancelAnimationFrame(t._tw);
    const from = t.scrollLeft, d = left - from;
    if (Math.abs(d) < 1) { t._tw = 0; t.classList.remove("free"); return; }
    const dur = Math.min(820, 560 + (Math.abs(d) / t.clientWidth) * 140), t0 = performance.now();
    t.classList.add("free");
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      t.scrollLeft = from + d * ease(k);
      glide(t);
      if (k < 1) t._tw = requestAnimationFrame(step);
      else { t._tw = 0; t.classList.remove("free"); }
    };
    t._tw = requestAnimationFrame(step);
  }
  const stopSlide = (t) => { if (t._tw) { cancelAnimationFrame(t._tw); t._tw = 0; t.classList.remove("free"); } };
  function goTo(gal, i, instant) {
    const t = track(gal), n = $$(".slide", gal).length;
    i = Math.max(0, Math.min(n - 1, i));
    unzoom(gal);
    t._target = i; t._at = performance.now();
    if (instant || calm) { stopSlide(t); t.scrollLeft = i * t.clientWidth; glide(t); }
    else slideTo(t, i * t.clientWidth);
    setIndex(gal, i);
  }
  function unzoom(gal) {
    gal.classList.remove("is-zoomed");
    $$(".slide.zoomed", gal).forEach((s) => s.classList.remove("zoomed"));
  }
  const initGals = (root) => $$(".gal[data-gal]", root).forEach((g) => { const t = track(g), i = Number(g.dataset.i); if (i) t.scrollLeft = i * t.clientWidth; glide(t); });
  const more = (p) => `<a class="more" href="${productUrl(p)}" rel="noopener">Ficha completa en blackbike.es</a>`;

  /* ---------- sillines: two pieces, each in its own light ---------- */
  const saddle = (key, tone) => {
    const p = PIECES[key];
    return `<article class="piece piece-${tone}" id="p-${key}" aria-labelledby="t-${key}">
      <div class="piece-in">
        <div class="gallery">${gallery(key, "(min-width: 900px) 46vw, 100vw")}</div>
        <div class="info">
          <h3 id="t-${key}" class="name">${esc(p.name)}</h3>
          <p class="kind">${esc(p.kind)}</p>
          <p class="blurb">${esc(p.blurb)}</p>
          ${marks(p)}
          ${buy(key)}
          ${more(p)}
        </div>
      </div>
    </article>`;
  };
  $("#saddlePieces").innerHTML = saddle("superlight-x", "dark") + saddle("blackbike-2", "light");

  /* the two saddles side by side, only with what the shop's data and photos show */
  {
    const a = PIECES["superlight-x"], b = PIECES["blackbike-2"];
    const rows = [
      ["Peso", `${a.grams} g`, `${b.grams} g`],
      ["Carbono", "Carcasa y raíles", "Carcasa T800"],
      ["Ancho", "135 o 150 mm", "143 mm"],
      ["Colores", "Negro", "Negro brillo o blanco"],
      ["Pensado para", "La posición de carrera, sin acolchado", "Que se vea: logo grande en la cola"],
      ["Precio", eur(a.price), eur(b.price)],
    ];
    $("#versus").innerHTML = `<h3 class="versus-title" id="vsTitle">¿Superlight X o Blackbike 2?</h3>
      <table class="vs" aria-labelledby="vsTitle">
        <colgroup><col class="vs-l"><col><col></colgroup>
        <thead><tr><td></td><th scope="col">${esc(a.name)}</th><th scope="col">${esc(b.name)}</th></tr></thead>
        <tbody>${rows.map(([l, x, y]) => `<tr><th scope="row">${l}</th><td>${esc(x)}</td><td>${esc(y)}</td></tr>`).join("")}</tbody>
        <tfoot><tr><td></td><td><a class="link" href="#p-superlight-x">Ver el ${esc(a.name)}</a></td><td><a class="link" href="#p-blackbike-2">Ver el ${esc(b.name)}</a></td></tr></tfoot>
      </table>`;
  }

  /* ---------- manillares: line-up + one stage ---------- */
  const lineup = $("#lineup"), stage = $("#barStage");
  let bar = BAR_ORDER[0];
  lineup.innerHTML = BAR_ORDER.map((k) => {
    const p = PIECES[k];
    return `<button type="button" role="tab" id="tab-${k}" data-bar="${k}" aria-controls="barStage" aria-selected="${k === bar}" tabindex="${k === bar ? 0 : -1}">
      <span class="l-code">${esc(p.name)}</span><span class="l-use">${esc(p.use)}</span><span class="l-w">${p.grams} g</span><span class="l-p${p.was ? " sale" : ""}">${eur(p.price)}${p.was ? `<span class="sr">, en oferta</span>` : ""}</span>
    </button>`;
  }).join("");
  const j3 = PIECES.j3;
  $("#barNote").innerHTML = `El manillar gravel <a href="${productUrl(j3)}" rel="noopener">J3</a> está agotado ahora mismo.`;

  function renderStage(swap) {
    const p = PIECES[bar];
    stage.setAttribute("aria-labelledby", `tab-${bar}`);
    stage.innerHTML = `<div class="stage-in${p.cutout ? " is-cutout" : ""}">
      <div class="stage-shot">
        <span class="ghost" aria-hidden="true">${esc(p.name)}</span>
        ${gallery(bar, "(min-width: 900px) 58vw, 100vw")}
      </div>
      <div class="info">
        <h3 class="name code">${esc(p.name)}</h3>
        <p class="kind">${esc(p.kind)}</p>
        <p class="blurb">${esc(p.blurb)}</p>
        ${marks(p)}
        ${buy(bar)}
        ${more(p)}
      </div>
    </div>`;
    initGals(stage);
    if (swap && !calm) { stage.classList.remove("swap"); void stage.offsetWidth; stage.classList.add("swap"); }
  }
  function pickBar(k, focus) {
    bar = k;
    $$("[role=tab]", lineup).forEach((t) => { const on = t.dataset.bar === k; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    renderStage(true);
  }
  lineup.addEventListener("click", (e) => { const t = e.target.closest("[data-bar]"); if (t && t.dataset.bar !== bar) pickBar(t.dataset.bar); });
  lineup.addEventListener("keydown", (e) => {
    const i = BAR_ORDER.indexOf(bar);
    const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: BAR_ORDER.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    pickBar(BAR_ORDER[(next + BAR_ORDER.length) % BAR_ORDER.length], true);
  });
  renderStage(false);

  /* ---------- size helper: road = shoulder width + your stem; MTB bars are cut to your width ---------- */
  const fit = { type: "road", shoulders: 42, stem: 90, mtbWidth: 760, mtbStem: 65 };
  const nearest = (list, x) => list.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) || (Math.abs(b - x) === Math.abs(a - x) && b > a) ? b : a));
  const chipRow = (name, values, on, unitTxt) =>
    `<div class="chips">${values.map((v) => `<button type="button" class="chip" data-fit="${name}" data-val="${v}" aria-pressed="${v === on}">${v} ${unitTxt}</button>`).join("")}</div>`;
  function fitRoad() {
    const width = nearest([400, 420, 440, 460], fit.shoulders * 10);
    const rows = ["k99", "k71", "essencial"].map((k) => {
      const p = PIECES[k], two = p.options.length > 1;
      const atWidth = p.v.filter((v) => parts(v[1])[0] === String(width));
      if (!atWidth.length) return { k, line: `No se hace en ${width} mm.` };
      if (!two) return atWidth[0][2] ? { k, vals: [String(width)], line: `${width} mm, con tu potencia de 31,8 mm.` } : { k, line: `En ${width} mm está agotado.` };
      const ok = atWidth.filter((v) => v[2]).map((v) => Number(parts(v[1])[1]));
      if (!ok.length) return { k, line: `En ${width} mm está agotado.` };
      const stem = nearest(ok, fit.stem);
      const note = stem === fit.stem ? "" : ` (la de ${fit.stem} mm no la hay en esta medida)`;
      return { k, vals: [String(width), String(stem)], line: `${width} mm con potencia de ${stem} mm${note}.` };
    });
    return { head: `${width} mm de ancho`, rows };
  }
  function fitMtb() {
    const w = fit.mtbWidth, rows = [];
    const z = PIECES.z90, zStems = z.v.filter((v) => v[2]).map((v) => parseInt(v[1], 10));
    const zs = zStems.length ? nearest(zStems, fit.mtbStem) : null;
    rows.push(w <= 780 && zs
      ? { k: "z90", vals: [`${zs} mm`], line: `Viene a 780 mm: recórtalo ${780 - w ? `${780 - w} mm, hasta tus ${w}` : "nada, ya es tu medida"}. Potencia de ${zs} mm${zs === fit.mtbStem ? "" : ` (la de ${fit.mtbStem} mm está agotada)`}.` }
      : { k: "z90", line: w > 780 ? "Llega a 780 mm, menos de lo que llevas." : "Agotado ahora mismo." });
    const sb = PIECES["super-black"], sbOk = sb.v.find((v) => v[2]);
    rows.push(w <= 740 && sbOk
      ? { k: "super-black", vals: [sbOk[1]], line: `Viene a 740 mm: recórtalo ${740 - w ? `${740 - w} mm, hasta tus ${w}` : "nada, ya es tu medida"}. Va con tu potencia de 31,8 mm.` }
      : { k: "super-black", line: w > 740 ? "Llega a 740 mm, menos de lo que llevas." : "Agotado ahora mismo." });
    return { head: `${w} mm de ancho`, rows };
  }
  function renderFit() {
    const road = fit.type === "road", r = road ? fitRoad() : fitMtb();
    const pct = road ? ((fit.shoulders - 34) / 16) * 100 : ((fit.mtbWidth - 680) / 120) * 100;
    $("#fitForm").innerHTML = `
      <div class="chips seg" role="group" aria-label="Tipo de bici">
        <button type="button" class="chip" data-fit="type" data-val="road" aria-pressed="${road}">Carretera</button>
        <button type="button" class="chip" data-fit="type" data-val="mtb" aria-pressed="${!road}">MTB</button>
      </div>
      ${road ? `
      <label class="range" for="fitRange"><span>Ancho de tus hombros</span><output id="fitOut">${fit.shoulders} cm</output></label>
      <input type="range" id="fitRange" min="34" max="50" step="1" value="${fit.shoulders}" style="--p:${pct}%" aria-describedby="fitTip">
      <p class="fit-tip" id="fitTip">De la punta de un hombro a la otra, de hueso a hueso.</p>
      <fieldset class="opt"><legend>Potencia que llevas ahora</legend>${chipRow("stem", [80, 90, 100, 110], fit.stem, "mm")}</fieldset>` : `
      <label class="range" for="fitRange"><span>Ancho del manillar que llevas</span><output id="fitOut">${fit.mtbWidth} mm</output></label>
      <input type="range" id="fitRange" min="680" max="800" step="10" value="${fit.mtbWidth}" style="--p:${pct}%">
      <fieldset class="opt"><legend>Potencia que prefieres</legend>${chipRow("mtbStem", [55, 65, 75], fit.mtbStem, "mm")}</fieldset>`}`;
    renderFitOut(r);
  }
  function renderFitOut(r = fit.type === "road" ? fitRoad() : fitMtb()) {
    $("#fitResult").innerHTML = `<p class="fit-head">Te va un manillar de <b>${r.head}</b></p>
      <ul class="fit-list">${r.rows.map(({ k, vals, line }) => {
        const p = PIECES[k];
        return `<li class="${vals ? "" : "no"}"><span class="fit-name">${esc(p.name)}</span><span class="fit-line">${esc(line)}</span>
          ${vals ? `<button type="button" class="btn btn-sm" data-fit-pick="${k}" data-vals="${esc(vals.join("|"))}" aria-label="Elegir ${esc(p.name)}, ${esc(line.replace(/\.$/, ""))}">Elegir</button>` : ""}</li>`;
      }).join("")}</ul>`;
  }
  $("#fit").addEventListener("click", (e) => {
    const c = e.target.closest("[data-fit]");
    if (c) {
      const f = c.dataset.fit;
      fit[f] = f === "type" ? c.dataset.val : Number(c.dataset.val);
      if (f === "type") renderFit();
      else { $$(`[data-fit="${f}"]`).forEach((x) => x.setAttribute("aria-pressed", x === c)); renderFitOut(); }
      return;
    }
    const pick = e.target.closest("[data-fit-pick]");
    if (pick) {
      const k = pick.dataset.fitPick;
      sel[k] = pick.dataset.vals.split("|");
      pickBar(k);
      $("#barStage").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      say(`${PIECES[k].name} elegido en esa medida`);
    }
  });
  $("#fit").addEventListener("input", (e) => {
    if (e.target.id !== "fitRange") return;
    const v = Number(e.target.value), road = fit.type === "road";
    if (road) fit.shoulders = v; else fit.mtbWidth = v;
    e.target.style.setProperty("--p", `${road ? ((v - 34) / 16) * 100 : ((v - 680) / 120) * 100}%`);
    $("#fitOut").textContent = road ? `${v} cm` : `${v} mm`;
    renderFitOut();
  });
  renderFit();

  /* ---------- the handlebars side by side: road or MTB, every figure from the shop's data ---------- */
  const spec = (p, label) => (p.specs.find(([, l]) => l.startsWith(label)) || [""])[0];
  const list = (xs, u) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} o ${xs[xs.length - 1]}` : xs[0] || "") + (u ? ` ${u}` : "");
  const optValues = (p, i) => [...new Set(p.v.map((v) => parseInt(parts(v[1])[i], 10)))].sort((a, b) => a - b);
  const priceCell = (p) => `${eur(p.price)}${p.was ? ` <s class="was"><span class="sr">antes </span>${eur(p.was)}</s>` : ""}`;
  const CMP = {
    road: {
      keys: ["k99", "k71", "essencial"],
      rows: [
        ["Tipo", (p) => (p.options.length > 1 ? "Integrado, cableado interno" : "Clásico")],
        ["Peso", (p) => `${p.grams} g${p.specs[0][1].startsWith("peso, ") ? `, ${p.specs[0][1].slice(6)}` : ""}`], // "210 g, en 420 mm"
        ["Carbono", (p) => spec(p, "carbono")],
        ["Reach y drop", (p) => `${parseInt(spec(p, "reach"), 10)} y ${spec(p, "drop")}`],
        ["Anchos", (p) => list(optValues(p, 0), "mm")],
        ["Potencia", (p) => (p.options.length > 1 ? list(optValues(p, 1), "mm") : "La tuya, de 31,8 mm")],
      ],
    },
    mtb: {
      keys: ["z90", "super-black"],
      rows: [
        ["Tipo", (p) => (p === PIECES.z90 ? "Integrado, cableado interno" : "Clásico")],
        ["Peso", (p) => `${p.grams} g`],
        ["Carbono", (p) => spec(p, "carbono")],
        ["Ancho", (p) => (p === PIECES.z90 ? "780 mm, se recorta a tu medida" : "740 mm, se recorta a tu medida")],
        ["Forma", (p) => (p === PIECES.z90 ? `Backsweep de ${spec(p, "backsweep")}` : "Doble altura (18 mm de rise, 5º de back) o plano")],
        ["Potencia", (p) => (p === PIECES.z90 ? list(optValues(p, 0), "mm") : "La tuya, de 31,8 mm")],
      ],
    },
  };
  let cmpType = "road";
  function renderCmp() {
    const c = CMP[cmpType], ps = c.keys.map((k) => PIECES[k]);
    $("#cmp").innerHTML = `<div class="cmp-head"><h3 id="cmpTitle">Compara los manillares</h3>
        <div class="chips seg" role="group" aria-label="Tipo de manillar">
          <button type="button" class="chip" data-cmp="road" aria-pressed="${cmpType === "road"}">Carretera</button>
          <button type="button" class="chip" data-cmp="mtb" aria-pressed="${cmpType === "mtb"}">MTB</button>
        </div></div>
      <div class="vs-scroll">
      <table class="vs vs-${ps.length}" aria-label="Manillares de ${cmpType === "road" ? "carretera" : "MTB"} comparados">
        <colgroup><col class="vs-l">${ps.map(() => "<col>").join("")}</colgroup>
        <thead><tr><td></td>${ps.map((p) => `<th scope="col">${esc(p.name)}</th>`).join("")}</tr></thead>
        <tbody>${c.rows.map(([l, f]) => `<tr><th scope="row">${l}</th>${ps.map((p) => `<td>${esc(f(p))}</td>`).join("")}</tr>`).join("")}
          <tr><th scope="row">Precio</th>${ps.map((p) => `<td>${priceCell(p)}</td>`).join("")}</tr></tbody>
        <tfoot><tr><td></td>${c.keys.map((k) => `<td><button type="button" class="link" data-cmp-pick="${k}">Ver el ${esc(PIECES[k].name)}</button></td>`).join("")}</tr></tfoot>
      </table></div>`;
    syncCmpScroll();
  }
  // only when the table is wider than the screen does its box scroll: then keyboard users can reach it and scroll it with the arrows
  function syncCmpScroll() {
    const s = $(".vs-scroll"), scrolls = s.scrollWidth > s.clientWidth + 1;
    if (scrolls) { s.tabIndex = 0; s.setAttribute("role", "region"); s.setAttribute("aria-label", "Tabla comparativa, se desliza de lado"); }
    else { s.removeAttribute("tabindex"); s.removeAttribute("role"); s.removeAttribute("aria-label"); }
  }
  addEventListener("resize", syncCmpScroll);
  $("#cmp").addEventListener("click", (e) => {
    const t = e.target.closest("[data-cmp]");
    if (t && t.dataset.cmp !== cmpType) { cmpType = t.dataset.cmp; renderCmp(); $(`[data-cmp="${cmpType}"]`).focus(); return; }
    const pick = e.target.closest("[data-cmp-pick]");
    if (pick) {
      pickBar(pick.dataset.cmpPick);
      stage.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      stage.focus({ preventScroll: true });
    }
  });
  renderCmp();

  /* ---------- horquilla T35 ---------- */
  {
    const p = PIECES.t35;
    const conv = 2500, share = Math.round((p.grams / conv) * 1000) / 10;
    $("#forkPiece").innerHTML = `
      <div class="fork-shot">${gallery("t35", "(min-width: 900px) 34vw, 100vw")}</div>
      <div class="fork-info">
        <h2 id="fTitle" class="fork-title"><span class="code">${esc(p.name)}</span><span class="kind">Horquilla rígida de carbono para MTB de 29"</span></h2>
        <p class="blurb">${esc(p.blurb)}</p>
        <figure class="scale">
          <div class="scale-row"><span class="scale-bar" style="--w:${share}%"></span><span class="scale-l"><b>699 g</b> la T35</span></div>
          <div class="scale-row"><span class="scale-bar is-ref" style="--w:100%"></span><span class="scale-l"><b>2,5 kg</b> una horquilla convencional</span></div>
          <figcaption>Unos 1.800 gramos menos en la parte delantera de la bici.</figcaption>
        </figure>
        <div class="fork-spec">
          ${marks(p)}
          <figure class="plan"><img src="${src(p.drawing[0], 700)}" width="1179" height="1401" loading="lazy" alt="${esc(p.drawing[1])}"><figcaption>Cotas de la T35</figcaption></figure>
        </div>
        ${buy("t35")}
        ${more(p)}
      </div>`;
  }

  /* ---------- complementos ---------- */
  $("#tray").innerHTML = EXTRAS.map((k) => {
    const p = PIECES[k];
    return `<article class="ex" id="p-${k}" aria-labelledby="t-${k}">
      <div class="ex-shot">${gallery(k, "(min-width: 900px) 22vw, 50vw")}</div>
      <h3 id="t-${k}"><a href="${productUrl(p)}" rel="noopener">${esc(p.name)}</a></h3>
      <p class="ex-d">${p.grams ? `${p.grams} g. ` : ""}${esc(p.blurb)}</p>
      ${buy(k, true)}
    </article>`;
  }).join("");
  $("#gone").innerHTML = SOLD_OUT.map(([h, n]) => `<li><a href="${SHOP}/products/${h}" rel="noopener">${esc(n)}</a></li>`).join("");
  initGals(document);

  /* ---------- interaction: options and photos ---------- */
  function refreshBuy(key, focusSel) {
    $$(`[data-region="buy"][data-piece="${key}"]`).forEach((el) => {
      el.outerHTML = buy(key, el.classList.contains("buy-sm"));
    });
    if (focusSel) { const f = $(focusSel); if (f) f.focus({ preventScroll: true }); }
  }
  const showShot = (key, i) => { shot[key] = i; $$(`.gal[data-gal="${key}"]`).forEach((g) => goTo(g, i)); };
  function pickOption(key, i, val) {
    sel[key][i] = val;
    refreshBuy(key, `.chip[data-piece="${key}"][data-opt="${i}"][data-val="${CSS.escape(val)}"]`);
    const vp = PIECES[key].variantPhoto;
    if (vp && i === 0 && vp[val] !== undefined) showShot(key, vp[val]);
  }
  document.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip[data-opt]");
    if (chip) {
      const key = chip.dataset.piece, i = Number(chip.dataset.opt);
      pickOption(key, i, chip.dataset.val);
      if (key === HERO && i === 0) heroColour(chip.dataset.val);
      return;
    }
    const go = e.target.closest(".g-btn[data-go]");
    if (go) { const g = go.closest(".gal"); if (go.getAttribute("aria-disabled") !== "true") goTo(g, Number(g.dataset.i) + Number(go.dataset.go)); return; }
    const dot = e.target.closest(".dot[data-to]");
    if (dot) { goTo(dot.closest(".gal"), Number(dot.dataset.to)); return; }
    const zoomBtn = e.target.closest(".g-zoom[data-view]");
    if (zoomBtn) { const g = zoomBtn.closest(".gal"); openViewer(g.dataset.piece, Number(g.dataset.i || 0)); return; }
    const photo = e.target.closest(".slide .main");
    if (photo) {
      const t = photo.closest(".shot");
      if (t._moved) { t._moved = false; return; } // that was a drag, not a click
      const g = photo.closest(".gal");
      if (g.classList.contains("v-gal")) toggleZoom(photo, e);
      else openViewer(g.dataset.piece, $$(".slide", g).indexOf(photo.closest(".slide")));
    }
  });
  // the strip reports where it landed (swipe, trackpad, keyboard)
  document.addEventListener("scroll", (e) => {
    const t = e.target;
    if (!(t instanceof Element) || !t.matches(".shot[data-track]") || t._raf) return;
    t._raf = requestAnimationFrame(() => {
      t._raf = 0;
      if (!t._tw) glide(t);
      const pos = t.scrollLeft / t.clientWidth, i = Math.round(pos), g = t.closest(".gal");
      // while a programmatic glide is under way, don't flicker through the photos it passes
      if (t._target !== undefined) { if (Math.abs(pos - t._target) > 0.02 && performance.now() - t._at < 900) return; t._target = undefined; }
      if (String(i) !== g.dataset.i) setIndex(g, i);
    });
  }, true);
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest && e.target.closest(".shot[data-track]");
    if (!t || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    const g = t.closest(".gal");
    goTo(g, Number(g.dataset.i) + (e.key === "ArrowRight" ? 1 : -1));
  });
  // mouse drag: the strip follows the pointer, then settles on the next or previous photo
  let drag = null;
  document.addEventListener("pointerdown", (e) => {
    const t = e.target.closest(".shot[data-track]");
    if (t) stopSlide(t); // a finger or the mouse takes over from a glide under way
    if (!t || e.pointerType !== "mouse" || e.button !== 0 || t.closest(".is-zoomed")) return;
    drag = { t, x: e.clientX, left: t.scrollLeft, i: Number(t.closest(".gal").dataset.i), dx: 0 };
    t._target = undefined;
    t._moved = false;
    t.classList.add("free", "grabbing");
  });
  document.addEventListener("pointermove", (e) => {
    if (drag) { drag.dx = e.clientX - drag.x; drag.t.scrollLeft = drag.left - drag.dx; return; }
    const z = e.target.closest && e.target.closest(".slide.zoomed .main");
    if (z) pan(z, e);
  });
  const endDrag = () => {
    if (!drag) return;
    const { t, dx, i } = drag;
    drag = null;
    t.classList.remove("grabbing");
    if (Math.abs(dx) > 5) { t._moved = true; goTo(t.closest(".gal"), Math.abs(dx) > 40 ? i + (dx < 0 ? 1 : -1) : i); }
    setTimeout(() => { if (!t._tw) t.classList.remove("free"); t._moved = false; }, 450);
  };
  // a sideways trackpad swipe takes over from a glide too
  document.addEventListener("wheel", (e) => {
    const t = e.target.closest && e.target.closest(".shot[data-track]");
    if (t && Math.abs(e.deltaX) > Math.abs(e.deltaY)) stopSlide(t);
  }, { passive: true });
  document.addEventListener("pointerup", endDrag);
  document.addEventListener("pointercancel", endDrag);

  /* ---------- full-screen viewer: the same strip, bigger files, click to zoom ---------- */
  const viewer = $("#viewer"), vBody = $("#viewerBody");
  let vKey = null;
  function openViewer(key, i) {
    if (!key || !PIECES[key]) return;
    const p = PIECES[key];
    vKey = key;
    shot[key] = Math.max(0, i);
    $("#viewerName").textContent = p.name;
    vBody.innerHTML = gallery(key, "100vw", true);
    viewer.showModal();
    document.body.classList.add("locked");
    initGals(vBody);
    const t = $(".shot", vBody);
    if (t) t.focus({ preventScroll: true });
  }
  viewer.addEventListener("close", () => {
    document.body.classList.remove("locked");
    const key = vKey;
    vKey = null;
    vBody.innerHTML = "";
    // the page's strip opens where you left the viewer
    if (key) $$(`.gal[data-gal="${key}"]`).forEach((g) => goTo(g, shot[key], true));
  });
  $("#viewerClose").addEventListener("click", () => viewer.close());
  function pan(im, e) {
    const r = im.closest(".slide").getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
    im.style.transformOrigin = `${x}% ${y}%`;
  }
  function toggleZoom(im, e) {
    const s = im.closest(".slide"), g = im.closest(".gal"), on = !s.classList.contains("zoomed");
    if (on) pan(im, e);
    s.classList.toggle("zoomed", on);
    g.classList.toggle("is-zoomed", on);
  }

  /* ---------- menu & search ---------- */
  const menuBtn = $("#menuBtn"), nav = $("#nav");
  const setMenu = (open) => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); menuBtn.textContent = open ? "Cerrar" : "Menú"; };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  const searchBtn = $("#searchBtn"), searchPanel = $("#searchPanel");
  searchBtn.addEventListener("click", () => {
    const show = searchPanel.hidden;
    searchPanel.hidden = !show;
    searchBtn.setAttribute("aria-expanded", show);
    if (show) $("#q").focus();
  });

  /* ---------- cart: localStorage, then the real Shopify cart permalink ---------- */
  const KEY = "bb-cart-v2";
  let cart; try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { cart = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage unavailable */ } };
  const drawer = $("#drawer"), scrim = $("#scrim"), cartBtn = $("#cartBtn");
  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    drawer.hidden = scrim.hidden = false;
    document.body.classList.add("locked");
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("cart-open")));
    cartBtn.setAttribute("aria-expanded", "true");
    $("#closeCart").focus({ preventScroll: true });
  }
  function closeCart() {
    document.body.classList.remove("cart-open", "locked");
    cartBtn.setAttribute("aria-expanded", "false");
    setTimeout(() => { drawer.hidden = scrim.hidden = true; }, calm ? 0 : 320);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  cartBtn.addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  scrim.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (drawer.hidden) return;
    if (e.key === "Escape") closeCart();
    if (e.key === "Tab") {
      const f = $$("button,a[href],input", drawer);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // small extras that fit what is already in the cart: spacers and stem bolts after a bar, the bottle cage after a saddle
  function upsell() {
    const inCart = Object.keys(PIECES).filter((k) => PIECES[k].v.some((v) => cart[String(v[0])]));
    const hasBar = inCart.some((k) => BAR_ORDER.includes(k));
    const order = hasBar ? ["espaciadores", "tornillos-potencia", "g30", "tornillos-k11"] : ["g30", "espaciadores", "tornillos-potencia", "tornillos-k11"];
    const picks = order.filter((k) => !inCart.includes(k) && current(k) && current(k)[2]).slice(0, 2);
    if (!picks.length) return "";
    return `<div class="upsell"><h3>Para completar el montaje</h3>${picks.map((k) => {
      const p = PIECES[k], i = p.variantPhoto ? p.variantPhoto[sel[k][0]] ?? 0 : 0;
      const detail = p.options.length ? ` (${sel[k].join(", ").toLowerCase()})` : "";
      return `<div class="up"><img src="${esc(src(p.photos[i][0], 200))}" alt="" width="56" height="56" loading="lazy">
        <div><p class="t">${esc(p.name)}${esc(detail)}</p><p class="p">${eur(p.price)}</p></div>
        ${addBtn(k, " btn-sm", "Añadir")}</div>`;
    }).join("")}</div>`;
  }
  function renderCart() {
    const items = Object.entries(cart);
    const qty = items.reduce((n, [, i]) => n + i.qty, 0);
    const total = items.reduce((n, [, i]) => n + i.qty * i.price, 0);
    $("#cartCount").textContent = qty;
    const body = $("#drawerBody"), foot = $("#drawerFoot");
    if (!items.length) {
      body.innerHTML = `<div class="empty"><p>Tu carrito está vacío.</p><p>Empieza por los sillines o elige un manillar.</p><a class="btn" href="#sillines" id="goShop">Ver los sillines</a></div>`;
      foot.innerHTML = "";
      return;
    }
    body.innerHTML = items.map(([id, i]) => `<div class="line">
      <img src="${esc(i.img)}" alt="" width="72" height="72">
      <div class="line-t"><p class="t">${esc(i.title)}</p>${i.detail ? `<p class="d">${esc(i.detail)}</p>` : ""}<p class="p">${eur(i.price)}</p>
        <div class="qty"><button type="button" data-dec="${id}" aria-label="Quitar una unidad de ${esc(i.title)}">−</button><span>${i.qty}</span><button type="button" data-inc="${id}" aria-label="Añadir una unidad de ${esc(i.title)}">+</button></div></div>
      <button class="rm" type="button" data-rm="${id}" aria-label="Eliminar ${esc(i.title)} del carrito">Eliminar</button></div>`).join("") + upsell();
    const link = `${SHOP}/cart/` + items.map(([id, i]) => `${id}:${i.qty}`).join(",");
    foot.innerHTML = `<div class="sum"><span>Subtotal</span><span>${eur(total)}</span></div>
      ${window.BB_DEMO // the shared copy is only for looking: nothing leads to a payment
        ? `<p class="note">Esto es una muestra del diseño: desde aquí no se compra.</p>
      <button class="btn btn-lg" type="button" disabled>Finalizar compra</button>`
        : `<p class="note">Envío gratis por tiempo limitado. Impuestos incluidos. El pago se hace en blackbike.es.</p>
      <a class="btn btn-lg" href="${link}" rel="noopener">Finalizar compra</a>`}`;
  }
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const key = add.dataset.add, p = PIECES[key], v = current(key);
      if (!v || !v[2]) return;
      const id = String(v[0]);
      const title = p.kind ? `${p.kind} ${p.name}` : p.name;
      const detail = p.options.map((o, i) => `${o} ${sel[key][i]}${unit(p, i)}`).join(", ");
      cart[id] = cart[id] || { title, detail, price: p.price, img: src(p.photos[p.variantPhoto ? p.variantPhoto[sel[key][0]] ?? 0 : 0][0], 200), qty: 0 };
      cart[id].qty = Math.min(cart[id].qty + 1, 20);
      const inDrawer = drawer.contains(add);
      save(); renderCart(); added(add);
      if (inDrawer || !fly(add, cart[id].img)) bump();
      if (inDrawer) $("#closeCart").focus({ preventScroll: true });
      say(`${title} añadido al carrito`);
      return;
    }
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]"), rm = e.target.closest("[data-rm]");
    if (inc && cart[inc.dataset.inc]) cart[inc.dataset.inc].qty = Math.min(cart[inc.dataset.inc].qty + 1, 20);
    else if (dec && cart[dec.dataset.dec]) { if (--cart[dec.dataset.dec].qty <= 0) delete cart[dec.dataset.dec]; }
    else if (rm) delete cart[rm.dataset.rm];
    else if (e.target.closest("#goShop")) { closeCart(); return; }
    else return;
    save(); renderCart();
    $("#closeCart").focus({ preventScroll: true });
  });
  renderCart();

  /* the button confirms in place; the header count bumps (the drawer stays shut) */
  function added(btn) {
    const l = $(".btn-l", btn);
    if (!l) return;
    clearTimeout(btn._t);
    if (l._html === undefined) { l._html = l.innerHTML; btn._label = btn.getAttribute("aria-label"); }
    btn.style.minWidth = btn.offsetWidth + "px";
    btn.dataset.state = "added";
    l.textContent = "Añadido";
    if (btn._label) btn.setAttribute("aria-label", btn._label.replace(/^Añadir/, "Añadido")); // the name follows the words on the button
    btn._t = setTimeout(() => {
      btn.removeAttribute("data-state");
      l.innerHTML = l._html;
      if (btn._label) btn.setAttribute("aria-label", btn._label);
      btn.style.minWidth = "";
    }, 1800);
  }
  const count = $("#cartCount");
  function bump() {
    hd.classList.remove("hide"); // bring the header back so the count can be seen
    if (calm) return;
    count.classList.remove("bump"); void count.offsetWidth; count.classList.add("bump");
  }
  /* the piece's photo is tossed from the button into the cart; the count ticks up when it lands */
  let inFlight = 0;
  const totalQty = () => Object.values(cart).reduce((n, i) => n + i.qty, 0);
  function fly(from, photo) {
    if (calm || !count.getClientRects().length || !from.isConnected) return false;
    hd.classList.remove("hide");
    const a = from.getBoundingClientRect(), c = count.getBoundingClientRect(), h = hd.getBoundingClientRect();
    const sx = a.right - Math.min(a.width, a.height) / 2, sy = a.top + a.height / 2;
    // where the count will sit once the header has slid back in
    const dx = c.left + c.width / 2 - sx, dy = c.top - h.top + c.height / 2 - sy;
    const el = document.createElement("div");
    el.className = "flyer";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<span><img src="${esc(photo)}" alt=""></span>`;
    el.style.left = `${sx}px`;
    el.style.top = `${sy}px`;
    document.body.append(el);
    inFlight++;
    count.textContent = totalQty() - inFlight;
    const T = 760, span = el.firstElementChild;
    el.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration: T, easing: "cubic-bezier(.45,0,.3,1)", fill: "forwards" });
    // the vertical leg dips first, then rises fast: together they draw a toss
    span.animate([{ transform: "translateY(0)" }, { transform: `translateY(${dy}px)` }], { duration: T, easing: "cubic-bezier(.5,-0.5,.75,.7)", fill: "forwards" });
    span.firstElementChild.animate([
      { transform: "scale(.35)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.2 },
      { transform: "scale(.18)", opacity: 0.85 },
    ], { duration: T, easing: "ease-in-out", fill: "forwards" }).finished.then(() => {
      el.remove();
      inFlight--;
      count.textContent = totalQty() - inFlight;
      bump();
    });
    return true;
  }

  /* ---------- hero: the Blackbike 2 on the scale ---------- */
  const sd = $("#saddle"), b2 = PIECES[HERO], hero = $(".hero");
  // the white saddle stays off the first load: it comes in once the page is up, or the moment the swatches are near a pointer
  const lateHero = () => $$("img[data-srcset]", hero).forEach((im) => { im.srcset = im.dataset.srcset; im.removeAttribute("data-srcset"); });
  if (document.readyState === "complete") setTimeout(lateHero, 300);
  else addEventListener("load", () => setTimeout(lateHero, 300), { once: true });
  $(".swatches").addEventListener("pointerenter", lateHero, { once: true });
  function heroColour(val) {
    lateHero();
    $$(".sw[data-hero]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.hero === val));
    $$("[data-hero-img]").forEach((im) => {
      const on = im.dataset.heroImg === val;
      im.classList.toggle("on", on);
      if (on) im.removeAttribute("aria-hidden"); else im.setAttribute("aria-hidden", "true");
    });
    hero.classList.toggle("is-light", val === "Blanco");
    $("#heroColor").textContent = val;
    const v = b2.v.find((x) => x[1] === val);
    sd.href = `${productUrl(b2)}${v ? `?variant=${v[0]}` : ""}`;
    sd.setAttribute("aria-label", `Ver el sillín Blackbike 2 en ${val.toLowerCase()} en blackbike.es`);
  }
  $$(".sw[data-hero]").forEach((b) => b.addEventListener("click", () => {
    heroColour(b.dataset.hero);
    pickOption(HERO, 0, b.dataset.hero); // the same colour is then chosen further down and in the hero's own button
  }));
  // the readout climbs as the saddle lands, overshoots a touch and settles, like a kitchen scale
  const grams = $("#grams");
  if (grams && !calm) {
    const to = b2.grams, t0 = performance.now() + 520, T = 1000;
    const back = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
    grams.textContent = "0";
    const tick = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / T));
      grams.textContent = Math.round(to * back(k));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- hero saddle: a gentle tilt that follows the pointer ---------- */
  if (sd && !calm && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    sd.addEventListener("pointermove", (e) => {
      const r = sd.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      sd.classList.add("tracking");
      sd.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
      sd.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
    });
    sd.addEventListener("pointerleave", () => {
      sd.classList.remove("tracking");
      ["--rx", "--ry"].forEach((p) => sd.style.removeProperty(p));
    });
  }

  /* ---------- header: an edge once the page scrolls; on small screens it steps aside going down, back going up ---------- */
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    hd.classList.toggle("scrolled", y > 4);
    if (Math.abs(y - lastY) < 6) return;
    const busy = nav.classList.contains("open") || !searchPanel.hidden;
    hd.classList.toggle("hide", y > lastY && y > 160 && !busy);
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- small screens: the piece in view keeps its buy button at the bottom while its own is off screen ---------- */
  const buybar = $("#buybar");
  const ZONES = [["superlight-x", "#p-superlight-x"], ["blackbike-2", "#p-blackbike-2"], [null, "#barStage"], ["t35", "#horquilla"]];
  const narrow = matchMedia("(max-width: 960px)");
  let bbSig = "", bbRaf = 0;
  function updateBuybar() {
    bbRaf = 0;
    let key = null, zone = null;
    if (narrow.matches && !document.body.classList.contains("locked")) {
      const mid = innerHeight / 2;
      for (const [k, s] of ZONES) {
        const el = $(s), r = el.getBoundingClientRect();
        if (r.top > mid || r.bottom < mid) continue;
        const kk = k || bar, row = $(`[data-region="buy"][data-piece="${kk}"] .buy-row`, el), b = row && row.getBoundingClientRect();
        if (!b || b.bottom < hd.offsetHeight || b.top > innerHeight - 20) { key = kk; zone = el; }
        break;
      }
    }
    const sig = key ? `${key}|${sel[key].join("/")}` : "";
    if (key && sig !== bbSig) {
      const p = PIECES[key], v = current(key), ok = !!(v && v[2]);
      const detail = p.options.map((o, i) => `${sel[key][i]}${unit(p, i)}`).join(", ") + (ok ? "" : ", agotado");
      buybar.innerHTML = `<div class="bb-t"><p class="bb-name">${esc(p.name)}</p><p class="bb-d"><b>${eur(p.price)}</b>${detail ? ` ${esc(detail)}` : ""}</p></div>
        ${ok ? addBtn(key, " btn-sm", "Añadir") : `<button class="btn btn-sm" type="button" data-bb-opts="${key}">Cambiar medida</button>`}`;
    }
    if (key) buybar.classList.toggle("dark", !!zone.closest(".dark,.piece-dark"));
    bbSig = sig;
    buybar.classList.toggle("on", !!key);
    buybar.inert = !key;
  }
  const queueBuybar = () => { if (!bbRaf) bbRaf = requestAnimationFrame(updateBuybar); };
  addEventListener("scroll", queueBuybar, { passive: true });
  addEventListener("resize", queueBuybar);
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-bb-opts]");
    if (o) {
      const f = $(`[data-region="buy"][data-piece="${o.dataset.bbOpts}"]`);
      f.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      const c = $(".chip[aria-pressed='true']", f) || $(".chip", f);
      if (c) c.focus({ preventScroll: true });
    }
    queueBuybar(); // a new size or colour changes what the bar offers
  });
  updateBuybar();

  /* ---------- what Google reads: the shop and every piece, with price and stock from the same catalogue ---------- */
  if (!window.BB_DEMO) {
    const abs = (path) => (path.startsWith("local:") ? new URL(path.slice(6), location.href).href : img(path, 1200));
    const returns = {
      "@type": "MerchantReturnPolicy", applicableCountry: "ES",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 30,
    };
    const store = {
      "@type": "OnlineStore", "@id": `${SHOP}/#tienda`, name: "BlackBike", url: SHOP,
      logo: `${SHOP}/cdn/shop/files/favicon_49d34ff4-3901-49b5-a9f3-622b4fb5b29c.png`,
      email: "blackbike.es@gmail.com", foundingDate: "2013",
      address: { "@type": "PostalAddress", addressLocality: "Barcelona", addressCountry: "ES" },
      sameAs: ["https://www.instagram.com/blackbike.es/", "https://www.facebook.com/Blackbikees-1101520613348473/"],
      hasMerchantReturnPolicy: returns,
    };
    const products = Object.values(PIECES).map((p) => ({
      "@type": "Product",
      name: p.kind ? `${p.kind} ${p.name}` : p.name,
      ...(p.blurb ? { description: p.blurb } : {}),
      image: p.photos.map(([path]) => abs(path)),
      brand: { "@type": "Brand", name: "BlackBike" },
      ...(p.v[0] ? { sku: String(p.v[0][0]) } : {}),
      ...(p.grams ? { weight: { "@type": "QuantitativeValue", value: p.grams, unitCode: "GRM" } } : {}),
      url: productUrl(p),
      offers: {
        "@type": "Offer", url: productUrl(p), price: p.price.toFixed(2), priceCurrency: "EUR",
        availability: p.v.some((v) => v[2]) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition", seller: { "@id": store["@id"] }, hasMerchantReturnPolicy: returns,
      },
    }));
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": [store, ...products] });
    document.head.append(ld);
  }
})();
