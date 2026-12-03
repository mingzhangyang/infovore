/* infovore — app.js
 * Pure client-side: no network calls, no backend. Answers, locale and the
 * last result live in localStorage under "infovore." keys only.
 */
(function () {
  "use strict";
  var UI = window.INFOVORE.UI;
  var QUESTIONS = window.INFOVORE.QUESTIONS;
  var ANIMALS = window.INFOVORE.ANIMALS;
  var ANALYSIS = window.INFOVORE.ANALYSIS;
  var DIMS = window.INFOVORE.DIMENSIONS; // breadth, depth, novelty, dissent, reach

  var S = window.INFOVORE_SCORING; // scoring.js — the one shared implementation
  var computeResult = S.computeResult;

  /* ---------- state ---------- */
  function detectLocale() {
    try {
      var saved = localStorage.getItem("infovore.locale");
      if (saved === "zh" || saved === "en") return saved;
    } catch (e) {}
    return (navigator.language || "zh").toLowerCase().indexOf("en") === 0 ? "en" : "zh";
  }
  var state = {
    locale: detectLocale(),
    view: "intro",           // intro | quiz | teaser | result
    idx: 0,                  // current question index
    answers: [],             // option ids, aligned with QUESTIONS
    teaserAfter: 0,          // 10 or 20 while a teaser is showing
    result: null             // {animal, scores, near, answers, ts}
  };
  try {
    var savedResult = localStorage.getItem("infovore.result");
    if (savedResult) state.result = JSON.parse(savedResult);
  } catch (e) {}

  function t(path) {
    var node = UI[state.locale];
    var parts = path.split(".");
    for (var i = 0; i < parts.length; i++) {
      if (node == null) break;
      node = node[parts[i]];
    }
    if (typeof node === "string") return node;
    var fb = UI.zh; // zh fallback per i18n plan
    for (var j = 0; j < parts.length; j++) { if (fb == null) break; fb = fb[parts[j]]; }
    return typeof fb === "string" ? fb : path;
  }
  function fmt(str, vars) {
    return str.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : _; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function otherLocale() { return state.locale === "zh" ? "en" : "zh"; }

  /* ---------- rendering ---------- */
  var views = {
    intro: document.getElementById("view-intro"),
    quiz: document.getElementById("view-quiz"),
    teaser: document.getElementById("view-teaser"),
    result: document.getElementById("view-result")
  };
  function show(view) {
    state.view = view;
    Object.keys(views).forEach(function (k) { views[k].hidden = k !== view; });
    document.documentElement.lang = state.locale === "zh" ? "zh-CN" : "en";
    document.getElementById("lang-zh").classList.toggle("active", state.locale === "zh");
    document.getElementById("lang-en").classList.toggle("active", state.locale === "en");
    window.scrollTo(0, 0);
  }

  function renderIntro() {
    var html = "";
    html += '<div class="hero"><div class="kicker">infovore</div>';
    html += "<h1>" + esc(t("intro.title")) + "</h1>";
    html += '<p class="tagline">' + esc(t("app.tagline")) + "</p></div>";
    html += '<div class="card"><p>' + esc(t("intro.body")) + "</p>";
    html += '<p class="note">' + esc(t("intro.note")) + "</p></div>";
    html += '<div class="center"><button class="btn" id="btn-start">' + esc(t("intro.start")) + "</button></div>";
    if (state.result) {
      html += '<div class="actions"><button class="btn secondary" id="btn-resume">' + esc(t("intro.resume")) + "</button></div>";
    }
    html += '<p class="meta" style="margin-top:18px">' + esc(t("intro.meta")) + "</p>";
    views.intro.innerHTML = html;
    document.getElementById("btn-start").addEventListener("click", startQuiz);
    var resume = document.getElementById("btn-resume");
    if (resume) resume.addEventListener("click", function () { renderResult(); show("result"); });
    show("intro");
  }

  function startQuiz() {
    state.idx = 0;
    state.answers = [];
    renderQuestion();
  }

  function renderQuestion() {
    var q = QUESTIONS[state.idx];
    var pct = Math.round((state.idx / QUESTIONS.length) * 100);
    var html = "";
    html += '<div class="progress-wrap"><div class="progress-label"><span>' +
      esc(fmt(t("quiz.progress"), { current: state.idx + 1, total: QUESTIONS.length })) +
      '</span></div><div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>';
    html += '<h2 class="q-prompt serif">' + esc(q.prompt[state.locale]) + "</h2>";
    html += '<div class="options">';
    q.options.forEach(function (o) {
      html += '<button type="button" class="option" data-opt="' + o.id + '"><span class="oid">' +
        o.id.toUpperCase() + "</span><span>" + esc(o.text[state.locale]) + "</span></button>";
    });
    html += "</div>";
    if (state.idx > 0) {
      html += '<div class="quiz-nav"><button type="button" class="link-btn" id="btn-back">← ' + esc(t("quiz.back")) + "</button></div>";
    }
    views.quiz.innerHTML = html;
    views.quiz.querySelectorAll(".option").forEach(function (btn) {
      btn.addEventListener("click", function () { answer(btn.getAttribute("data-opt")); });
    });
    var back = document.getElementById("btn-back");
    if (back) back.addEventListener("click", function () {
      state.answers.length = state.idx; // drop anything beyond
      state.idx -= 1;
      state.answers.length = state.idx;
      renderQuestion();
    });
    show("quiz");
  }

  function answer(optId) {
    state.answers[state.idx] = optId;
    var answered = state.idx + 1;
    if (answered === 10 || answered === 20) {
      state.teaserAfter = answered;
      renderTeaser();
      return;
    }
    advance();
  }

  function renderTeaser() {
    var key = state.teaserAfter === 10 ? "quiz.teaser10" : "quiz.teaser20";
    views.teaser.innerHTML =
      '<div class="teaser"><div class="dots">· · ·</div><p>' + esc(t(key)) + "</p>" +
      '<button class="btn" id="btn-teaser-next">' + esc(t("quiz.teaserContinue")) + "</button></div>";
    document.getElementById("btn-teaser-next").addEventListener("click", advance);
    show("teaser");
  }

  function advance() {
    if (state.idx + 1 >= QUESTIONS.length) {
      finish();
      return;
    }
    state.idx += 1;
    renderQuestion();
  }

  function finish() {
    var r = computeResult(state.answers);
    state.result = {
      animal: r.animal, scores: r.scores, near: r.near,
      answers: state.answers.slice(), ts: Date.now()
    };
    try { localStorage.setItem("infovore.result", JSON.stringify(state.result)); } catch (e) {}
    renderResult();
    show("result");
  }

  /* ---------- post-test analysis & action list (logic in scoring.js) ---------- */
  var bandOf = S.bandOf, sortedDims = S.sortedDims;
  function actionListFor(r) { return S.actionListFor(r.scores); }
  function actionId(r, it) { return r.ts + ":" + it.dim + ":" + it.kind + ":" + it.idx; }
  function loadDone() {
    try { return JSON.parse(localStorage.getItem("infovore.actions") || "{}"); } catch (e) { return {}; }
  }
  function saveDone(d) { try { localStorage.setItem("infovore.actions", JSON.stringify(d)); } catch (e) {} }

  function renderResult() {
    var r = state.result;
    if (!r) { renderIntro(); return; }
    var a = ANIMALS[r.animal];
    var loc = state.locale;
    var list = actionListFor(r);
    var doneMap = loadDone();
    var actedDims = [];
    list.items.forEach(function (it) { if (doneMap[actionId(r, it)] && actedDims.indexOf(it.dim) < 0) actedDims.push(it.dim); });
    var html = "";
    html += '<div class="result-head"><div class="you-are">' + esc(t("result.youAre")) + "</div>";
    html += "<h1>" + esc(a.name[loc]) + "</h1>";
    html += '<p class="animal-en">' + esc(a.name[otherLocale()]) + "</p>";
    html += '<span class="rarity">' + esc(fmt(t("result.rarity"), { pct: a.rarity })) + "</span></div>";
    if (lowOtter(r)) html += '<div class="card low-note"><p>' + esc(t("result.lowProfileNote")) + "</p></div>";

    html += '<div class="card"><h2>' + esc(t("result.verdictTitle")) + "</h2><p>" + esc(a.verdict[loc]) + "</p></div>";
    html += '<div class="card"><h2>' + esc(t("result.strengthsTitle")) + "</h2><p>" + esc(a.strengths[loc]) + "</p></div>";
    html += '<div class="animal-art" id="animal-art"></div>';
    html += '<div class="card blindspot"><h2>' + esc(t("result.blindspotTitle")) + "</h2><p>" + esc(a.blindspot[loc]) + "</p></div>";

    html += '<div class="card"><h2>' + esc(t("result.dimsTitle")) + "</h2>";
    DIMS.forEach(function (d) {
      var v = r.scores[d];
      html += '<div class="dim-row"><span>' + esc(t("dims." + d)) + '</span>' +
        '<span class="dim-track"><span class="dim-fill" style="display:block;width:' + v + '%"></span></span>' +
        '<span class="dim-val">' + v + "</span></div>";
      html += '<p class="dim-note">' + esc(ANALYSIS[d][bandOf(v)][loc]) + "</p>";
    });
    html += "</div>";

    /* analysis: strongest / weakest verdicts */
    var desc = sortedDims(r.scores, false), asc = sortedDims(r.scores, true);
    html += '<div class="card"><h2>' + esc(t("analysis.title")) + "</h2>";
    html += '<p class="analysis-line">' + esc(fmt(ANALYSIS.templates.strongest[loc], { dim: t("dims." + desc[0]), score: r.scores[desc[0]] })) + "</p>";
    html += '<p class="analysis-line">' + esc(fmt(ANALYSIS.templates.weakest[loc], { dim: t("dims." + asc[0]), score: r.scores[asc[0]] })) + "</p></div>";

    html += '<div class="card"><h2>' + esc(t("map.title")) + "</h2>";
    html += '<p class="note">' + esc(t("map.hint")) + "</p>";
    DIMS.forEach(function (d) {
      var v = r.scores[d];
      var acted = actedDims.indexOf(d) >= 0;
      var level = S.mapLevel(v, acted); // ticking an action brightens the region, state label included
      var st = S.mapState(level);
      var label = st === "lit" ? t("map.lit") : st === "half" ? t("map.half") : t("map.fog");
      html += '<div class="map-row state-' + st + (acted ? " acted" : "") + '"><div class="map-top"><span class="map-name">' +
        esc(t("map.regions." + d + ".name")) + '</span><span class="map-state">' + esc(label) + " · " + v + (acted ? " · " + esc(t("analysis.actedTag")) : "") + "</span></div>" +
        '<p class="map-desc">' + esc(t("map.regions." + d + ".desc")) + "</p>" +
        '<div class="map-meter"><i style="width:' + Math.max(level, 3) + '%"></i></div></div>';
    });
    html += '<p style="margin-top:14px"><strong>' + esc(t("map.shapeTitle")) + colon() + "</strong>" + esc(a.map_shape[loc]) + "</p>";
    html += "</div>";

    html += '<div class="card"><h2>' + esc(t("result.firstStepTitle")) + "</h2><p>" + esc(a.first_step[loc]) + "</p></div>";

    html += '<div class="card"><h2>' + esc(t("analysis.actionsTitle")) + "</h2>";
    if (list.keep) html += '<p class="note">' + esc(t("analysis.keepIntro")) + "</p>";
    html += '<div class="action-list">';
    list.items.forEach(function (it) {
      var id = actionId(r, it);
      html += '<label class="action-item"><input type="checkbox" data-action="' + esc(id) + '"' + (doneMap[id] ? " checked" : "") + "><span>" + esc(it.text[loc]) + "</span></label>";
    });
    html += "</div></div>";

    html += '<div class="actions"><button class="btn" id="btn-share-system">' + esc(t("share.system")) + "</button>" +
      '<button class="btn secondary" id="btn-share">' + esc(t("result.share")) + "</button>" +
      '<button class="btn secondary" id="btn-copy">' + esc(t("share.copyCaption")) + "</button>" +
      '<button class="btn secondary" id="btn-retake">' + esc(t("result.retake")) + "</button></div>";

    views.result.innerHTML = html;
    loadArt(r.animal, function (img) {
      var box = document.getElementById("animal-art");
      if (box && img) { box.appendChild(img); box.classList.add("has-art"); }
    });
    document.getElementById("btn-share").addEventListener("click", function () { downloadCard(a, r); });
    document.getElementById("btn-share-system").addEventListener("click", function () { systemShare(a, r); });
    document.getElementById("btn-copy").addEventListener("click", function (ev) { copyCaption(a, r, ev.target); });
    document.getElementById("btn-retake").addEventListener("click", startQuiz);
    views.result.querySelectorAll("input[data-action]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var d = loadDone();
        if (cb.checked) d[cb.getAttribute("data-action")] = 1; else delete d[cb.getAttribute("data-action")];
        saveDone(d);
        var y = window.scrollY;
        renderResult();
        window.scrollTo(0, y);
      });
    });
  }

  /* ---------- share card: 1080 x 1350 canvas PNG ---------- */
  var firstSentence = S.firstSentence;
  function colon() { return state.locale === "zh" ? "：" : ": "; }
  function lowOtter(r) { return r.animal === "otter" && S.isLowProfile(r.scores); }
  function wrapText(ctx, text, maxWidth, byChar) {
    var lines = [];
    if (byChar) {
      var cur = "";
      /* closing punctuation never starts a line: it hangs at the end of the previous one */
      var NO_START = "。，、；：！？）」』”’》…—";
      for (var i = 0; i < text.length; i++) {
        if (ctx.measureText(cur + text[i]).width > maxWidth && cur && NO_START.indexOf(text[i]) < 0) { lines.push(cur); cur = ""; }
        cur += text[i];
      }
      if (cur) lines.push(cur);
      return lines;
    }
    var words = text.split(/\s+/), line = "";
    words.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  /* Wrap to at most maxLines; if text is cut, the last line ends in an ellipsis. */
  function fitLines(ctx, text, maxWidth, maxLines, byChar) {
    var lines = wrapText(ctx, text, maxWidth, byChar);
    if (lines.length <= maxLines) return lines;
    lines = lines.slice(0, maxLines);
    var last = lines[maxLines - 1].replace(/[\s,，、;；:：—-]+$/, "");
    while (last && ctx.measureText(last + "…").width > maxWidth) last = last.slice(0, -1).replace(/\s+$/, "");
    lines[maxLines - 1] = last + "…";
    return lines;
  }
  /* Largest font (from sizes) at which the text fits in maxLines; else smallest size with ellipsis. */
  function fitText(ctx, text, fontFor, sizes, maxWidth, maxLines, byChar) {
    for (var i = 0; i < sizes.length; i++) {
      ctx.font = fontFor(sizes[i]);
      var lines = wrapText(ctx, text, maxWidth, byChar);
      if (lines.length <= maxLines) return { size: sizes[i], lines: lines };
    }
    var size = sizes[sizes.length - 1];
    ctx.font = fontFor(size);
    return { size: size, lines: fitLines(ctx, text, maxWidth, maxLines, byChar) };
  }

  /* Art convention: MZ supplies one square WebP illustration per animal
   * in the repo's art/ folder. PNG masters are archived outside the repo.
   * Missing art falls back gracefully. */
  function loadArt(key, cb) {
    var img = new Image();
    img.onload = function () { cb(img); };
    img.onerror = function () { cb(null); };
    img.src = "art/" + key + ".webp";
  }

  function siteUrl() {
    if (location.protocol === "http:" || location.protocol === "https:") return location.origin + location.pathname;
    return "infovore";
  }
  function captionText(a, r) {
    var loc = state.locale;
    return fmt(t("share.caption"), {
      animal: a.name[loc], pct: a.rarity,
      blind: firstSentence(a.blindspot[loc], loc), url: siteUrl()
    });
  }
  function copyCaption(a, r, btn) {
    var text = captionText(a, r);
    function done() { if (btn) { var old = btn.textContent; btn.textContent = t("share.copied"); setTimeout(function () { btn.textContent = old; }, 1600); } }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, done); }
    else {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  }

  function buildCard(a, r, cb) {
    var loc = state.locale;
    var canvas = document.createElement("canvas");
    canvas.width = 1080; canvas.height = 1350;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f7f1e5"; ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = "#b4551f"; ctx.lineWidth = 3; ctx.strokeRect(30, 30, 1020, 1290);
    ctx.textAlign = "center";

    ctx.font = "600 32px Georgia, 'Songti SC', serif";
    ctx.fillStyle = "#b4551f";
    ctx.fillText("infovore", 540, 108);

    ctx.fillStyle = "#2b2620";
    ctx.font = "700 104px Georgia, 'Songti SC', 'STSong', serif";
    ctx.fillText(a.name[loc], 540, 228);

    ctx.font = "italic 36px Georgia, 'Songti SC', serif";
    ctx.fillStyle = "#7a6f5f";
    ctx.fillText(a.name[otherLocale()], 540, 288);

    loadArt(r.animal, function (img) {
      /* illustration zone: square 580x580, x 250..830, y 320..900 */
      var ART = { x: 250, y: 320, side: 580 };
      if (img) {
        var side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, ART.x, ART.y, ART.side, ART.side);
      } else {
        ctx.save();
        ctx.strokeStyle = "#d8c9ae"; ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.strokeRect(ART.x, ART.y, ART.side, ART.side);
        ctx.setLineDash([]);
        ctx.fillStyle = "#e9dcc3";
        ctx.beginPath(); ctx.arc(540, 610, 140, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#b4551f";
        ctx.font = "700 140px Georgia, serif";
        ctx.fillText(a.name.en.charAt(0), 540, 660);
        ctx.restore();
      }

      var byChar = loc === "zh";
      /* verdict: up to 3 lines, shrinking from 44px to 36px before ellipsizing */
      var verdictText = lowOtter(r) ? t("share.lowProfileVerdict") : firstSentence(a.verdict[loc], loc);
      ctx.fillStyle = "#2b2620";
      var v = fitText(ctx, verdictText, function (px) { return px + "px Georgia, 'Songti SC', serif"; },
        [42, 38, 35], 900, 3, byChar);
      var lh = Math.round(v.size * 1.3);
      var y = 970;
      v.lines.forEach(function (ln) { ctx.fillText(ln, 540, y); y += lh; });

      ctx.font = "600 34px -apple-system, 'PingFang SC', sans-serif";
      ctx.fillStyle = "#b4551f";
      y += 8;
      ctx.fillText(fmt(t("share.rarityLabel"), { pct: a.rarity }), 540, y);

      ctx.fillStyle = "#2b2620";
      var blind = t("share.blindspotLabel") + colon() + firstSentence(a.blindspot[loc], loc);
      var bl = fitText(ctx, blind, function (px) { return px + "px Georgia, 'Songti SC', serif"; },
        [32, 29, 27], 900, 2, byChar);
      var by = y + 54;
      bl.lines.forEach(function (ln) { ctx.fillText(ln, 540, by); by += Math.round(bl.size * 1.35); });

      ctx.font = "26px Georgia, serif";
      ctx.fillStyle = "#7a6f5f";
      ctx.fillText(t("share.footer"), 540, 1290);
      cb(canvas);
    });
  }

  function downloadCard(a, r) {
    buildCard(a, r, function (canvas) {
      var link = document.createElement("a");
      link.download = "infovore-" + r.animal + ".png";
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  function systemShare(a, r) {
    buildCard(a, r, function (canvas) {
      var text = captionText(a, r);
      if (navigator.canShare && canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (!blob) { downloadCard(a, r); return; }
          var file = new File([blob], "infovore-" + r.animal + ".png", { type: "image/png" });
          var payload = { files: [file], text: text };
          if (navigator.canShare(payload)) { navigator.share(payload).catch(function () {}); return; }
          if (navigator.share) { navigator.share({ text: text, url: siteUrl() }).catch(function () {}); return; }
          downloadCard(a, r);
        }, "image/png");
      } else if (navigator.share) {
        navigator.share({ text: text, url: siteUrl() }).catch(function () {});
      } else { downloadCard(a, r); }
    });
  }

  /* ---------- language toggle ---------- */
  function setLocale(loc) {
    state.locale = loc;
    try { localStorage.setItem("infovore.locale", loc); } catch (e) {}
    if (state.view === "intro") renderIntro();
    else if (state.view === "quiz") renderQuestion();
    else if (state.view === "teaser") renderTeaser();
    else if (state.view === "result") { renderResult(); show("result"); }
  }
  document.getElementById("lang-zh").addEventListener("click", function () { setLocale("zh"); });
  document.getElementById("lang-en").addEventListener("click", function () { setLocale("en"); });

  renderIntro();
})();
