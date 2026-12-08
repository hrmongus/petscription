/* Granula — dotazník „Granule na mieru“: obrazovky, stav a vykreslenie.
   Všetky výpočty robí engine.js (GranulaEngine.compute), tu sa nič nepočíta. */
(function () {
  var E = window.GranulaEngine;

  // testovacie parametre z kontrolnej stránky (len v tomto prehliadači)
  var params = null;
  try { params = JSON.parse(localStorage.getItem(E.OVERRIDE_KEY)); } catch (e) {}
  if (params) {
    var banner = document.createElement("div");
    banner.className = "test-banner";
    banner.innerHTML = 'Dotazník počíta s testovacími parametrami z <a href="admin-vypocet.html">kontrolnej stránky</a>.';
    document.body.appendChild(banner);
  }

  /* ---------------- stav ---------------- */
  var KEY = "granula-quiz";
  var BLANK = { dogname: "", sex: "", breed: "krizenec-stredny", kg: 17, years: "", months: "", weeks: "",
    activity: "", neutered: "", pregnant: "", body: "", focus: [], allergies: [], allergyOther: "", exclude: [], breedSet: false, bag: "", plan: "mesiac", ordered: false, recipe: "", recipeFor: "", bagKey: "" };
  var state = JSON.parse(JSON.stringify(BLANK));
  // výmena receptúry („… neznáša tento proteín?“) je od 12/2026 odstránená: staré uložené voľby sa zrušia v result()
  try { Object.assign(state, JSON.parse(sessionStorage.getItem(KEY)) || {}); } catch (e) {}
  if (state.dogname) state.dogname = state.dogname.charAt(0).toLocaleUpperCase("sk") + state.dogname.slice(1);
  if (!(state.plan in E.PARAMS.plans)) state.plan = "mesiac";
  if (state.breed !== BLANK.breed) state.breedSet = true; // starší uložený stav bez príznaku // napr. zrušená možnosť „na 3 mesiace“
  // dokončené odpovede (max. 3 psy): so súhlasom s funkčnými cookies trvalo v localStorage, bez neho iba v sessionStorage
  // tejto záložky (cookies.js pri udelení súhlasu presunie psov do localStorage, pri odvolaní ich z localStorage zmaže)
  var SAVED_KEY = "granula-psy";
  // kviz.js beží pred cookies.js: súhlas čítame priamo z jeho kľúča (rovnaký formát ako GranulaConsent)
  function functionalOK() {
    try { var v = localStorage.getItem("granula-cookies") || ""; return v === "all" || v.split(",").indexOf("functional") !== -1; } catch (e) { return false; }
  }
  function dogStore() { try { return functionalOK() ? localStorage : sessionStorage; } catch (e) { return null; } }
  // psi uložení pred zavedením funkčných cookies bez súhlasu: presunúť do záložky a z trvalého úložiska zmazať
  if (!functionalOK()) {
    [SAVED_KEY, SAVED_KEY + "-v"].forEach(function (k) {
      try {
        var legacy = localStorage.getItem(k);
        if (legacy !== null) { if (sessionStorage.getItem(k) === null) sessionStorage.setItem(k, legacy); localStorage.removeItem(k); }
      } catch (e) {}
    });
  }
  var ANSWERS = ["dogname", "sex", "breed", "breedSet", "kg", "years", "months", "weeks", "activity", "neutered", "pregnant", "body", "focus", "allergies", "allergyOther", "exclude", "bag", "bagKey", "plan", "recipe", "recipeFor"];
  function savedDogs() {
    try { var l = JSON.parse(dogStore().getItem(SAVED_KEY)); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  // jednorazovo vymažeme psov uložených prvou verziou (ukladala pri každom písmene mena: „Adol“, „Adolf“, „Adolft“)
  try { var ds = dogStore(); if (ds.getItem(SAVED_KEY + "-v") !== "2") { ds.removeItem(SAVED_KEY); ds.setItem(SAVED_KEY + "-v", "2"); } } catch (e) {}
  function storeDogs(l) { try { dogStore().setItem(SAVED_KEY, JSON.stringify(l.slice(0, 3))); } catch (e) {} }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  // psa si zapamätáme až na výsledku (nie pri každom písmene mena)
  function rememberDog() {
    if (!state.dogname || firstInvalid()) return;
    var a = {};
    ANSWERS.forEach(function (k) { a[k] = state[k]; });
    storeDogs([a].concat(savedDogs().filter(function (d) { return d.dogname.toLowerCase() !== state.dogname.toLowerCase(); })));
  }

  /* ---------------- P7: priebežné uloženie dotazníka (POST /api/quiz → quiz_sessions) ----------------
     Id dotazníka žije v stave (sessionStorage tejto záložky); nový dotazník = nové id. Bez emailu anonymné.
     Zdroj návštevy: UTM a referrer tejto stránky; zo vstupnej stránky webu iba so súhlasom s analytickými
     cookies (cookies.js ho uloží do sessionStorage „granula-src“). Chyba odoslania nikdy nič nezastaví. */
  function uuid() {
    try { if (crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    var b = new Uint8Array(16);
    try { crypto.getRandomValues(b); } catch (e) { for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256); }
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = [].map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  function qid() { if (!UUID_RE.test(state.qid || "")) { state.qid = uuid(); save(); } return state.qid; }
  var SOURCE = (function () {
    var src = null;
    try { src = JSON.parse(sessionStorage.getItem("granula-src")); } catch (e) {}
    if (src && typeof src === "object") return src;
    var q = new URLSearchParams(location.search), utm = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach(function (k) { if (q.get(k)) utm[k] = q.get(k).slice(0, 150); });
    ["fbclid", "gclid", "ttclid", "msclkid"].some(function (k) { if (q.has(k)) { utm.click = k; return true; } });
    return { utm: utm, referrer: document.referrer || "", landing: location.pathname };
  })();
  function quizAnswers() {
    var a = {};
    ANSWERS.forEach(function (k) { if (k !== "bag" && k !== "bagKey" && k !== "plan") a[k] = state[k]; });
    return a;
  }
  function syncQuiz(step) {
    if (!window.fetch || step === "miesame") return;
    if (step === "krok-1" && !state.dogname) return; // prázdny dotazník (iba otvorená stránka) neukladáme
    var after = ["vysledok", "objednavka", "platba", "hotovo"].indexOf(step) !== -1;
    var body = { id: qid(), step: step, answers: quizAnswers(), plan: state.plan, bag: after ? state.bag || undefined : undefined,
      method: state.delivery && state.delivery.method || undefined, utm: SOURCE.utm, referrer: SOURCE.referrer, landing: SOURCE.landing };
    try { fetch("/api/quiz", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(function () {}); } catch (e) {}
  }
  // súhlas s cookies v čase nákupu (cookies.js → GranulaConsent): server podľa neho posiela udalosti do PostHogu s profilom
  function consentNow() {
    var C = window.GranulaConsent;
    return { analytics: !!(C && C.has("analytics")), marketing: !!(C && C.has("marketing")) };
  }

  /* ---------------- P7: udalosti do PostHogu (GranulaAnalytics z cookies.js; bez súhlasu sa zahodia) ---------------- */
  function track(name, props) {
    props = props || {};
    props.quiz_session_id = state.qid || undefined;
    var A = window.GranulaAnalytics;
    if (A) A.track(name, props);
    else (window.__granulaQ = window.__granulaQ || []).push(["track", name, props]); // cookies.js sa načíta až po kviz.js
  }
  // odpovede kroku bez mena psa (SPEC P7: krok, odpoveď bez osobných údajov)
  var STEP_FIELDS = { "krok-1": ["sex"], "krok-2": ["breed"], "krok-3": ["kg", "years", "months", "weeks"], "krok-4": ["activity"],
    "krok-5": ["neutered", "pregnant", "body"], "krok-6": ["allergies"], "krok-7": ["focus"] };
  function stepProps(step) {
    var p = { step: STEPS.indexOf(step) + 1, step_name: step };
    (STEP_FIELDS[step] || []).forEach(function (k) { p[k] = Array.isArray(state[k]) ? state[k].slice() : state[k]; });
    return p;
  }
  // jedna udalosť na dotazník (id) a kľúč, aby návrat späť a obnovenie stránky funnel nenafukovali
  function once(key) {
    var k = qid() + ":" + key;
    state.sent = state.sent || [];
    if (state.sent.indexOf(k) !== -1) return false;
    state.sent.push(k); save();
    return true;
  }
  function orderProps() {
    var r = result(), p = r.product, x = p ? bagOf(r) : null, d = r.params.plans[state.plan] || 0;
    var m = window.GranulaDelivery && GranulaDelivery.active() ? GranulaDelivery.method() : "";
    var M = m && window.GranulaCarriers ? GranulaCarriers.METHODS[m] : null;
    return {
      recipe: p ? p.id : null, recommended_recipe: r.recommended ? r.recommended.id : null, bag: x ? x.bag.id : null, plan: state.plan,
      grams_per_day: r.dose ? r.dose.grams : null, days_per_bag: x ? x.days : null,
      price: x && x.price != null ? Math.round(x.price * (1 - d) * 100) / 100 : null,
      delivery_method: m || undefined, carrier: M ? M.carrier : undefined, checkout_open: CHECKOUT_OPEN, currency: "EUR"
    };
  }

  var quiz = document.getElementById("quiz");
  var order = document.getElementById("order");
  var $ = function (id) { return document.getElementById(id); };
  var eur = function (n) { return n == null ? "cena doplniť" : n.toFixed(2).replace(".", ",") + "\u00a0€"; };
  var shipEur = function (n) { return n === 0 ? "zadarmo" : eur(n); }; // doprava: 0 = zadarmo
  var num = function (n, d) { return (d ? n.toFixed(d) : String(Math.round(n))).replace(".", ","); };
  function plural(n, one, few, many) { return n === 1 ? one : (n >= 2 && n <= 4 ? few : many); }
  function result() {
    if (state.recipe) { state.recipe = ""; state.recipeFor = ""; } // výmena receptúry je odstránená (12/2026)
    return E.compute(state, params);
  }


  /* ---------------- plemeno, váha, vek ---------------- */
  var sel = $("breed");
  function breedOf(id) { return E.BREEDS.filter(function (x) { return x.id === id; })[0]; }
  // vyhľadávanie plemena (breed-search.js, rovnaké ako v produktovej sekcii na úvodnej stránke)
  var breedUI = GranulaBreedSearch($("breed-q").closest(".bs"), sel, { onPick: function () { state.breedSet = true; }, isSet: function () { return !!state.breedSet; } }); // plemeno vybrané (aj kríženec): os Veľkosť granule sa odomkne
  function paintBreed() { breedUI.paint(); }
  var kg = $("kg"), kgOut = $("kg-out");
  function paintKg() {
    kgOut.textContent = String(kg.value).replace(".", ",") + " kg";
    kg.style.setProperty("--p", ((kg.value - kg.min) / (kg.max - kg.min) * 100) + "%");
  }
  sel.addEventListener("change", function () {
    var b = breedOf(sel.value);
    if (b) { state.kg = b.avg; kg.value = b.avg; paintKg(); }
  });
  kg.addEventListener("input", paintKg);

  // podmienené otázky: týždne pri veľmi mladom šteniatku, gravidita pri nekastrovanej fenke
  function needWeeks() { return (parseInt(state.years, 10) || 0) === 0 && state.months !== "" && (parseInt(state.months, 10) || 0) <= 2; }
  // gravidita sa pýta len pri nekastrovanej fenke od 6 mesiacov
  function needPreg() {
    var months = (parseInt(state.years, 10) || 0) * 12 + (parseInt(state.months, 10) || 0);
    return state.sex === "fenka" && state.neutered === "nie" && months >= 6;
  }
  function paintConditional() {
    $("weeks-field").hidden = !needWeeks();
    $("preg-field").hidden = !needPreg();
  }

  /* ---------------- alergie „Iné“: AI porovná text so zložením receptúr (/api/allergy-match) ---------------- */
  function checkOther() {
    var t = $("al-other-t").value.trim(), res = $("al-res");
    if (t.length < 2) { res.className = "al-res warn"; res.textContent = "Napíš surovinu, na ktorú je alergický."; return; }
    res.className = "al-res"; res.textContent = "Overujem v zložení receptúr…"; $("al-check").disabled = true;
    fetch("/api/allergy-match", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: t }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (r.error) { res.className = "al-res warn"; res.textContent = r.error; return; }
        var all = r.contains.length >= E.PRODUCTS.length;
        state.allergyOther = r.ingredient || t; state.exclude = r.contains; state.allergyChecked = true; save();
        if (!r.recognized) { res.className = "al-res warn"; res.textContent = "„" + t + "“ sme v zložení nenašli. Ak je to surovina, žiadna naša receptúra ju neobsahuje."; }
        else if (!r.contains.length) { res.className = "al-res ok"; res.textContent = "✓ „" + state.allergyOther + "“ neobsahuje žiadna naša receptúra."; }
        else if (all) { res.className = "al-res warn"; res.textContent = "„" + state.allergyOther + "“ obsahujú všetky naše receptúry. Vo výsledku ti odporučíme najbližšiu vhodnú, alebo nám napíš na podpora@granula.sk, poradíme."; }
        else { res.className = "al-res ok"; res.textContent = "✓ Receptúry so surovinou „" + state.allergyOther + "“ vylúčime."; }
      })
      .catch(function () { res.className = "al-res warn"; res.textContent = "Overenie sa nepodarilo. Skús to znova."; })
      .then(function () { $("al-check").disabled = false; });
  }
  $("al-check").addEventListener("click", checkOther);
  $("al-other-t").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); checkOther(); } });
  $("al-other-t").addEventListener("input", function () { state.allergyChecked = false; });

  /* ---------------- krok 7: exkluzívne „Nič konkrétne“ ---------------- */
  quiz.addEventListener("change", function (e) {
    var t = e.target;

    if (t.name === "focus") {
      var boxes = quiz.querySelectorAll('input[name="focus"]');
      if (t.value === "nic" && t.checked) boxes.forEach(function (b) { if (b !== t) b.checked = false; });
      if (t.value !== "nic" && t.checked) quiz.querySelector('input[value="nic"]').checked = false;
    }
    // krok 6 (alergie): „Nemá alergie“ a „Neviem“ sa vylučujú s ostatnými (aj navzájom); „Iné“ otvorí textové pole
    if (t.name === "allergies") {
      var al = quiz.querySelectorAll('input[name="allergies"]'), none = t.value === "ziadne" || t.value === "neviem";
      if (none && t.checked) al.forEach(function (b) { if (b !== t) b.checked = false; });
      if (!none && t.checked) al.forEach(function (b) { if (b.value === "ziadne" || b.value === "neviem") b.checked = false; });
    }
    read();
  });

  // formulár → stav
  function read() {
    if (current === "krok-1" && once("quiz_started")) { track("quiz_started", { entry: state.entry || (savedDogs().length ? "returning" : "new") }); }
    var fd = new FormData(quiz);
    state.dogname = (fd.get("dogname") || "").trim(); state.dogname = state.dogname.charAt(0).toLocaleUpperCase("sk") + state.dogname.slice(1); // vždy s veľkým začiatočným písmenom
    state.sex = fd.get("sex") || "";
    state.breed = fd.get("breed");
    state.kg = +fd.get("kg");
    state.years = fd.get("years");
    state.months = fd.get("months");
    state.weeks = fd.get("weeks") || "";
    state.activity = fd.get("activity") || "";
    state.neutered = fd.get("neutered") || "";
    state.pregnant = fd.get("pregnant") || "";
    state.body = fd.get("body") || "";
    state.focus = fd.getAll("focus");
    state.allergies = fd.getAll("allergies");
    var other = state.allergies.indexOf("ine") !== -1;
    $("al-other").hidden = !other;
    if (!other) { state.allergyOther = ""; state.exclude = []; state.allergyChecked = false; $("al-res").textContent = ""; }
    paintName();
    paintConditional();
    save();
    var err = quiz.querySelector('[data-err="' + current + '"]');
    if (err && valid(current)) err.hidden = true;
    profChange();
  }
  /* pokračovať s uloženým psom */
  var PAW = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16.5" rx="5.2" ry="4.3"/><ellipse cx="5.2" cy="10.6" rx="2.2" ry="2.8"/><ellipse cx="9.3" cy="6.2" rx="2.2" ry="2.9"/><ellipse cx="14.7" cy="6.2" rx="2.2" ry="2.9"/><ellipse cx="18.8" cy="10.6" rx="2.2" ry="2.8"/></svg>';
  function paintResume() {
    var list = savedDogs().filter(function (d) { return d.dogname; });
    $("resume").hidden = !list.length;
    $("resume-list").innerHTML = list.map(function (d) {
      var b = breedOf(d.breed), esc = d.dogname.replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
      return '<div class="rs"><button type="button" class="rs-go" data-resume="' + esc + '"><span class="rs-ico">' + PAW + "</span><span><b>" + esc + "</b><small>" +
        (b ? b.name : "") + " · " + String(d.kg).replace(".", ",") + ' kg</small></span><span class="rs-arr" aria-hidden="true">→</span></button>' +
        '<button type="button" class="rs-x" data-forget="' + esc + '" aria-label="Zabudnúť ' + esc + '">×</button></div>';
    }).join("");
  }
  $("resume-list").addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    var name = t.dataset.resume || t.dataset.forget, all = savedDogs();
    var d = all.filter(function (x) { return x.dogname === name; })[0];
    if (t.dataset.forget) { storeDogs(all.filter(function (x) { return x !== d; })); paintResume(); return; }
    if (!d) return;
    Object.assign(state, d, { ordered: false, breedSet: true });
    fill(); save();
    if (once("quiz_started")) track("quiz_started", { entry: "saved_dog" });
    go(firstInvalid() || "vysledok");
  });

  // stav → formulár
  function fill() {
    if (!breedOf(state.breed)) state.breed = "krizenec-stredny";
    quiz.dogname.value = state.dogname;
    sel.value = state.breed;
    paintBreed();
    kg.value = state.kg; paintKg();
    quiz.years.value = state.years; quiz.months.value = state.months; quiz.weeks.value = state.weeks;
    ["sex", "activity", "neutered", "pregnant", "body"].forEach(function (n) {
      quiz.querySelectorAll('input[name="' + n + '"]').forEach(function (r) { r.checked = r.value === state[n]; });
    });
    quiz.querySelectorAll('input[name="focus"]').forEach(function (c) { c.checked = state.focus.indexOf(c.value) !== -1; });
    if (!Array.isArray(state.allergies)) state.allergies = [];
    quiz.querySelectorAll('input[name="allergies"]').forEach(function (c) { c.checked = state.allergies.indexOf(c.value) !== -1; });
    $("al-other").hidden = state.allergies.indexOf("ine") === -1;
    $("al-other-t").value = state.allergyOther || "";
    if (state.allergyOther) state.allergyChecked = true;
    order.querySelectorAll('input[name="plan"]').forEach(function (r) { r.checked = r.value === state.plan; });
    paintName();
    paintConditional();
    paintResume();
  }
  // zameranie: zapamätať, na čo sa kliklo, skôr než sa prepočíta profil
  quiz.addEventListener("input", read);

  // meno v nominatíve sa dá vložiť bez skloňovania („Kto je Bruno?“)
  function paintName() {
    document.querySelectorAll("[data-name]").forEach(function (el) { el.textContent = state.dogname || el.dataset.name; });
    var f = state.sex === "fenka";
    $("neut-q").textContent = f ? "Je kastrovaná?" : "Je kastrovaný?";
    $("neut-h").textContent = f ? "Sterilizácia sa počíta tiež." : "";
  }
  function valid(step) {
    switch (step) {
      case "krok-1": return !!state.dogname && !!state.sex;
      case "krok-3":
        var y = state.years === "" ? 0 : +state.years, m = state.months === "" ? 0 : +state.months;
        var w = state.weeks === "" ? 0 : +state.weeks;
        var age = (state.years !== "" || state.months !== "") && y >= 0 && y <= 25 && m >= 0 && m <= 11 && (y * 12 + m > 0 || (needWeeks() && w > 0));
        return age && state.kg > 0;
      case "krok-4": return !!state.activity;
      case "krok-5": return !!state.neutered && !!state.body && (!needPreg() || !!state.pregnant);
      case "krok-6": return (state.allergies || []).length > 0 && (state.allergies.indexOf("ine") === -1 || !!state.allergyChecked); // od 12/2026 najprv alergie
      case "krok-7": return state.focus.length > 0;
      default: return true;
    }
  }
  var STEPS = ["krok-1", "krok-2", "krok-3", "krok-4", "krok-5", "krok-6", "krok-7"];
  function firstInvalid() {
    for (var i = 0; i < STEPS.length; i++) if (!valid(STEPS[i])) return STEPS[i];
    return null;
  }

  quiz.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-next],[data-prev]");
    if (!btn) return;
    var cur = current, i = STEPS.indexOf(cur);
    if (btn.hasAttribute("data-prev")) { go(STEPS[i - 1]); return; }
    read();
    var err = quiz.querySelector('[data-err="' + cur + '"]');
    if (!valid(cur)) { if (err) err.hidden = false; return; }
    if (err) err.hidden = true;
    track("quiz_step_completed", stepProps(cur));
    go(i < STEPS.length - 1 ? STEPS[i + 1] : "miesame");
  });

  /* ---------------- miešanie ---------------- */
  var mixRaf = 0;
  function runMix() {
    var items = $("mix-list").children, pct = $("mix-pct");
    var dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 600 : 3200, t0 = performance.now();
    cancelAnimationFrame(mixRaf);
    dropIngredients(dur);
    (function tick(t) {
      var p = Math.min(1, (t - t0) / dur), v = Math.round(p * 100);
      pct.textContent = v + "\u00a0%";
      for (var i = 0; i < items.length; i++) {
        var done = v >= (i + 1) * 25, now = !done && v >= i * 25;
        items[i].className = done ? "done" : now ? "now" : "";
      }
      if (p < 1) mixRaf = requestAnimationFrame(tick);
      else setTimeout(function () { if (current === "miesame") location.hash = "vysledok"; }, 450);
    })(t0);
  }

  // suroviny receptúry padajú do misky: od spodného radu ku kôpke navrchu
  var SLOTS = [[20, 60], [35, 61], [50, 62], [65, 61], [80, 60], [28, 52], [42, 52], [57, 53], [72, 52], [35, 44], [50, 44], [64, 45], [43, 36], [57, 37]];
  function dropIngredients(dur) {
    var box = $("mix-drops"), p = result().product;
    var icons = p ? p.highlights.map(function (h) { return h[0]; }) : ["krava", "morka", "jahna", "ryza"];
    // dlaždice ikon: Oranž s Noc kresbou alebo Mlieko s Kobaltovou (nikdy Limetka/Ružová)
    var BG = [["var(--o)", "#000000"], ["var(--ml)", "#0047BB"]];
    var fall = box.offsetHeight * 0.75 + "px";
    box.innerHTML = SLOTS.map(function (s, i) {
      var k = i % icons.length, r = ((i * 47) % 60) - 30;
      return '<span class="drop" style="--x:' + s[0] + "%;--y:" + s[1] + "%;--rot:" + r + "deg;--d:" + Math.round(i * (dur - 700) / SLOTS.length) + "ms;--fall:" + fall + ";background:" + BG[k % BG.length][0] + ";color:" + BG[k % BG.length][0] + '">' +
        GranulaIcons.svg(icons[k], 40, BG[k % BG.length][1]) + "</span>";
    }).join("");
  }

  /* ---------------- výsledok ---------------- */
  function bagOf(r) {
    return r.bags.filter(function (x) { return x.bag.id === state.bag; })[0] ||
      r.bags.filter(function (x) { return x.bag.id === r.recBag; })[0];
  }
  function renderResult() {
    var r = result(), d = r.derived, p = r.product;
    // vysvetľujúci text sa ukazuje len vtedy, keď pre psa nemáme vhodné granule
    $("r-why").hidden = !!p && !r.unmetNote;
    var algs = (d.allergies || []).map(function (id) { return E.ALLERGENS.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    var scr = document.querySelector('[data-screen="vysledok"]');
    scr.classList.toggle("no-match", !p); $("r-nomatch").hidden = !!p;
    if (!p) {
      $("r-kicker").textContent = "Výsledok";
      $("r-name").textContent = "Pre tohto psa nemáme vhodné granule";
      if (once("quiz_completed")) track("quiz_completed", { recipe: null, no_match: true, allergies: algs.length });
      var algL = algs.map(function (a) { return a.label.toLowerCase(); });
      if ((d.exclude || []).length && state.allergyOther) algL.push(state.allergyOther.toLowerCase());
      $("r-why").textContent = algL.length ? "Každá naša receptúra, ktorá zodpovedá veku a veľkosti psa, obsahuje niečo, na čo je " + state.dogname + " alergický (" + algL.join(", ") + "). Vráť sa a zmeň odpovede, alebo nám napíš na podpora@granula.sk, poradíme osobne." : "Napíš nám na podpora@granula.sk, poradíme osobne.";
      return;
    }
    // odporúčané balenie je predvolené; vlastný výber platí, kým sa nezmení receptúra alebo dávka
    var bagKey = p.id + "|" + r.dose.grams;
    if (state.bagKey !== bagKey || !r.bags.some(function (x) { return x.bag.id === state.bag; })) { state.bag = r.recBag; state.bagKey = bagKey; save(); }
    var I = GranulaIcons.svg;
    $("r-kicker").textContent = "Hotovo · granule sú vybrané";
    $("r-name").textContent = p.name;
    if (r.unmetNote) $("r-why").textContent = r.unmetNote;
    rememberDog();
    if (once("quiz_completed")) {
      var qx = bagOf(r);
      track("quiz_completed", { recipe: p.id, recommended_recipe: r.recommended.id, swapped: !!r.swapped, bag: qx.bag.id, recommended_bag: r.recBag,
        grams_per_day: r.dose.grams, days_per_bag: qx.days, price: qx.price == null ? null : Math.round(qx.price * (1 - r.params.plans.mesiac) * 100) / 100,
        price_per_day: qx.price == null ? null : Math.round(qx.price * (1 - r.params.plans.mesiac) / qx.days * 100) / 100, allergies: (r.derived.allergies || []).length, currency: "EUR" });
    }
    // hlavné suroviny receptúry + denná dávka (nálepky v hlavičke)
    $("r-chips").innerHTML = p.highlights.map(function (h) {
      return '<li><span class="rh-ico" aria-hidden="true">' + I(h[0], 20, "#0047BB") + "</span><span>" + h[1] + " <b>" + h[2] + "\u00a0%</b></span></li>";
    }).join("") + '<li><span class="rh-ico g" aria-hidden="true">g</span><span>Denná dávka <b>' + r.dose.grams + "\u00a0g</b></span></li>";
    var algNames = algs.map(function (a) { return a.label.toLowerCase(); });
    if ((r.derived.exclude || []).length && state.allergyOther) algNames.push(state.allergyOther.toLowerCase());
    if (r.allergyFallback) algNames = []; // odporúčaná receptúra alergén obsahuje: „Bez alergénov“ by klamalo
    $("r-allergy").hidden = !algNames.length;
    $("r-allergy").textContent = algNames.length ? "Bez alergénov: " + algNames.join(", ") : "";

    // ako prejsť na nové granule (podľa blogu): koľko gramov Granuly v ktorom kroku pri dennej dávke tohto psa
    [].forEach.call(document.querySelectorAll("#r-transition [data-pct]"), function (el) {
      el.textContent = Math.round(r.dose.grams * (+el.getAttribute("data-pct")) / 100) + "\u00a0g";
    });
    $("r-bags").innerHTML = r.bags.map(function (x) {
      return '<label class="ro"><input type="radio" name="bag" value="' + x.bag.id + '"' + (x.bag.id === state.bag ? " checked" : "") + ">" +
        '<span class="ro-box" aria-hidden="true"></span>' +
        '<span class="ro-txt"><span class="ro-kg">' + x.bag.label + "</span>" +
        '<span class="ro-days">vydrží <b>' + x.days + "\u00a0" + plural(x.days, "deň", "dni", "dní") + "</b></span>" +
        (x.saving > 0 ? '<span class="ro-save">−' + x.saving + "\u00a0% za kg</span>" : "") + "</span>" +
        // cena s predplatným (zľava PARAMS.plans.mesiac), ako „na deň s predplatným“ pod kartami a v kroku platby
        '<span class="ro-price">' + (x.price == null ? "cena —" : eur(x.price * (1 - r.params.plans.mesiac))) + "</span>" +
        (x.bag.id === r.recBag ? '<span class="ro-rec">Odporúčame</span>' : "") + "</label>";
    }).join("");

    $("f-comp").textContent = p.composition;
    $("f-anal").textContent = "Proteín " + p.protein + "\u00a0%, hrubý tuk " + p.fat + "\u00a0%" +
      (p.missing.some(function (m) { return /popol/.test(m); }) ? " (ostatné hodnoty doplníme)." :
        ", popol " + num(p.ash, p.ash % 1 ? 1 : 0) + "\u00a0%, vláknina " + num(p.fiber, 1) + "\u00a0%, vápnik " + num(p.calcium, 1) + "\u00a0%, fosfor " + num(p.phosphorus, 1) + "\u00a0%, vlhkosť " + p.moisture + " %.");
    $("f-add").textContent = p.additives || "Doplníme.";
    $("f-trace").textContent = p.trace || "Doplníme.";

    $("r-pack").src = p.img;
    $("r-pack").alt = "Balenie Granula: " + p.name;
    if (window.GranulaCompare) GranulaCompare.render($("r-compare"), p.id);
    paintBag(r);
  }
  function paintBag(r) {
    var x = bagOf(r);
    var kg = x.bag.id === "18" ? "2×9" : String(x.bag.kg);
    $("r-badge-kg").textContent = kg;
    $("r-badge-kg").classList.toggle("long", kg.length > 2);
    $("r-perday").textContent = x.price == null ? "Cena sa doplní" : eur(x.price * (1 - r.params.plans.mesiac) / x.days) + " na deň";
  }
  $("r-bags").addEventListener("change", function (e) {
    state.bag = e.target.value; save(); rememberDog(); paintBag(result());
  });

  /* ---------------- objednávka ---------------- */
  // Objednávky sa otvoria, keď bude napojená platobná brána (Stripe) — dovtedy tlačidlo len informuje o štarte.
  // Predaj zapína server (lib/checkout-gate.ts): CHECKOUT_ENABLED alebo tajný ?test=<token>. Bez toho ostáva
  // dotazník ako doteraz (predregistrácia). Token sa z URL hneď odstráni a drží sa len v tejto záložke.
  var CHECKOUT_OPEN = false;
  var TEST_KEY = "granula-checkout-test";
  // návrat zo Stripe Embedded Checkout: ?session_id=cs_… → stránka Hotovo číta stav zo servera
  var PAY_SESSION = (function () { try { var v = new URLSearchParams(location.search).get("session_id") || ""; return /^cs_(test|live)_[A-Za-z0-9]+$/.test(v) ? v : ""; } catch (e) { return ""; } })();
  if (PAY_SESSION) { state.ordered = true; state.paySession = PAY_SESSION; }
  var testToken = (function () {
    try {
      var q = new URLSearchParams(location.search), t = q.get("test");
      if (t) {
        sessionStorage.setItem(TEST_KEY, t);
        q.delete("test");
        history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q.toString() : "") + location.hash);
      }
      return sessionStorage.getItem(TEST_KEY) || "";
    } catch (e) { return ""; }
  })();
  if (window.fetch) {
    fetch("/api/checkout/status", { cache: "no-store", headers: testToken ? { "X-Checkout-Test": testToken } : {} })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (s) {
        if (!s || !s.open) return;
        CHECKOUT_OPEN = true;
        // výber doručenia (doprava.js): Packeta, SPS výdajné miesto, SPS kuriér
        if (window.GranulaDelivery) {
          var lastMethod = "";
          GranulaDelivery.init(order, { onChange: function () {
            order.querySelector('[data-err="objednavka"]').hidden = true; resetPayment(); if (current === "objednavka") renderOrder();
            var m = GranulaDelivery.method();
            if (m && m !== lastMethod) { lastMethod = m; track("delivery_selected", orderProps()); }
          } });
          GranulaDelivery.enable({ packetaKey: s.packetaKey || "", mode: s.mode, saved: state.delivery, bag: bagOf(result()).bag.id });
          // platba cez Stripe: pôvodné platobné polia (karta, prevod, peňaženky) skryť
          $("pay-legacy").hidden = true;
          // platba je samostatná stránka #platba: sekcia Platba tu zmizne, pod formulárom je tlačidlo „Pokračovať k platbe“
          $("pay-sec").hidden = true;
          $("s-next").hidden = false;
          $("order-h").innerHTML = "Ešte krok. <span>Doručenie.</span>";
          order.setAttribute("data-title", "Doručenie — Granula");
          // povinné polia: hviezdička pri popise + poznámka (iba pri otvorenom predaji, predregistrácia bez zmeny)
          order.classList.add("co-req");
          order.querySelector(".req-note").hidden = false;
          // súhlasy pred platbou (12/2026): VOP povinný, novinky nepovinný (predvolene nezaškrtnutý; zahŕňa aj
          // pripomenutie nedokončenej objednávky, samostatné políčko pripomenutia zadanie 12/2026 zrušilo)
          $("consent-f").hidden = false;
          $("news").checked = !!state.news;
          ["email", "phone", "fname", "lname", "street", "zip", "city"].forEach(function (id) { var f = $(id); if (f) f.setAttribute("aria-required", "true"); });
        }
        if (current === "objednavka") renderOrder();
      })
      .catch(function () {});
  }
  function days(n) { return n + " " + plural(n, "deň", "dni", "dní"); }
  /* P7: údaje pre Klaviyo „Started Checkout“ / „Placed Order“ (posiela cookies.js iba so súhlasom s marketingom).
     Cena je iba informatívna (účtuje server); odkaz späť obnoví odpovede z quiz_sessions. */
  function klaviyoCheckout(d, orderNumber) {
    var r = result(), p = r.product, x = bagOf(r), disc = r.params.plans[state.plan] || 0;
    var price = x.price == null ? null : Math.round(x.price * (1 - disc) * 100) / 100;
    var abs = function (u) { try { return new URL(u, location.href).href; } catch (e) { return u; } };
    var back = location.origin + "/granule-na-mieru?kviz=" + qid() + "#vysledok";
    var item = { ProductID: p.id, SKU: "GRAN-" + p.id + "-" + x.bag.id, ProductName: p.name + " " + x.bag.label, Quantity: 1,
      ItemPrice: price, RowTotal: price, ProductURL: back, ImageURL: abs(p.img), Categories: ["Granule na mieru"] };
    return {
      email: d && d.email, firstName: d && d.firstName,
      event: {
        $event_id: orderNumber ? "order-" + orderNumber : "checkout-" + qid(),
        $value: price, ItemNames: [item.ProductName], CheckoutURL: back, Items: [item],
        DogName: state.dogname, Recipe: p.name, RecipeId: p.id, BagKg: x.bag.id, Plan: state.plan === "mesiac" ? "predplatné" : "jednorazovo",
        GramsPerDay: r.dose.grams, DaysPerBag: x.days, Carrier: d && d.carrier || null, ReminderConsent: !orderNumber
      }
    };
  }
  function renderOrder() {
    var r = result(), p = r.product, x = bagOf(r), plans = r.params.plans;
    var d = plans[state.plan] || 0, ship = r.params.shipping;
    // doprava podľa dopravcu a balenia (doprava-config.js); bez nového výberu doručenia cena z engine
    if (window.GranulaDelivery && GranulaDelivery.active()) {
      GranulaDelivery.setBag(x.bag.id);
      var dm = GranulaDelivery.method();
      // cena dopravy podľa plánu (cenník v doprava-config.js: jednorazovo / predplatné; 0 = zadarmo)
      if (dm) ship = GranulaCarriers.price(dm, x.bag.id, ship, state.plan);
      else { // doprava ešte nevybraná (nič nie je predvolené) → najlacnejšia možnosť s „od“
        var opts = GranulaCarriers.methodsFor(x.bag.id).map(function (m) { return GranulaCarriers.price(m, x.bag.id, r.params.shipping, state.plan); });
        if (opts.length) { ship = Math.min.apply(null, opts); var shipFrom = true; }
      }
      order.querySelectorAll("[data-method]").forEach(function (e) { e.textContent = shipEur(GranulaCarriers.price(e.getAttribute("data-method"), x.bag.id, r.params.shipping, state.plan)); });
    }
    order.querySelectorAll('input[name="plan"]').forEach(function (i) { i.checked = i.value === state.plan; });
    Object.keys(plans).forEach(function (k) {
      order.querySelector('[data-plan-price="' + k + '"]').textContent = x.price == null ? "cena —" : eur(x.price * (1 - plans[k]));
    });
    order.querySelectorAll("[data-plan-kg]").forEach(function (e) { e.textContent = "za " + x.bag.label; });
    order.querySelectorAll("[data-ship-price]:not([data-method])").forEach(function (e) { e.textContent = eur(ship); });
    $("s-pack").src = p.img;
    $("s-pack").alt = "Balenie Granula: " + p.name;
    $("s-name").textContent = p.name;
    $("s-meta").textContent = x.bag.label + " · denná dávka " + r.dose.grams + " g";
    $("s-bag-l").textContent = "Balenie " + x.bag.label;
    $("bz-days").textContent = " (pri " + r.dose.grams + "\u00a0g denne vydrží balenie " + x.bag.label + " " + days(x.days) + ")";
    $("s-bag").textContent = x.price == null ? "—" : eur(x.price);
    $("s-disc-row").hidden = !d || x.price == null;
    $("s-disc-l").textContent = "Zľava Bezodnej Granuly −" + Math.round(d * 100) + "\u00a0%";
    $("s-disc").textContent = x.price == null ? "" : "−" + eur(x.price * d);
    var od = shipFrom ? "od\u00a0" : "";
    // predplatné: bežnú cenu dopravy (jednorazová) ukážeme prečiarknutú a riadok zvýrazníme ako zľavu
    var shipFull = null;
    if (d && window.GranulaCarriers && GranulaCarriers.methodsFor) {
      var dm2 = window.GranulaDelivery && GranulaDelivery.active() ? GranulaDelivery.method() : null;
      if (dm2) shipFull = GranulaCarriers.price(dm2, x.bag.id, r.params.shipping, "raz");
      else { var fo = GranulaCarriers.methodsFor(x.bag.id).map(function (m) { return GranulaCarriers.price(m, x.bag.id, r.params.shipping, "raz"); }); if (fo.length) shipFull = Math.min.apply(null, fo); }
      if (shipFull != null && shipFull <= ship) shipFull = null;
    }
    $("s-ship-row").className = shipFull != null ? "disc" : "";
    $("s-ship-l").textContent = shipFull != null && !ship ? "Doprava na výdajné miesto" : "Doprava";
    $("s-ship").innerHTML = shipFull != null ? "<s>" + eur(shipFull) + "</s>" + (ship ? od + eur(ship) : "zadarmo") : od + shipEur(ship);
    var total = x.price == null ? null : Math.round((x.price * (1 - d) + ship) * 100) / 100;
    $("s-total").textContent = total == null ? "—" : od + eur(total);
    $("s-note").textContent = d ? "Potom " + od + eur(total) + " každých " + days(x.days) + ". Ďalšie balenie odošleme približne " + days(r.params.reorderLeadDays) + " predtým, ako sa minie." : "Platíš raz. Ďalšie balenie si objednáš, keď budeš chcieť.";
    $("s-fine").textContent = "Platbu bezpečne spracuje Stripe." + (d ? " Bezodnú Granulu zrušíš jedným klikom v Granula Portáli." : "");
    // vlastný súhlas s opakovanou platbou (text Stripe pri karte je vypnutý, terms: never) → na stránke #platba
    $("p-fine").textContent = d && total != null
      ? "Platbu bezpečne spracuje Stripe. Zaplatením súhlasíš, že ti každých " + days(x.days) + " strhneme z karty " + eur(total) + " za ďalšie balenie, kým Bezodnú Granulu nezrušíš. Zrušíš ju jedným klikom v Granula Portáli."
      : "Platbu bezpečne spracuje Stripe.";
    var btn = $("s-submit");
    var newFlow = window.GranulaDelivery && GranulaDelivery.active();
    btn.disabled = !CHECKOUT_OPEN;
    btn.setAttribute("aria-disabled", String(!CHECKOUT_OPEN));
    btn.textContent = CHECKOUT_OPEN ? (total == null ? "Objednať" : "Zaplatiť " + eur(total)) : "Objednávky čoskoro";
    if (newFlow) { btn.textContent = paying ? "Pripravujem platbu…" : "Pokračovať k platbe"; btn.disabled = paying; $("s-next").disabled = paying; }
    $("s-ann").hidden = CHECKOUT_OPEN;
    order.querySelectorAll(".wallet").forEach(function (w) { w.disabled = !CHECKOUT_OPEN; });
  }
  function shipUI() {
    var v = order.ship.value;
    $("ship-point").hidden = v !== "packeta";
    $("tel-f").hidden = v !== "kurier";
    var bank = order.pm.value === "prevod";
    $("pm-card").hidden = bank; $("pm-bank").hidden = !bank;
  }
  $("pick-btn").addEventListener("click", function () {
    // sem príde widget Packety (výber výdajného miesta na mape); dovtedy textové pole
    $("point-f").hidden = false; this.setAttribute("aria-expanded", "true"); $("point").focus();
  });
  $("promo-btn").addEventListener("click", function () {
    var v = $("promo").value.trim(), m = $("promo-msg");
    m.hidden = !v;
    m.textContent = v ? "Kód „" + v + "“ nepoznáme." : "";
  });
  order.addEventListener("change", function (e) {
    if (e.target.name === "plan") { state.plan = e.target.value; save(); resetPayment(); renderOrder(); syncQuiz(current); track("plan_selected", orderProps()); }
    if (e.target.name === "ship" || e.target.name === "pm") shipUI();
    if (e.target.name === "news") { state.news = e.target.checked; save(); }
    if (e.target.name === "terms" && e.target.checked) e.target.removeAttribute("aria-invalid");
  });
  function checkout(wallet) {
    if (!CHECKOUT_OPEN) return; // pred štartom sa neobjednáva
    if (window.GranulaDelivery && GranulaDelivery.active()) {
      // nový tok: doručenie → (krok 4) platba cez Stripe. Údaje o platbe sa tu nezbierajú.
      var res = GranulaDelivery.validate(), err = order.querySelector('[data-err="objednavka"]');
      // súhlas s VOP je povinný (server ho overí znova, CheckoutInputSchema.terms)
      $("terms").removeAttribute("aria-invalid");
      if (!$("terms").checked) {
        $("terms").setAttribute("aria-invalid", "true");
        res = res.ok ? { ok: false, message: "Na pokračovanie potrebujeme tvoj súhlas s obchodnými podmienkami.", focus: $("terms") }
          : { ok: false, message: res.message + " Potvrď súhlas s obchodnými podmienkami.", focus: res.focus };
      }
      err.textContent = res.ok ? "" : res.message;
      err.hidden = res.ok;
      if (!res.ok) { if (res.focus) res.focus.focus(); return; }
      state.delivery = res.delivery; save();
      startPayment(res.delivery);
      return;
    }
    var need = ["email", "fname", "lname", "street", "zip", "city"];
    if (order.ship.value === "packeta") need.push("point");
    if (order.ship.value === "kurier") need.push("tel");
    if (!wallet && order.pm.value === "karta") need = need.concat(["cc", "exp", "cvc"]);
    var bad = need.filter(function (n) {
      var f = order.elements[n];
      return !f.value.trim() || (f.type === "email" && !f.checkValidity());
    });
    order.querySelectorAll(".input").forEach(function (f) { f.removeAttribute("aria-invalid"); });
    bad.forEach(function (n) { order.elements[n].setAttribute("aria-invalid", "true"); });
    if (bad.indexOf("point") !== -1) $("point-f").hidden = false;
    order.querySelector('[data-err="objednavka"]').hidden = !bad.length;
    if (bad.length) { order.elements[bad[0]].focus(); return; }
    // Žiadne dáta sa nikam neposielajú: platbu spracuje Stripe po napojení backendu (pozri README).
    order.querySelectorAll("#cc,#exp,#cvc").forEach(function (f) { f.value = ""; });
    state.ordered = true; save();
    location.hash = "hotovo";
  }
  /* ---------------- platba: POST /api/checkout → vlastný formulár cez Stripe Elements ----------------
     Checkout Session (ui_mode „elements“) sa vytvorí na serveri (cena, metadata), tu sa iba vykreslí: Express Checkout
     Element (Apple Pay / Google Pay) a Payment Element (karta) v našom dizajne. Meno, e-mail a telefón máme z kroku
     doručenia, krajina je pevne SK. Potvrdenie (aj 3D Secure) rieši checkout.loadActions().confirm(); po platbe
     Stripe presmeruje na return_url (?session_id=…#hotovo), objednávku zakladá webhook. */
  var STRIPE_FONT = "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;700;800&display=swap";
  var APPEARANCE = {
    theme: "flat",
    labels: "above",
    variables: {
      fontFamily: "Montserrat, Arial, Helvetica, sans-serif",
      // dotykové zariadenia 16 px: menšie písmo v poli karty iOS Safari po ťuknutí priblíži
      fontSizeBase: window.matchMedia && window.matchMedia("(hover:none) and (pointer:coarse)").matches ? "16px" : "15px", fontWeightNormal: "500",
      colorText: "#000000", colorPrimary: "#0047BB", colorBackground: "#FFF7EE", colorDanger: "#B3261E",
      colorTextPlaceholder: "#8A8178", borderRadius: "0px", spacingUnit: "4px", gridRowSpacing: "12px", gridColumnSpacing: "12px"
    },
    rules: {
      ".Input": { border: "2px solid #000000", backgroundColor: "#FFF7EE", boxShadow: "none", padding: "13px 14px", fontWeight: "500" },
      ".Input:focus": { border: "2px solid #0047BB", boxShadow: "0 0 0 2px #0047BB", outline: "none" },
      ".Input--invalid": { border: "2px solid #B3261E", boxShadow: "none", color: "#000000" },
      ".Label": { fontSize: "13px", fontWeight: "700", color: "#000000", marginBottom: "6px" },
      ".Error": { color: "#B3261E", fontSize: "13px", fontWeight: "600" },
      ".Tab": { border: "1.5px solid #CDBFB0", boxShadow: "none" },
      ".Tab--selected": { border: "2px solid #0047BB", boxShadow: "none" }
    }
  };
  // „i“ pri Bezodnej Granule: rozbalí vysvetlenie pod voľbou (klik nezmení vybraný typ nákupu)
  $("bz-i").addEventListener("click", function (e) {
    e.preventDefault(); e.stopPropagation();
    var open = this.getAttribute("aria-expanded") !== "true";
    this.setAttribute("aria-expanded", String(open));
    $("pp-help").hidden = !open;
  });
  // „i“ pri e-maile: čo sa dá robiť v Granula Portáli
  $("portal-i").addEventListener("click", function (e) {
    e.preventDefault();
    var open = this.getAttribute("aria-expanded") !== "true";
    this.setAttribute("aria-expanded", String(open));
    $("portal-help").hidden = !open;
  });
  // „i“ pri kastrácii: jedna veta, prečo sa pýtame (faktor energie 1,6 vs. 1,8 v engine.js ≈ o desatinu menej)
  $("neut-i").addEventListener("click", function (e) {
    e.preventDefault();
    var open = this.getAttribute("aria-expanded") !== "true";
    this.setAttribute("aria-expanded", String(open));
    $("neut-help").hidden = !open;
  });
  var pay = null, paying = false; // pay = { key, clientSecret, publishableKey, delivery, checkout, express, element, ready }
  var paypage = $("paypage");
  // zmena doručenia alebo plánu po pripravení platby: stará Checkout Session neplatí, treba ju pripraviť znova
  function resetPayment() {
    if (!pay) return;
    try { if (pay.express) pay.express.destroy(); } catch (e) {}
    try { if (pay.element) pay.element.destroy(); } catch (e) {}
    pay = null;
    $("pay-express").hidden = true;
    $("pay-or").hidden = true;
    $("pay-element").setAttribute("aria-busy", "true");
    $("pay-element").textContent = "Načítavam platobný formulár…";
    $("p-err").hidden = true;
    $("p-submit").disabled = true;
    $("p-submit").textContent = "Načítavam platbu…";
  }
  function loadStripeJs() {
    if (window.Stripe) return Promise.resolve();
    return new Promise(function (ok, fail) {
      var sc = document.createElement("script");
      sc.src = "https://js.stripe.com/dahlia/stripe.js";
      sc.onload = ok; sc.onerror = function () { fail(new Error("Platobný formulár sa nenačítal. Skús to prosím znova.")); };
      document.head.appendChild(sc);
    });
  }
  // fakturačné údaje z kroku doručenia (krajina vždy SK; adresa iba pri kuriérovi, pri výdajnom mieste ju nemáme)
  function billingOf(d) {
    var a = { country: "SK" };
    if (d && d.address && d.address.street) { a.line1 = d.address.street; a.city = d.address.city; a.postal_code = String(d.address.zip || "").replace(/\s+/g, ""); }
    return { name: (d && d.name) || "", address: a };
  }
  function orderError(msg) {
    var err = order.querySelector('[data-err="objednavka"]');
    err.textContent = msg || "Platbu sa nepodarilo pripraviť. Skús to prosím znova.";
    err.hidden = false;
  }
  function payError(msg) {
    track("payment_failed", Object.assign(orderProps(), { reason: String(msg || "unknown").slice(0, 120) }));
    var err = $("p-err");
    err.textContent = msg || "Platba neprešla. Skús to prosím znova alebo inou kartou.";
    err.hidden = false;
  }
  function payLabel() {
    var t = $("p-total").textContent;
    return t && t !== "—" ? "Zaplatiť " + t : "Zaplatiť";
  }
  function payKey(delivery) {
    return JSON.stringify([state.plan, bagOf(result()).bag.id, delivery, !!$("terms").checked, !!$("news").checked]);
  }
  // „Pokračovať k platbe“: server pripraví Checkout Session (cena, metadata), potom stránka #platba
  function startPayment(delivery) {
    if (paying) return;
    var key = payKey(delivery);
    if (pay && pay.key === key) { go("platba"); return; } // nič sa nezmenilo: tá istá platba
    resetPayment();
    paying = true;
    renderOrder();
    order.querySelector('[data-err="objednavka"]').hidden = true;
    var answers = {};
    ANSWERS.forEach(function (k) { if (k !== "bag" && k !== "bagKey" && k !== "plan") answers[k] = state[k]; });
    var headers = { "Content-Type": "application/json" };
    if (testToken) headers["X-Checkout-Test"] = testToken;
    Promise.all([
      fetch("/api/checkout", { method: "POST", headers: headers, body: JSON.stringify({ answers: answers, plan: state.plan, bag: bagOf(result()).bag.id, delivery: delivery, quizSession: qid(), consent: consentNow(), reminder: !!$("news").checked, terms: !!$("terms").checked, news: !!$("news").checked }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.error || "Platbu sa nepodarilo pripraviť."); e.field = j.field; throw e; } return j; }); }),
      loadStripeJs()
    ])
      .then(function (res) {
        pay = { key: key, clientSecret: res[0].clientSecret, publishableKey: res[0].publishableKey, delivery: delivery, ready: false };
        // P7: identify(customer_id) — email do PostHogu nejde; zdroj návštevy má PostHog sám ($initial_utm_*, $initial_referrer)
        if (res[0].customerId && window.GranulaAnalytics) GranulaAnalytics.identify(res[0].customerId, { $set: { has_checkout: true } });
        // „Started Checkout“ iba so súhlasom s pripomenutím (políčko) — súhlas s cookies na emaily nestačí
        // keď ju poslal server (KLAVIYO_PRIVATE_KEY, nezávisle od cookies), prehliadač ju neposiela; „Placed Order“ potom pošle webhook
        state.reminderServer = !!res[0].reminderServer; save();
        if (window.GranulaMarketing && $("news").checked && !res[0].reminderServer) GranulaMarketing.startedCheckout(klaviyoCheckout(delivery));
        paying = false;
        go("platba");
      })
      .catch(function (e) {
        paying = false;
        renderOrder();
        orderError(e.message);
      });
  }
  // stránka #platba: rekapitulácia, súhrn a platobný formulár (Stripe Elements sa vytvoria raz na Session)
  function renderPay() {
    if (!pay) return;
    renderOrder();
    ["name", "meta", "bag-l", "bag", "disc-l", "disc", "total", "note"].forEach(function (k) { $("p-" + k).textContent = $("s-" + k).textContent; });
    $("p-ship-price").innerHTML = $("s-ship").innerHTML;
    $("p-ship-row").className = $("s-ship-row").className; $("p-ship-l").textContent = $("s-ship-l").textContent;
    $("p-disc-row").hidden = $("s-disc-row").hidden;
    $("p-pack").src = $("s-pack").src;
    $("p-pack").alt = $("s-pack").alt;
    var d = pay.delivery, M = window.GranulaCarriers && GranulaCarriers.METHODS[d.method];
    // telefón v tvare +421 949 832 707; výdajné miesto rovnako upravené ako v karte pod dopravcom (FHB posiela adresy často VEĽKÝMI)
    var tel = String(d.phone || "").replace(/^(\+\d{3})(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4");
    $("p-contact").textContent = d.name + " · " + d.email + " · " + tel;
    var chosenEl = d.point && order.querySelector('.dl-pick[data-for="' + d.method + '"] .dl-chosen');
    var where = chosenEl && chosenEl.textContent ? [].map.call(chosenEl.querySelectorAll("b, span:not(.dl-tag)"), function (e) { return e.textContent; }).join(", ")
      : d.point ? [d.point.name, [d.point.street, [d.point.zip, d.point.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")].filter(Boolean).join(", ")
      : d.address ? [d.address.street, [d.address.zip, d.address.city].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "";
    $("p-ship").textContent = (M ? M.label : d.method) + (where ? ": " + where : "");
    if (pay.ready) { $("p-submit").disabled = false; $("p-submit").textContent = payLabel(); }
    if (!pay.checkout) mountPayment();
  }
  function mountPayment() {
    var p = pay, btn = $("p-submit");
    var stripe = window.Stripe(p.publishableKey, { locale: "sk" });
    var checkoutSdk = stripe.initCheckoutElementsSdk({
      clientSecret: p.clientSecret,
      elementsOptions: { appearance: APPEARANCE, fonts: [{ cssSrc: STRIPE_FONT }] }
    });
    p.checkout = checkoutSdk;
    p.actions = checkoutSdk.loadActions(); // pripraviť hneď (karta aj peňaženky)
    // Apple Pay / Google Pay (iba ak ich prehliadač ponúka) a Link; PayPal, Klarna… nie
    p.express = checkoutSdk.createExpressCheckoutElement({
      buttonHeight: 48,
      buttonTheme: { applePay: "black", googlePay: "black" },
      layout: { maxColumns: 2, maxRows: 1, overflow: "auto" },
      paymentMethods: { applePay: "auto", googlePay: "auto", link: "auto", paypal: "never", amazonPay: "never", klarna: "never" }
    });
    p.express.on("ready", function (ev) {
      var any = ev && ev.availablePaymentMethods && Object.keys(ev.availablePaymentMethods).some(function (k) { return ev.availablePaymentMethods[k]; });
      $("pay-express").hidden = !any;
      $("pay-or").hidden = !any;
    });
    // Apple Pay / Google Pay / Link: potvrdenie s udalosťou z Express Checkout (údaje z peňaženky); akcie sú
    // pripravené vopred, aby okno peňaženky dostalo odpoveď hneď (inak sa dlho točí a peňaženka vyprší)
    p.express.on("confirm", function (ev) {
      $("p-err").hidden = true;
      track("payment_submitted", Object.assign(orderProps(), { payment_method: (ev && ev.expressPaymentType) || "express" }));
      p.actions.then(function (r) {
        if (r.type !== "success") throw new Error("Platbu sa nepodarilo dokončiť.");
        return r.actions.confirm({ expressCheckoutConfirmEvent: ev });
      }).then(function (res) {
        if (res && res.type === "error") throw new Error(res.error && res.error.message);
      }).catch(function (e) {
        try { if (ev && ev.paymentFailed) ev.paymentFailed({ reason: "fail" }); } catch (x) {}
        payError(e.message);
      });
    });
    p.express.mount("#pay-express");
    // karta: bez mena, e-mailu, telefónu a adresy (máme ich), bez textu mandátu Stripe; Link je tlačidlo v Express Checkout
    // (vo formulári karty by Link pridal „Uložiť údaje“ s e-mailom a povinným telefónom)
    p.element = checkoutSdk.createPaymentElement({
      layout: "tabs",
      fields: { billingDetails: { name: "never", email: "never", phone: "never", address: "never" } },
      terms: { card: "never" },
      wallets: { applePay: "never", googlePay: "never", link: "never" }
    });
    var box = $("pay-element");
    box.textContent = "";
    p.element.on("ready", function () {
      box.removeAttribute("aria-busy");
      p.ready = true;
      btn.disabled = false;
      btn.textContent = payLabel();
    });
    p.element.on("loaderror", function (ev) { payError((ev && ev.error && ev.error.message) || "Platobný formulár sa nenačítal."); });
    p.element.mount(box);
  }
  // „Zaplatiť“: potvrdenie karty (Stripe zobrazí 3D Secure, ak ho banka chce) → presmerovanie na Hotovo
  function confirmPayment() {
    if (!pay || !pay.ready || paying) return;
    paying = true;
    track("payment_submitted", Object.assign(orderProps(), { payment_method: "card" }));
    var btn = $("p-submit"), p = pay;
    btn.disabled = true;
    btn.textContent = "Spracúvam platbu…";
    $("p-err").hidden = true;
    p.actions
      .then(function (r) {
        if (r.type !== "success") throw new Error("Platbu sa nepodarilo dokončiť. Skús to prosím znova.");
        return r.actions.confirm({ billingAddress: billingOf(p.delivery) });
      })
      .then(function (res) {
        // úspech = presmerovanie na return_url; sem sa vráti iba chyba (zamietnutá karta, zrušené overenie…)
        if (res && res.type === "error") throw new Error(res.error && res.error.message);
      })
      .catch(function (e) {
        payError(e.message);
        btn.disabled = false;
        btn.textContent = payLabel();
      })
      .then(function () { paying = false; });
  }
  $("p-submit").addEventListener("click", confirmPayment);

  order.addEventListener("submit", function (e) { e.preventDefault(); checkout(false); });
  order.querySelectorAll(".wallet").forEach(function (w) { w.addEventListener("click", function () { checkout(true); }); });

  /* ---------------- hotovo ---------------- */
  function renderDone() {
    var r = result(), x = bagOf(r), sub = r.params.plans[state.plan] > 0;
    $("d-text").textContent = state.dogname + " má večeru vybavenú: " + r.product.name + ". Prvé balenie sa chystá na cestu. Keď odíde, pošleme ti e-mail. " +
      (sub ? "Ďalšie príde samo okolo " + x.nextDay + ". dňa, skôr než miska zostane prázdna." : "Ďalšie si objednáš, keď budeš chcieť.");
    $("d-dose").textContent = r.dose.grams + " g";
    $("d-bag").textContent = x.bag.label;
    $("d-next").textContent = sub ? "~" + x.nextDay + ". deň" : "podľa teba";
    if (state.paySession) pollOrder(state.paySession, 0);
  }
  // stav objednávky po platbe: iba čítanie zo servera (objednávku zakladá webhook)
  function pollOrder(id, n) {
    var el = $("d-order");
    fetch("/api/checkout/session?session_id=" + encodeURIComponent(id), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        el.hidden = false;
        if (j.status === "paid") {
          el.textContent = "Číslo objednávky: " + j.order.number + ".";
          if (window.GranulaMarketing && state.delivery && !state.reminderServer) { try { GranulaMarketing.placedOrder(klaviyoCheckout(state.delivery, j.order.number)); } catch (e) {} }
          delete state.paySession; save();
        }
        else if (j.status === "processing" && n < 15) { el.textContent = "Platbu sme prijali, objednávku práve zakladáme…"; setTimeout(function () { pollOrder(id, n + 1); }, 2000); }
        else if (j.status === "processing") el.textContent = "Platbu sme prijali. Číslo objednávky ti príde e-mailom.";
        else { el.innerHTML = 'Platba nebola dokončená. <a href="#objednavka">Späť na platbu</a>'; state.ordered = false; save(); }
      })
      .catch(function () { el.hidden = false; el.textContent = "Stav objednávky sa nepodarilo načítať. Ak bola platba úspešná, potvrdenie ti príde e-mailom."; });
  }

  /* ---------------- smerovanie cez #hash ---------------- */

  /* ---------------- profil psa (radar) ----------------
     Hodnoty len z E.profilPsa(); graf nikdy neukazuje receptúry. */
  var profCard = $("prof"), profHome = $("prof-home");
  var radar = new GranulaRadar($("prof-radar"), { axes: E.PROFILE_AXES });
  var lastProf = null;
  var mobileQ = window.matchMedia("(max-width:900px)");
  function krokNo(id) { var i = STEPS.indexOf(id); return i !== -1 ? i + 1 : (id === "vysledok" ? 8 : 0); }
  function profNow() { return E.profilPsa(state, krokNo(current), params); }
  function placeProf() {
    var scr = screens[current], slot = null;
    if (scr && STEPS.indexOf(current) !== -1) slot = scr.querySelector(mobileQ.matches ? "[data-prof-m]" : "[data-prof-d]");
    (slot || profHome).appendChild(profCard);
  }
  // odpoveď v aktuálnom kroku: graf sa hneď pohne a riadok povie, čo sa zmenilo
  // jeden klik vyvolá „input“ aj „change“: spojiť do jednej zmeny
  var profPending = false;
  function profChange() {
    if (profPending) return;
    profPending = true;
    setTimeout(function () { profPending = false; profRun(); }, 0);
  }
  function profRun() {
    if (krokNo(current) < 1 || krokNo(current) > 7) return;
    var after = profNow();
    radar.update(after); lastProf = after;
  }
  // presun medzi krokmi: graf sa presunie do slotu aktuálnej obrazovky
  function profRoute() {
    placeProf();
    if (!krokNo(current)) return;
    var after = profNow();
    radar.update(after); lastProf = after;
  }
  (mobileQ.addEventListener ? mobileQ.addEventListener.bind(mobileQ, "change") : mobileQ.addListener.bind(mobileQ))(placeProf);

  var current = null;
  var screens = {};
  document.querySelectorAll("[data-screen]").forEach(function (s) { screens[s.dataset.screen] = s; });
  function go(id) { location.hash = id; }
  function route() {
    var id = location.hash.slice(1);
    if (!screens[id]) id = "krok-1";
    var bad = firstInvalid();
    var after = ["miesame", "vysledok", "objednavka", "platba", "hotovo"];
    if (STEPS.indexOf(id) > STEPS.indexOf(bad) && bad && STEPS.indexOf(id) !== -1) id = bad;
    if (after.indexOf(id) !== -1 && bad) id = bad;
    if (after.indexOf(id) !== -1 && id !== "miesame" && !result().product) id = "vysledok";
    if (id === "hotovo" && !state.ordered) id = "objednavka";
    if (id === "platba" && !pay) id = "objednavka"; // platba bez pripravenej Checkout Session (napr. po obnovení stránky)
    if (id !== location.hash.slice(1)) { history.replaceState(null, "", "#" + id); }
    if (current === id) return;
    if (id !== "hotovo") state.ordered = false;
    current = id;
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle("on", k === id); });
    document.title = screens[id].dataset.title;
    if (id === "miesame") runMix(); else cancelAnimationFrame(mixRaf);
    if (id === "vysledok") renderResult();
    if (id === "objednavka") { renderOrder(); shipUI(); if (once("checkout_started")) track("checkout_started", orderProps()); }
    if (id === "platba") renderPay();
    if (id === "hotovo") renderDone();
    syncQuiz(id);
    profRoute();
    window.scrollTo(0, 0);
    var h = screens[id].querySelector(".q-title, .rh-name");
    if (h) h.focus({ preventScroll: true });
    save();
  }

  // nový vstup do dotazníka (napr. z úvodnej stránky) po dokončenom psovi: čistý formulár,
  // dokončený pes je v štítku „Alebo pokračuj s“. Rozpracovaný dotazník ostáva vyplnený.
  var entry = location.hash.slice(1);
  if ((entry === "" || entry === "krok-1") && state.dogname && !firstInvalid()) {
    state = JSON.parse(JSON.stringify(BLANK));
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  // predvyplnenie z produktovej sekcie na úvodnej stránke: ?plemeno=…&vek=r2|m6&kg=…
  (function () {
    var q = new URLSearchParams(location.search);
    if (!q.has("plemeno")) return;
    if (E.BREEDS.some(function (b) { return b.id === q.get("plemeno"); })) { state.breed = q.get("plemeno"); state.breedSet = true; }
    var v = /^([rm])(\d+)$/.exec(q.get("vek") || "");
    if (v) { state.years = v[1] === "r" ? v[2] : "0"; state.months = v[1] === "m" ? v[2] : "0"; state.weeks = ""; }
    var kg = parseFloat(q.get("kg"));
    if (kg > 0 && kg <= 90) state.kg = kg;
    save();
    history.replaceState(null, "", location.pathname + location.hash);
  })();
  // P7: návrat z emailu opusteného košíka (Klaviyo): ?kviz=<id> → odpovede zo servera → výsledok
  var restoreId = (function () { try { return new URLSearchParams(location.search).get("kviz") || ""; } catch (e) { return ""; } })();
  if (restoreId) {
    try { var rq = new URLSearchParams(location.search); rq.delete("kviz"); history.replaceState(null, "", location.pathname + (rq.toString() ? "?" + rq.toString() : "") + location.hash); } catch (e) {}
  }
  function start() {
    fill();
    window.addEventListener("hashchange", route);
    route();
  }
  if (UUID_RE.test(restoreId) && window.fetch) {
    fetch("/api/quiz/" + restoreId, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (j && j.answers) {
          state = JSON.parse(JSON.stringify(BLANK));
          ANSWERS.forEach(function (k) { if (k in j.answers) state[k] = j.answers[k]; });
          state.breedSet = true;
          if (j.plan && j.plan in E.PARAMS.plans) state.plan = j.plan;
          if (j.bag) { state.bag = j.bag; var rr = result(); if (rr.product && rr.dose) state.bagKey = rr.product.id + "|" + rr.dose.grams; }
          state.qid = restoreId; state.entry = "email";
          save();
          if (!firstInvalid()) history.replaceState(null, "", location.pathname + location.search + "#vysledok");
        }
      })
      .catch(function () {})
      .then(start);
  } else start();
})();
