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
  /* ?from=<animal>: the visitor came through a friend's share link */
  var friend = (function () {
    try {
      var m = /[?&]from=([a-z_]+)/.exec(location.search || "");
      return m && ANIMALS[m[1]] ? m[1] : null;
    } catch (e) { return null; }
  })();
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
  /* All local storage, "infovore." keys only:
   *   result   last result {animal, scores, near, answers, ts}
   *   history  [{animal, scores, ts}] every test, oldest first
   *   done     {itemId: finishedTs} actions & expeditions ticked off
   *   notes    {expeditionId: "one line"} optional reflections
   *   period   retest reminder period in days (30/60/90)
   *   locale   zh | en
   * (v1's "actions" key is migrated into "done" once, then removed.) */
  var storage = null;
  try { storage = localStorage; } catch (e) {}
  var records = S.localRecords(storage), generation = records.generation();
  var store, lastMap = null, lastWeek = null, weekTimer;
  var whyOpen = { ts: null, dims: {} }; // which "where this score comes from" panels are open
  function getJSON(key, fallback) { return records.read(generation, key, fallback); }
  function setJSON(key, val) {
    if (records.write(generation, key, val)) return true;
    resetAfterClear(); return false;
  }
  function loadRecords() {
    state.result = getJSON("result", null);
    if (state.result && !(state.result.scores && state.result.animal && state.result.ts)) state.result = null;
    var upgraded = S.rescore(state.result);
    if (upgraded !== state.result) { state.result = upgraded; records.write(generation, "result", upgraded); }
    store = { done: getJSON("done", {}), notes: getJSON("notes", {}), history: getJSON("history", []),
      period: S.normPeriod(getJSON("period", 30)) };
    if (state.result) {
      store.history = S.historyWith(store.history, state.result);
      records.write(generation, "history", store.history);
    }
    var original = JSON.stringify(store.done), legacy = getJSON("actions", null);
    if (legacy) store.done = S.migrateLegacyActions(legacy, store.done);
    store.done = S.normalizeKeepCompletions(store.done, store.history);
    if (legacy || JSON.stringify(store.done) !== original) {
      if (records.write(generation, "done", store.done) && legacy) records.remove(generation, "actions");
    }
  }
  function resetAfterClear() {
    generation = records.generation();
    state.idx = 0; state.answers = []; state.teaserAfter = 0;
    lastMap = null; lastWeek = null;
    loadRecords();
    views.result.innerHTML = ""; views.quiz.innerHTML = ""; views.teaser.innerHTML = "";
    renderIntro();
  }
  function ensureGeneration() {
    if (generation === records.generation()) return true;
    resetAfterClear(); return false;
  }
  // A retest does not change the deletion generation. Refresh stale results
  // without interrupting a quiz in progress.
  function syncLatestResult() {
    if (!ensureGeneration()) return false;
    if (state.view === "quiz" || state.view === "teaser") return true;
    var stored = getJSON("result", state.result), latest = S.rescore(stored);
    if (latest !== stored) records.write(generation, "result", latest);
    if ((latest && latest.ts) === (state.result && state.result.ts)) return true;
    state.result = latest;
    lastMap = null; lastWeek = null;
    store.history = getJSON("history", store.history);
    store.period = S.normPeriod(getJSON("period", store.period));
    if (state.view === "result" && latest) renderResult();
    else renderIntro();
    return false;
  }
  function ensureAssignment(g, round, week, id, expedition) {
    if (!syncLatestResult() || state.view !== "result" || generation !== g ||
        !state.result || state.result.ts !== round) return false;
    if (week !== S.weeklyStart(round, Date.now())) {
      rerenderKeepingScroll(); return false;
    }
    store.done = getJSON("done", store.done);
    var valid;
    if (expedition) {
      var exp = S.expeditionFor(state.result.scores, store.done, week);
      valid = exp && exp.id === id;
    } else {
      valid = S.actionListFor(state.result.scores, store.done, week, round).items.some(function (it) { return it.id === id; });
    }
    if (!valid) rerenderKeepingScroll();
    return !!valid;
  }
  loadRecords();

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
    if (view !== "result") clearTimeout(weekTimer);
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
    if (friend) {
      html += '<div class="card friend-card"><div class="friend-art" id="friend-art"></div><div>' +
        '<p class="friend-line">' + esc(fmt(t("friend.intro"), { animal: animalName(friend) })) + "</p>" +
        '<p class="friend-ask">' + esc(t("friend.ask")) + "</p></div></div>";
    }
    html += '<div class="card"><p>' + esc(t("intro.body")) + "</p>";
    html += '<p class="note">' + esc(t("intro.note")) + "</p></div>";
    html += '<div class="center"><button class="btn" id="btn-start">' + esc(t("intro.start")) + "</button></div>";
    if (state.result) {
      html += '<div class="actions"><button class="btn secondary" id="btn-resume">' + esc(t("intro.resume")) + "</button></div>";
      var rs = S.retestStatus(state.result.ts, store.period, Date.now());
      if (rs.due) html += '<p class="note center" style="margin-top:12px">' + esc(fmt(t("retest.introDue"), { days: rs.days })) + "</p>";
    }
    html += '<p class="meta" style="margin-top:18px">' + esc(t("intro.meta")) + "</p>";
    views.intro.innerHTML = html;
    if (friend) {
      var fBox = document.getElementById("friend-art");
      loadArt(friend, function (img) { if (img && fBox && fBox === document.getElementById("friend-art")) fBox.appendChild(img); });
    }
    document.getElementById("btn-start").addEventListener("click", startQuiz);
    var resume = document.getElementById("btn-resume");
    if (resume) resume.addEventListener("click", function () {
      syncLatestResult();
      if (state.view === "intro" && state.result) { renderResult(); show("result"); }
    });
    show("intro");
  }

  function startQuiz() {
    if (!ensureGeneration()) return;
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
    var text = t("quiz.teaser20");
    if (state.teaserAfter === 10) {
      var lead = S.leadingDims(state.answers.slice(0, 10));
      text = !lead.length ? t("quiz.teaser10None") :
        fmt(t(lead.length > 1 ? "quiz.teaser10Tie" : "quiz.teaser10"), { dims: S.joinDims(lead, state.locale) });
    }
    views.teaser.innerHTML =
      '<div class="teaser"><div class="dots">· · ·</div><p>' + esc(text) + "</p>" +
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
    if (!ensureGeneration()) return;
    var r = computeResult(state.answers);
    store.history = getJSON("history", store.history);
    var latest = S.rescore(getJSON("result", state.result));
    if (latest) store.history = S.historyWith(store.history, latest);
    var previous = store.history[store.history.length - 1];
    state.result = {
      animal: r.animal, scores: r.scores, near: r.near, v: r.v,
      answers: state.answers.slice(), ts: Math.max(Date.now(), previous ? previous.ts + 1 : 0)
    };
    if (!setJSON("result", state.result)) return;
    store.history = S.historyWith(store.history, state.result);
    if (!setJSON("history", store.history)) return;
    renderResult();
    show("result");
  }

  /* ---------- result page ----------
   * Order: who you are → the map (main visual) → verdict & art → analysis
   * → interventions (expedition + actions) → retest & history → share. */
  function regionName(d) { return t("map.regions." + d + ".name"); }
  function animalName(key) { return ANIMALS[key] ? ANIMALS[key].name[state.locale] : key; }
  function stateLabel(st) { return st === "lit" ? t("map.lit") : st === "half" ? t("map.half") : t("map.fog"); }
  function fmtDate(ts) {
    var d = new Date(ts);
    return state.locale === "zh"
      ? d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日"
      : d.toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" });
  }
  function itemMeta(it) {
    return fmt(t("library.meta"), { step: it.step, min: it.minutes, form: t("library.forms." + it.form) });
  }
  function previousEntry(r) {
    var h = store.history, last = h[h.length - 1];
    return h.length >= 2 && last.ts === r.ts ? h[h.length - 2] : null;
  }

  function renderResult() {
    var r = state.result;
    if (!r) { renderIntro(); return; }
    var a = S.resultCopy(r);
    var loc = state.locale, renderedGeneration = generation;
    store.done = getJSON("done", store.done);
    store.notes = getJSON("notes", store.notes);
    store.history = S.historyWith(getJSON("history", store.history), r);
    store.period = S.normPeriod(getJSON("period", store.period));
    var cycle = S.weeklyStart(r.ts, Date.now());
    lastWeek = cycle;
    clearTimeout(weekTimer);
    weekTimer = setTimeout(function () { if (state.view === "result" && ensureGeneration()) rerenderKeepingScroll(); },
      Math.max(1, cycle + 7 * S.DAY - Date.now()));
    var list = S.actionListFor(r.scores, store.done, cycle, r.ts);
    var exp = S.expeditionFor(r.scores, store.done, cycle);
    var acted = S.actedDims(Object.keys(store.done), store.done, r.ts);
    var levels = {};
    DIMS.forEach(function (d) { levels[d] = S.mapLevel(r.scores[d], acted.indexOf(d) >= 0); });
    var same = lastMap && lastMap.ts === r.ts;
    var prevLevels = same ? lastMap.levels : null, prevActed = same ? lastMap.acted : null;
    lastMap = { ts: r.ts, levels: levels, acted: acted };

    var html = "";
    html += '<div class="result-head"><div class="you-are">' + esc(t("result.youAre")) + "</div>";
    html += "<h1>" + esc(a.name[loc]) + "</h1>";
    html += '<p class="animal-en">' + esc(a.name[otherLocale()]) + "</p>";
    html += '<span class="rarity">' + esc(fmt(t("result.rarity"), { pct: a.rarity })) + "</span>";
    if (friend) html += '<p class="friend-compare">' + esc(fmt(t(friend === r.animal ? "friend.same" : "friend.compare"), { animal: animalName(friend) })) + "</p>";
    html += '<div class="head-share"><button class="btn" id="btn-share-top">' + esc(t("share.cta")) + "</button></div></div>";
    if (r.rescored) html += rescoredHtml(r);
    if (lowOtter(r)) html += '<div class="card low-note"><p>' + esc(t("result.lowProfileNote")) + "</p></div>";

    var prev = previousEntry(r);
    var report = prev ? S.migrationReport(prev, r, store.done, store.period) : null;
    if (report) html += migrationHtml(report);

    /* the map — main visual */
    html += '<div class="card map-card"><h2>' + esc(t("map.title")) + "</h2>";
    html += '<p class="note">' + esc(t("map.hint")) + "</p>";
    var labels = {}, values = {};
    DIMS.forEach(function (d) { labels[d] = regionName(d); values[d] = r.scores[d] + " · " + stateLabel(S.mapState(levels[d])); });
    html += '<div class="map-frame" id="map-frame">' + window.INFOVORE_MAP.render({
      levels: levels, prev: prevLevels, acted: acted, prevActed: prevActed, labels: labels, values: values, aria: t("map.aria"), uid: "m" + r.ts
    }) + "</div>";
    html += '<p class="map-shape"><strong>' + esc(t(a.personal ? "map.shapeTitleYours" : "map.shapeTitle")) + colon() + "</strong>" + esc(a.map_shape[loc]) + "</p>";
    html += '<div class="mapfoot"><div class="mapfoot-title">' + esc(t("map.footTitle")) + "</div>";
    DIMS.forEach(function (d) {
      var st = S.mapState(levels[d]), isActed = acted.indexOf(d) >= 0;
      html += '<div class="mapfoot-row state-' + st + '">' +
        '<span class="mapfoot-name">' + esc(regionName(d)) + '<small>' + esc(t("dims." + d)) + "</small></span>" +
        '<span class="dim-track"><span class="dim-fill" style="display:block;width:' + Math.max(r.scores[d], 2) + '%"></span></span>' +
        '<span class="dim-val">' + r.scores[d] + "</span>" +
        '<span class="map-state">' + esc(stateLabel(st)) + (isActed ? " · " + esc(t("map.actedMark")) : "") + "</span></div>";
    });
    html += "</div></div>";

    html += '<div class="card"><h2>' + esc(t("result.verdictTitle")) + "</h2><p>" + esc(a.verdict[loc]) + "</p></div>";
    html += '<div class="card"><h2>' + esc(t("result.strengthsTitle")) + "</h2><p>" + esc(a.strengths[loc]) + "</p></div>";
    html += '<div class="animal-art" id="animal-art"></div>';
    html += '<div class="card blindspot"><h2>' + esc(t("result.blindspotTitle")) + "</h2><p>" + esc(a.blindspot[loc]) + "</p></div>";

    /* analysis: strongest / weakest, then each dimension's band reading */
    var desc = S.sortedDims(r.scores, false), asc = S.sortedDims(r.scores, true);
    html += '<div class="card"><h2>' + esc(t("analysis.title")) + "</h2>";
    html += '<p class="analysis-line">' + esc(fmt((a.strongest || ANALYSIS.templates.strongest)[loc], { dim: t("dims." + desc[0]), score: r.scores[desc[0]] })) + "</p>";
    html += '<p class="analysis-line">' + esc(fmt(ANALYSIS.templates.weakest[loc], { dim: t("dims." + asc[0]), score: r.scores[asc[0]] })) + "</p>";
    html += '<h3 class="sub">' + esc(t("result.dimsTitle")) + "</h3>";
    var why = S.scoreBreakdown(r.answers, r.scores, S.versionOf(r));
    if (whyOpen.ts !== r.ts) whyOpen = { ts: r.ts, dims: {} };
    DIMS.forEach(function (d) {
      html += '<p class="dim-note"><strong>' + esc(t("dims." + d)) + " · " + r.scores[d] + "</strong> " + esc(ANALYSIS[d][S.bandOf(r.scores[d])][loc]) + "</p>";
      if (why) html += whyHtml(d, why[d]);
    });
    html += "</div>";

    html += '<div class="card"><h2>' + esc(t("result.firstStepTitle")) + "</h2><p>" + esc(a.first_step[loc]) + "</p></div>";

    html += expeditionHtml(exp, r);

    /* weekly action list, drawn from the library */
    html += '<div class="card"><h2>' + esc(t("analysis.actionsTitle")) + "</h2>";
    if (list.keep) html += '<p class="note">' + esc(t("analysis.keepIntro")) + "</p>";
    else {
      var weak = S.weakestNote(r.scores), quote = loc === "zh" ? ["「", "」"] : ["\u201c", "\u201d"];
      function regionList(dims) {
        return S.joinNames(dims.map(function (d) { return quote[0] + regionName(d) + quote[1]; }), loc);
      }
      var targets = list.items.map(function (it) { return it.dim; }).filter(function (d, i, all) { return all.indexOf(d) === i; });
      var assessment = fmt(t(weak.state === "fog" ? "library.assessmentFog" : "library.assessmentDim"), { regions: regionList(weak.dims) });
      var recommendation = targets.length ? fmt(t("library.actionTargets"), { regions: regionList(targets) }) : t("library.actionsEmpty");
      html += '<p class="note">' + esc(assessment + (loc === "zh" ? "" : " ") + recommendation) + "</p>";
    }
    html += '<div class="action-list">';
    list.items.forEach(function (it) {
      var checked = !!store.done[it.id];
      html += '<label class="action-item"><input type="checkbox" data-item="' + esc(it.id) + '"' + (checked ? " checked" : "") + '><span class="action-body">' +
        '<span class="action-text">' + esc(it.text[loc]) + "</span>";
      if (it.kind === "act") {
        html += '<span class="action-meta">' + esc(itemMeta(it)) + " · " + esc(regionName(it.dim)) + "</span>";
        html += '<span class="action-done">' + esc(t("library.doneLabel")) + esc(it.done[loc]) + "</span>";
        if (it.bridge) html += '<span class="action-done">' + esc(t("library.bridgeLabel")) + esc(it.bridge[loc]) + "</span>";
      }
      html += "</span></label>";
    });
    html += "</div></div>";

    html += retestHtml(r);

    html += '<div class="actions"><button class="btn" id="btn-share">' + esc(t("share.cta")) + "</button>" +
      '<button class="btn secondary" id="btn-copy">' + esc(t("share.copyCaption")) + "</button>" +
      (report ? '<button class="btn secondary" id="btn-mig-card">' + esc(t("migration.share")) + "</button>" : "") +
      "</div>";

    views.result.innerHTML = html;
    window.INFOVORE_MAP.animate(document.getElementById("map-frame"));
    var artBox = document.getElementById("animal-art");
    loadArt(r.animal, function (img) {
      if (artBox && artBox === document.getElementById("animal-art") && img) {
        artBox.appendChild(img); artBox.classList.add("has-art");
      }
    });
    document.getElementById("btn-share").addEventListener("click", function () { shareResult(a, r); });
    document.getElementById("btn-share-top").addEventListener("click", function () { shareResult(a, r); });
    document.getElementById("btn-copy").addEventListener("click", function (ev) { copyCaption(a, r, ev.target); });
    if (report) document.getElementById("btn-mig-card").addEventListener("click", function () { shareMigration(r, report); });
    views.result.querySelectorAll("input[data-item]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        setDone(renderedGeneration, r.ts, cycle, cb.getAttribute("data-item"), cb.checked, false);
      });
    });
    var expBtn = document.getElementById("btn-exp-done");
    if (expBtn) expBtn.addEventListener("click", function () {
      setDone(renderedGeneration, r.ts, cycle, expBtn.getAttribute("data-item"), expBtn.getAttribute("data-done") !== "1", true);
    });
    var note = document.getElementById("exp-note");
    if (note) note.addEventListener("input", function () {
      var id = note.getAttribute("data-item");
      if (!ensureAssignment(renderedGeneration, r.ts, cycle, id, true) || !store.done[id]) return;
      store.notes = getJSON("notes", store.notes);
      if (note.value.trim()) store.notes[id] = note.value.slice(0, 280); else delete store.notes[id];
      if (syncLatestResult()) setJSON("notes", store.notes);
    });
    var period = document.getElementById("sel-period");
    if (period) period.addEventListener("change", function () {
      if (!ensureGeneration()) return;
      store.period = S.normPeriod(period.value);
      if (setJSON("period", store.period)) rerenderKeepingScroll();
    });
    document.getElementById("btn-retake").addEventListener("click", startQuiz);
    document.getElementById("btn-clear").addEventListener("click", clearAll);
    DIMS.forEach(function (d) {
      var el = document.getElementById("why-" + d);
      if (el) el.addEventListener("toggle", function () { whyOpen.dims[d] = el.open; });
    });
  }

  /* A saved result re-scored under revised rules: which rules changed, and
   * what moved for this person (dimensions, and the animal if it changed). */
  function rescoredHtml(r) {
    var loc = state.locale, old = r.rescored, revs = S.revisionsAfter(old.v);
    if (!revs.length) return "";
    var changes = DIMS.filter(function (d) { return old.scores[d] !== r.scores[d]; }).map(function (d) {
      return t("dims." + d) + " " + old.scores[d] + " → " + r.scores[d];
    });
    if (old.animal !== r.animal) changes.push(fmt(t("result.rescoredAnimal"), { from: animalName(old.animal), to: animalName(r.animal) }));
    if (!changes.length) return "";
    return '<div class="card low-note"><p>' + esc(fmt(t("result.rescoredNote"), {
      notes: revs.map(function (rev) { return fmt(t("result.rescoredRev"), { date: rev.date, note: rev.note[loc] }); }).join(""),
      changes: changes.join(loc === "zh" ? "；" : "; ")
    })) + "</p></div>";
  }

  /* "Where this score comes from": the questions behind one dimension, the
   * ones that cost points first. Option text is quoted as answered. The
   * full-marks option is deliberately not named: that would be an answer
   * key for the next retest. */
  function whyHtml(d, b) {
    var loc = state.locale;
    function q(row) { return QUESTIONS[row.index]; }
    function opt(row, id) {
      var hit = null;
      q(row).options.forEach(function (o) { if (o.id === id) hit = o; });
      return hit ? hit.text[loc] : "";
    }
    function qNo(row) { return fmt(t("analysis.whyQ"), { n: row.index + 1 }); }
    function nums(rows) { // zh "5、15、27" inside 第…题; en "Q5, Q15, Q27"
      return rows.slice().sort(function (x, y) { return x.index - y.index; })
        .map(function (x) { return loc === "zh" ? x.index + 1 : qNo(x); }).join(t("analysis.whyListSep"));
    }
    /* every question tied for the biggest drop, never an arbitrary cut */
    var k = b.lost.length ? b.lost[0].max - b.lost[0].got : 0;
    var top = b.lost.filter(function (x) { return x.max - x.got === k; });
    var shown = top.slice().sort(function (x, y) { return x.index - y.index; }).slice(0, 4);
    var summary = fmt(t("analysis.whySummary"), { n: b.rows.length, got: b.raw, max: b.max }) +
      (!top.length ? t("analysis.whyAllFull") :
        fmt(t(top.length === 1 ? "analysis.whyMostOne" : "analysis.whyMost"), {
          list: nums(shown), k: k,
          more: top.length > shown.length ? fmt(t("analysis.whyMore"), { n: top.length, rest: top.length - shown.length }) : ""
        })) +
      (b.capped ? (loc === "zh" ? "" : " ") + fmt(t("analysis.whyCapped"), { near: b.near }) : "");
    function row(x) {
      var h = '<li><span class="why-q"><strong>' + esc(qNo(x)) + "</strong> " + esc(q(x).prompt[loc]) + "</span>" +
        '<span class="why-a">' + esc(fmt(t("analysis.whyChose"), { opt: opt(x, x.chosen) })) +
        ' <span class="why-pts">· ' + esc(fmt(t("analysis.whyPoints"), { got: x.got, max: x.max })) + "</span></span>";
      if (x.got < x.max && x.elsewhere.length) {
        h += '<span class="why-else">' + esc(fmt(t("analysis.whyElsewhere"), {
          dims: x.elsewhere.map(function (e) { return t("dims." + e); }).join(t("analysis.whyListSep"))
        })) + "</span>";
      }
      return h + "</li>";
    }
    var h = '<details class="why" id="why-' + d + '"' + (whyOpen.dims[d] ? " open" : "") + "><summary>" + esc(summary) + "</summary>";
    if (b.traded.length) {
      var tradedTo = [];
      b.traded.forEach(function (x) { x.tradeoff.forEach(function (e) { if (tradedTo.indexOf(e) < 0) tradedTo.push(e); }); });
      tradedTo.sort(function (x, y) { return DIMS.indexOf(x) - DIMS.indexOf(y); });
      h += '<p class="why-note">' + esc(fmt(t(b.traded.length === 1 ? "analysis.whyTradedOne" : "analysis.whyTraded"), {
        list: nums(b.traded), dims: tradedTo.map(function (e) { return t("dims." + e); }).join(t("analysis.whyListSep"))
      })) + "</p>";
    }
    if (b.lost.length) h += '<h4 class="why-title">' + esc(t("analysis.whyLostTitle")) + '</h4><ol class="why-list">' + b.lost.map(row).join("") + "</ol>";
    if (b.full.length) h += '<h4 class="why-title">' + esc(t("analysis.whyFullTitle")) + '</h4><ol class="why-list">' + b.full.map(row).join("") + "</ol>";
    return h + "</details>";
  }

  function rerenderKeepingScroll() {
    if (!syncLatestResult() || state.view !== "result") return;
    var y = window.scrollY;
    renderResult();
    window.scrollTo(0, y);
  }
  function setDone(g, round, week, id, on, expedition) {
    if (!ensureAssignment(g, round, week, id, expedition)) return;
    if (on) {
      if (!store.done[id]) store.done[id] = Math.max(Date.now(), week);
    } else delete store.done[id];
    if (syncLatestResult() && setJSON("done", store.done)) rerenderKeepingScroll();
  }
  function clearAll() {
    if (!window.confirm(t("retest.clearConfirm"))) return;
    if (records.clear() === null) {
      window.alert(state.locale === "zh" ? "无法清除本地记录，请检查浏览器存储权限后重试。" : "Could not clear local records. Check browser storage permissions and try again.");
      return;
    }
    resetAfterClear();
  }

  function expeditionHtml(exp, r) {
    var loc = state.locale;
    var html = '<div class="card expedition"><h2>' + esc(t("expedition.title")) + "</h2>";
    if (!exp) return html + "<p>" + esc(t("expedition.exhausted")) + "</p></div>";
    var x = exp.item, isDone = !!store.done[x.id];
    html += '<h3 class="exp-title">' + esc(x.title[loc]) + "</h3>";
    html += '<p class="action-meta">' + esc(itemMeta(x)) + "</p>";
    html += '<dl class="exp-dl">' +
      "<dt>" + esc(t("expedition.why")) + "</dt><dd>" + esc(x.why[loc]) + "</dd>" +
      "<dt>" + esc(t("expedition.bridge")) + "</dt><dd>" + esc(x.bridge[loc]) + "</dd>" +
      "<dt>" + esc(t("expedition.how")) + "</dt><dd>" + esc(x.how[loc]) + "</dd>" +
      "<dt>" + esc(t("expedition.done")) + "</dt><dd>" + esc(x.done[loc]) + "</dd></dl>";
    html += '<p class="note">' + esc(t("expedition.noLinks")) + " " + esc(fmt(t("expedition.lights"), { region: regionName(exp.dim) })) + "</p>";
    if (isDone) {
      html += '<div class="exp-status"><span class="done-tag">✓ ' + esc(t("expedition.doneTag")) + "</span>" +
        '<button type="button" class="link-btn" id="btn-exp-done" data-item="' + esc(x.id) + '" data-done="1">' + esc(t("expedition.undo")) + "</button></div>";
      html += '<label class="exp-note-label" for="exp-note">' + esc(t("expedition.noteLabel")) + "</label>" +
        '<textarea id="exp-note" data-item="' + esc(x.id) + '" maxlength="280" rows="2" placeholder="' + esc(t("expedition.notePlaceholder")) + '">' +
        esc(store.notes[x.id] || "") + "</textarea>";
    } else {
      html += '<button type="button" class="btn small" id="btn-exp-done" data-item="' + esc(x.id) + '" data-done="0">' + esc(t("expedition.markDone")) + "</button>";
    }
    return html + "</div>";
  }

  function retestHtml(r) {
    var rs = S.retestStatus(r.ts, store.period, Date.now());
    var key = rs.days === 0 ? "retest.today" : rs.due ? "retest.due" : "retest.notDue";
    var html = '<div class="card retest"><h2>' + esc(t("retest.title")) + "</h2>";
    html += "<p>" + esc(fmt(t(key), { days: rs.days, period: rs.period })) + "</p>";
    html += '<div class="retest-row"><label for="sel-period">' + esc(t("retest.periodLabel")) + '</label><select id="sel-period">';
    S.PERIODS.forEach(function (n) {
      html += '<option value="' + n + '"' + (n === store.period ? " selected" : "") + ">" + esc(fmt(t("retest.periodOption"), { n: n })) + "</option>";
    });
    html += '</select><button class="btn small" id="btn-retake">' + esc(t("retest.retakeNow")) + "</button></div>";
    html += '<h3 class="sub">' + esc(t("retest.historyTitle")) + '</h3><ol class="history">';
    store.history.slice().reverse().forEach(function (h) {
      html += "<li>" + esc(fmt(t("retest.historyItem"), { date: fmtDate(h.ts), animal: animalName(h.animal) })) + "</li>";
    });
    html += "</ol>";
    html += '<button type="button" class="link-btn danger" id="btn-clear">' + esc(t("retest.clear")) + "</button></div>";
    return html;
  }

  function migrationHtml(m) {
    var html = '<div class="card migration"><h2>' + esc(t("migration.title")) + "</h2>";
    html += '<p class="mig-line">' + esc(m.changed
      ? fmt(t("migration.changed"), { from: animalName(m.from), to: animalName(m.to) })
      : fmt(t("migration.same"), { animal: animalName(m.to) })) + "</p>";
    html += '<p class="note">' + esc(fmt(t("migration.interval"), { days: m.days })) +
      (m.short ? " " + esc(fmt(t("migration.intervalShort"), { period: m.period })) : "") + "</p>";
    if (m.rules && m.rules.revisions.length) {
      var revDates = m.rules.revisions.map(function (rev) { return rev.date; });
      html += '<p class="note">' + esc(m.rules.aligned
        ? fmt(t("migration.rulesAligned"), { date: revDates[0] })
        : fmt(t("migration.rulesChanged"), { date: revDates.join(t("analysis.whyListSep")) })) + "</p>";
    }
    var total = m.actions.length + m.expeditions.length;
    /* what you did comes first, so an unchanged type reads as "here is the ground you covered", not "nothing lit" */
    if (!m.changed) html += "<p>" + esc(t(total ? "migration.sameBodyActive" : "migration.sameBody")) + "</p>";
    html += '<h3 class="sub">' + esc(t("migration.activityTitle")) + "</h3>";
    html += "<p>" + esc(total ? fmt(t("migration.activity"), { a: m.actions.length, e: m.expeditions.length }) : t("migration.activityNone")) + "</p>";
    if (total) {
      html += '<ul class="mig-items">';
      m.expeditions.concat(m.actions).forEach(function (id) {
        var it = S.findItem(id);
        if (!it) return;
        var label = it.title ? it.title[state.locale] : it[state.locale];
        html += "<li>" + esc(label) + (store.notes[id] ? '<span class="mig-note">“' + esc(store.notes[id]) + "”</span>" : "") + "</li>";
      });
      html += "</ul>";
    }
    html += '<h3 class="sub">' + esc(t("migration.litTitle")) + "</h3>";
    html += "<p>" + (m.lit.length ? esc(m.lit.map(regionName).join(" · ")) : esc(t(total ? "migration.litNoneActive" : "migration.litNone"))) + "</p>";
    html += '<h3 class="sub">' + esc(t("migration.keptTitle")) + "</h3>";
    html += "<p>" + (m.kept.length ? esc(m.kept.map(regionName).join(" · ")) : esc(t("migration.keptNone"))) + "</p>";
    html += '<h3 class="sub">' + esc(t("migration.dimsTitle")) + '</h3><div class="mig-dims">';
    m.dims.forEach(function (x) {
      var sign = x.delta > 0 ? "+" + x.delta : x.delta < 0 ? "−" + Math.abs(x.delta) : "±0";
      html += '<div class="mig-row"><span>' + esc(t("dims." + x.dim)) + "</span><span class=\"mig-nums\">" + x.before + " → " + x.after +
        '</span><span class="mig-delta' + (x.delta > 0 ? " up" : "") + '">' + sign + "</span></div>";
    });
    html += "</div>";
    return html + "</div>";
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

  /* Shared links always point at the public site (never localhost or a preview
   * deployment), and carry the sharer's animal so the landing page can greet. */
  var SITE = (window.INFOVORE_QR && window.INFOVORE_QR.site) || "https://infovore.orangely.xyz/";
  function siteUrl(animal) { return SITE + (animal && ANIMALS[animal] ? "?from=" + animal : ""); }
  function captionText(a, r) {
    var loc = state.locale;
    return fmt(t("share.caption"), {
      animal: a.name[loc], pct: a.rarity,
      blind: firstSentence(a.blindspot[loc], loc), url: siteUrl(r.animal)
    });
  }
  function copyCaption(a, r, btn) { copyText(captionText(a, r), btn); }
  function showManualCopy(text, btn) {
    var parent = btn.parentNode, panel = parent.querySelector(".manual-copy");
    if (!panel) {
      panel = document.createElement("label");
      panel.className = "manual-copy";
      var hint = document.createElement("span"), field = document.createElement("textarea");
      hint.textContent = t("share.copyFailed"); hint.setAttribute("role", "status");
      field.readOnly = true; field.rows = 4;
      panel.appendChild(hint); panel.appendChild(field); parent.appendChild(panel);
    }
    panel.querySelector("textarea").value = text;
  }
  /* cb(ok) is told whether the text really reached the clipboard */
  function copyText(text, btn, cb) {
    function finish(ok) {
      if (btn && btn.isConnected) {
        btn.textContent = t(ok ? "share.copied" : "share.copyCaption");
        if (ok) {
          var panel = btn.parentNode.querySelector(".manual-copy");
          if (panel) panel.remove();
          setTimeout(function () { btn.textContent = t("share.copyCaption"); }, 1600);
        } else showManualCopy(text, btn);
      }
      if (cb) cb(ok);
    }
    function legacy() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      try { ta.select(); return document.execCommand("copy") === true; }
      catch (e) { return false; }
      finally { document.body.removeChild(ta); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        Promise.resolve(navigator.clipboard.writeText(text)).then(function () { finish(true); },
          function () { finish(legacy()); });
        return;
      }
    } catch (e) {} // clipboard access can also throw synchronously
    finish(legacy());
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
      /* illustration zone: square 500x500, x 290..790, y 310..810 */
      var ART = { x: 290, y: 310, side: 500 };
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
        ctx.beginPath(); ctx.arc(540, 560, 140, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#b4551f";
        ctx.font = "700 140px Georgia, serif";
        ctx.fillText(a.name.en.charAt(0), 540, 610);
        ctx.restore();
      }

      var byChar = loc === "zh";
      /* verdict: up to 3 lines, shrinking from 44px to 36px before ellipsizing */
      var verdictText = firstSentence(a.verdict[loc], loc);
      ctx.fillStyle = "#2b2620";
      var v = fitText(ctx, verdictText, function (px) { return px + "px Georgia, 'Songti SC', serif"; },
        [42, 38, 35], 900, 3, byChar);
      var lh = Math.round(v.size * 1.3);
      var y = 884;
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

      drawInvite(ctx, r.animal);
      cb(canvas);
    });
  }

  /* ---------- share sheet ----------
   * One flow everywhere: show the card as a real <img> (long-press saves it in
   * WeChat / Xiaohongshu, which block downloads and the Web Share API), then
   * offer whatever this browser can do: system share, save, copy caption. */
  var IN_APP = /MicroMessenger|xhsdiscover|Weibo|DingTalk|QQ\//i.test((typeof navigator !== "undefined" && navigator.userAgent) || "");
  function openSheet(canvas, filename, caption, url) {
    var sheet = document.getElementById("share-sheet");
    var dataUrl = canvas.toDataURL("image/png");
    var canShare = !IN_APP && typeof navigator.share === "function";
    var html = '<div class="sheet-panel" role="dialog" aria-modal="true" aria-label="' + esc(t("share.sheetTitle")) + '">' +
      '<img class="sheet-card" src="' + dataUrl + '" alt="' + esc(t("share.sheetTitle")) + '">' +
      '<p class="sheet-hint">' + esc(t(IN_APP ? "share.hintInApp" : "share.hint")) + "</p>" +
      '<p class="sheet-status" id="sheet-status" role="status" aria-live="polite" hidden></p>' +
      '<div class="sheet-actions">' +
      (canShare ? '<button class="btn" id="sheet-system" disabled>' + esc(t("share.preparing")) + "</button>" : "") +
      (IN_APP ? "" : '<button class="btn' + (canShare ? " secondary" : "") + '" id="sheet-save">' + esc(t("share.save")) + "</button>") +
      '<button class="btn secondary" id="sheet-copy">' + esc(t("share.copyCaption")) + "</button>" +
      '<button class="link-btn" id="sheet-close">' + esc(t("share.close")) + "</button></div></div>";
    sheet.innerHTML = html;
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
    function close() { sheet.hidden = true; sheet.innerHTML = ""; document.body.classList.remove("sheet-open"); document.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    sheet.onclick = function (e) { if (e.target === sheet) close(); };
    document.getElementById("sheet-close").addEventListener("click", close);
    var copyBtn = document.getElementById("sheet-copy"), status = document.getElementById("sheet-status");
    copyBtn.addEventListener("click", function () { status.hidden = true; copyText(caption, copyBtn); });
    var save = document.getElementById("sheet-save");
    if (save) save.addEventListener("click", function () {
      var link = document.createElement("a");
      link.download = filename; link.href = dataUrl;
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
    });
    /* Wait for encoding before enabling native share. The eventual share() call
     * stays synchronous with the click, preserving Safari's user activation. */
    var sys = document.getElementById("sheet-system"), payload = { text: caption, url: url };
    if (sys) {
      function ready(blob) {
        if (!sys.isConnected) return;
        try {
          if (blob && typeof File === "function" && navigator.canShare) {
            var image = { files: [new File([blob], filename, { type: "image/png" })], text: caption };
            if (navigator.canShare(image)) payload = image;
          }
        } catch (e) {} // encoding/file-sharing failure: the image can still be saved
        if (!payload.files) { status.textContent = t("share.textOnly"); status.hidden = false; }
        sys.textContent = t("share.system"); sys.disabled = false;
      }
      sys.addEventListener("click", function () {
        if (sys.disabled || !sys.isConnected) return;
        var p;
        try { p = navigator.share(payload); } catch (e) { p = Promise.reject(e); }
        Promise.resolve(p).catch(function (err) {
          if (err && err.name === "AbortError") return; // the person closed the share panel
          shareFallback();
        });
      });
      try { canvas.toBlob(ready, "image/png"); } catch (e) { ready(null); }
    }
    function shareFallback() {
      if (!status.isConnected) return;
      copyText(caption, copyBtn, function (ok) {
        if (!status.isConnected) return;
        status.textContent = t(ok ? "share.systemFallback" : "share.systemFallbackManual");
        status.hidden = false;
      });
    }
    document.getElementById("sheet-close").focus();
  }
  function shareResult(a, r) {
    buildCard(a, r, function (canvas) {
      openSheet(canvas, "infovore-" + r.animal + ".png", captionText(a, r), siteUrl(r.animal));
    });
  }

  /* bottom band shared by both cards: invitation + domain on the left, QR on the right */
  function drawInvite(ctx, animal) {
    var codes = (window.INFOVORE_QR && window.INFOVORE_QR.codes) || {};
    var rows = codes[animal] || codes[""];
    ctx.strokeStyle = "#e2d7c3"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 1180); ctx.lineTo(1000, 1180); ctx.stroke();
    ctx.save();
    ctx.textAlign = "left";
    ctx.font = "600 32px -apple-system, 'PingFang SC', sans-serif"; ctx.fillStyle = "#2b2620";
    ctx.fillText(t("share.cardInvite"), 80, 1238);
    ctx.font = "28px -apple-system, 'PingFang SC', sans-serif"; ctx.fillStyle = "#b4551f";
    ctx.fillText(SITE.replace(/^https?:\/\//, "").replace(/\/$/, ""), 80, 1284);
    ctx.restore();
    if (!rows) return;
    var n = rows.length, box = 124, quiet = 6, cell = (box - 2 * quiet) / n, x0 = 1000 - box, y0 = 1188;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0, box, box);
    ctx.fillStyle = "#2b2620";
    for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++)
      if (rows[yy].charAt(xx) === "1") ctx.fillRect(x0 + quiet + xx * cell, y0 + quiet + yy * cell, cell + 0.4, cell + 0.4);
  }

  /* ---------- migration card: 1080 x 1350, before → after ---------- */
  function shareMigration(cur, m) {
    var loc = state.locale;
    var canvas = document.createElement("canvas");
    canvas.width = 1080; canvas.height = 1350;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f7f1e5"; ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = "#b4551f"; ctx.lineWidth = 3; ctx.strokeRect(30, 30, 1020, 1290);
    ctx.textAlign = "center";
    ctx.font = "600 32px Georgia, 'Songti SC', serif"; ctx.fillStyle = "#b4551f";
    ctx.fillText("infovore", 540, 108);
    ctx.font = "700 64px Georgia, 'Songti SC', serif"; ctx.fillStyle = "#2b2620";
    ctx.fillText(t("migration.cardTitle"), 540, 196);
    ctx.font = "30px Georgia, 'Songti SC', serif"; ctx.fillStyle = "#7a6f5f";
    ctx.fillText(fmt(t("migration.cardDays"), { days: m.days }), 540, 246);

    loadArt(m.from, function (imgA) {
      loadArt(m.to, function (imgB) {
        function art(img, key, x, y, side) {
          if (img) {
            var s0 = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - s0) / 2, (img.height - s0) / 2, s0, s0, x, y, side, side);
          } else {
            ctx.fillStyle = "#e9dcc3"; ctx.beginPath(); ctx.arc(x + side / 2, y + side / 2, side * 0.4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#b4551f"; ctx.font = "700 " + Math.round(side * 0.36) + "px Georgia, serif";
            ctx.fillText(ANIMALS[key].name.en.charAt(0), x + side / 2, y + side * 0.62);
          }
          ctx.font = "700 46px Georgia, 'Songti SC', serif"; ctx.fillStyle = "#2b2620";
          ctx.fillText(ANIMALS[key].name[loc], x + side / 2, y + side + 62);
        }
        if (m.changed) {
          art(imgA, m.from, 110, 300, 360);
          art(imgB, m.to, 610, 300, 360);
          ctx.font = "700 80px Georgia, serif"; ctx.fillStyle = "#b4551f";
          ctx.fillText("→", 540, 500);
        } else {
          art(imgB, m.to, 340, 300, 400);
        }
        /* five dimensions, before (faint) and after (solid) */
        var y0 = 806;
        ctx.textAlign = "left";
        m.dims.forEach(function (x, i) {
          var y = y0 + i * 72;
          ctx.font = "32px -apple-system, 'PingFang SC', sans-serif"; ctx.fillStyle = "#2b2620";
          ctx.fillText(t("dims." + x.dim), 110, y + 12);
          ctx.fillStyle = "#e2d7c3"; ctx.fillRect(300, y - 10, 540, 26);
          ctx.fillStyle = "#d9b89a"; ctx.fillRect(300, y - 10, 5.4 * x.before, 12);
          ctx.fillStyle = "#b4551f"; ctx.fillRect(300, y + 4, 5.4 * x.after, 12);
          ctx.font = "600 30px -apple-system, 'PingFang SC', sans-serif"; ctx.fillStyle = "#2b2620";
          var sign = x.delta > 0 ? "+" + x.delta : x.delta < 0 ? "−" + Math.abs(x.delta) : "±0";
          ctx.fillText(x.after + " (" + sign + ")", 860, y + 12);
        });
        ctx.textAlign = "center";
        ctx.font = "28px -apple-system, 'PingFang SC', sans-serif"; ctx.fillStyle = "#7a6f5f";
        ctx.fillText(t(m.rules ? (m.rules.aligned ? "migration.cardLegendAligned" : "migration.cardLegendMixed") : "migration.cardLegend"), 540, 1150);
        // The report may use the earlier rules; the invitation always uses the current result.
        var inviteUrl = siteUrl(cur.animal);
        drawInvite(ctx, cur.animal);
        var captionKey = m.rules ? (m.rules.aligned ? "share.migCaptionAligned" : "share.migCaptionMixed") :
          (m.changed ? "share.migCaptionChanged" : "share.migCaptionSame");
        var caption = fmt(t(captionKey), {
          from: ANIMALS[m.from].name[loc], to: ANIMALS[m.to].name[loc], current: ANIMALS[cur.animal].name[loc], url: inviteUrl
        });
        openSheet(canvas, "infovore-migration-" + m.from + "-" + m.to + ".png", caption, inviteUrl);
      });
    });
  }

  /* ---------- language toggle ---------- */
  function setLocale(loc) {
    state.locale = loc;
    try { localStorage.setItem("infovore.locale", loc); } catch (e) {}
    if (state.view === "intro") renderIntro();
    else if (state.view === "quiz") renderQuestion();
    else if (state.view === "teaser") renderTeaser();
    else if (state.view === "result" && syncLatestResult()) { renderResult(); show("result"); }
  }
  document.getElementById("lang-zh").addEventListener("click", function () { setLocale("zh"); });
  document.getElementById("lang-en").addEventListener("click", function () { setLocale("en"); });

  window.addEventListener("storage", function (event) {
    if (event.key === null) resetAfterClear();
    else if (event.key === "infovore.generation") ensureGeneration();
    else {
      var prefix = generation ? "infovore.records." + generation + "." : "infovore.";
      if (event.key === prefix + "result" || event.key === prefix + "history") {
        if (syncLatestResult() && state.view === "result" && event.key === prefix + "history") rerenderKeepingScroll();
      }
    }
  });
  function refreshOnReturn() {
    if (syncLatestResult() && state.view === "result" && lastWeek !== S.weeklyStart(state.result.ts, Date.now())) rerenderKeepingScroll();
  }
  window.addEventListener("focus", refreshOnReturn);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refreshOnReturn(); });

  /* map art loads in the background; redraw the result once it's in */
  window.INFOVORE_MAP.preload(function () { if (state.view === "result") rerenderKeepingScroll(); });
  renderIntro();
})();
