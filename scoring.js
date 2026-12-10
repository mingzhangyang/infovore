/* infovore — scoring.js
 * The single implementation of scoring, assignment and result assembly.
 * Used by app.js in the browser and by test.mjs in Node, so the tests
 * exercise the exact code that ships (no replicated copy to drift).
 * Thresholds follow SPEC §2–§3; they are design placeholders until the
 * calibration phase (ROADMAP phase 5) — do not change them silently.
 */
(function (root, factory) {
  var node = typeof module !== "undefined" && module.exports;
  var data = node ? require("./data.js") : root.INFOVORE;
  var lib = node ? require("./library.js") : root.INFOVORE_LIBRARY;
  var api = factory(data, lib);
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  root.INFOVORE_SCORING = api;
})(typeof self !== "undefined" ? self : this, function (data, LIB) {
  "use strict";
  var QUESTIONS = data.QUESTIONS;
  var ANALYSIS = data.ANALYSIS;
  var DIMS = data.DIMENSIONS;

  function attainableMax() {
    var max = {};
    DIMS.forEach(function (d) { max[d] = 0; });
    QUESTIONS.forEach(function (q) {
      DIMS.forEach(function (d) {
        var m = 0;
        q.options.forEach(function (o) { m = Math.max(m, o.score[d] || 0); });
        max[d] += m;
      });
    });
    return max;
  }
  var MAX = attainableMax();

  function computeResult(answers) {
    var raw = {};
    DIMS.forEach(function (d) { raw[d] = 0; });
    var near = 0;
    answers.forEach(function (optId, i) {
      var q = QUESTIONS[i];
      if (!q) return;
      var opt = null;
      q.options.forEach(function (o) { if (o.id === optId) opt = o; });
      if (!opt) return;
      DIMS.forEach(function (d) { raw[d] += opt.score[d] || 0; });
      near += opt.score.near || 0;
    });
    var norm = {};
    DIMS.forEach(function (d) { norm[d] = MAX[d] ? Math.round((raw[d] / MAX[d]) * 100) : 0; });
    if (near >= 4 && norm.reach > 35) norm.reach = 35; // near cap, per SPEC
    return { raw: raw, scores: norm, near: near, animal: assignAnimal(norm) };
  }

  /* Where each score came from: every question that can score a dimension,
   * what the chosen option earned there, which option(s) earn full marks,
   * which other dimensions the chosen option counted toward, and where it
   * beat every full-marks option (a question that trades one habit against
   * another, so full marks here would have cost points there). Returns null when the
   * saved answers no longer reproduce the saved scores, so the page never
   * explains a number it isn't showing. */
  function scoreBreakdown(answers, scores) {
    if (!answers || answers.length !== QUESTIONS.length) return null;
    var r = computeResult(answers);
    if (scores && DIMS.some(function (d) { return r.scores[d] !== scores[d]; })) return null;
    var out = {};
    DIMS.forEach(function (d) {
      var rows = [];
      QUESTIONS.forEach(function (q, i) {
        var max = 0, chosen = null;
        q.options.forEach(function (o) {
          max = Math.max(max, o.score[d] || 0);
          if (o.id === answers[i]) chosen = o;
        });
        if (!max) return;
        var best = q.options.filter(function (o) { return (o.score[d] || 0) === max; });
        var elsewhere = chosen ? DIMS.filter(function (x) { return x !== d && (chosen.score[x] || 0) > 0; }) : [];
        rows.push({
          index: i, qid: q.id, chosen: chosen ? chosen.id : null,
          got: chosen ? chosen.score[d] || 0 : 0, max: max,
          best: best.map(function (o) { return o.id; }), elsewhere: elsewhere,
          tradeoff: elsewhere.filter(function (x) {
            return best.every(function (o) { return (chosen.score[x] || 0) > (o.score[x] || 0); });
          })
        });
      });
      var lost = rows.filter(function (x) { return x.got < x.max; }).sort(function (a, b) {
        return (b.max - b.got) - (a.max - a.got) || a.index - b.index;
      });
      out[d] = {
        raw: r.raw[d], max: MAX[d], score: r.scores[d], rows: rows, lost: lost,
        full: rows.filter(function (x) { return x.got === x.max; }),
        traded: lost.filter(function (x) { return x.tradeoff.length > 0; }),
        capped: d === "reach" && r.near >= 4 && Math.round((r.raw.reach / MAX.reach) * 100) > 35,
        near: r.near
      };
    });
    return out;
  }

  // Rule order is part of the design (SPEC §3): first match wins, otter is the fallback.
  function assignAnimal(s) {
    if (s.depth >= 75 && s.breadth <= 35 && s.novelty <= 45) return "frog_scholar";
    if (s.reach >= 75 && s.breadth >= 60 && s.depth < 70) return "migrant";
    if (s.breadth >= 70 && s.depth <= 40) return "hummingbird";
    if (s.novelty >= 70 && s.dissent >= 65 && s.breadth >= 55) return "fox";
    if (s.depth >= 70 && s.reach >= 60) return "whale";
    if (s.depth >= 65 && s.novelty >= 60 && s.breadth < 60) return "owl";
    if (s.reach <= 35 && s.dissent <= 50) return "ant";
    return "otter";
  }

  /* Map / band thresholds (same cut points: 65 lit/high, 45 half/mid). */
  var ACTED_BONUS = 10; // each acted-on region brightens by this much on the map
  function bandOf(v) { return v >= 65 ? "high" : v >= 45 ? "mid" : "low"; }
  function mapState(v) { return v >= 65 ? "lit" : v >= 45 ? "half" : "fog"; }
  function mapLevel(v, acted) { return Math.min(100, v + (acted ? ACTED_BONUS : 0)); }

  /* An otter by fallback rather than by balance: nothing lit and the
   * average in the fog band. Copy-level qualifier only — the rules and
   * thresholds stay as in SPEC until calibration. */
  function isLowProfile(scores) {
    var sum = 0, max = 0;
    DIMS.forEach(function (d) { sum += scores[d]; max = Math.max(max, scores[d]); });
    return max < 65 && sum / DIMS.length < 45;
  }

  function sortedDims(scores, asc) {
    return DIMS.slice().sort(function (x, y) {
      var d = asc ? scores[x] - scores[y] : scores[y] - scores[x];
      return d !== 0 ? d : DIMS.indexOf(x) - DIMS.indexOf(y);
    });
  }
  /* Weekly windows start at the assessment; completed library items retire
   * at the next boundary, unfinished items carry over. Keep tasks repeat. */
  function weeklyStart(ts, now) {
    return ts + Math.max(0, Math.floor((now - ts) / (7 * DAY))) * 7 * DAY;
  }
  function keepId(dim, round, cycle) { return "keep:" + dim + ":" + round + ":" + cycle; }
  function normalizeKeepCompletions(done, history) {
    var out = Object.assign({}, done);
    Object.keys(out).forEach(function (id) {
      if (!/^keep:[^:]+$/.test(id)) return;
      var completed = out[id], round = null;
      (history || []).forEach(function (h) {
        if (h.ts <= completed && (!round || h.ts > round.ts)) round = h;
      });
      if (!round) return;
      var scoped = keepId(id.split(":")[1], round.ts, weeklyStart(round.ts, completed));
      if (!out[scoped]) out[scoped] = completed;
      delete out[id];
    });
    return out;
  }
  function eligible(item, done, sinceTs) { return !(done[item.id] && done[item.id] < sinceTs); }

  function actionListFor(scores, done, sinceTs, roundTs) {
    done = done || {}; sinceTs = sinceTs || 0;
    var order = sortedDims(scores, true); // lowest first
    var lowest = order[0], second = order[1];
    var items = [];
    if (scores[lowest] >= 65) {
      var strongest = sortedDims(scores, false).filter(function (d) { return d !== lowest && d !== second; })[0];
      [lowest, second, strongest].forEach(function (d) {
        items.push({ id: keepId(d, roundTs == null ? sinceTs : roundTs, sinceTs), dim: d, kind: "keep", text: { zh: ANALYSIS[d].keep.zh, en: ANALYSIS[d].keep.en } });
      });
      return { keep: true, items: items };
    }
    /* lowest ×2, second-lowest ×1; a dimension whose library is used up
     * passes its slots to the next-weakest one. */
    var want = {}; want[lowest] = 2; want[second] = 1;
    var carry = 0;
    order.forEach(function (d) {
      var n = (want[d] || 0) + carry;
      carry = 0;
      if (!n) return;
      var pool = LIB.ACTIONS[d].filter(function (it) { return eligible(it, done, sinceTs); });
      pool.slice(0, n).forEach(function (it) { items.push(actionItem(it, d)); });
      carry = Math.max(0, n - pool.length);
    });
    return { keep: false, items: items };
  }
  function actionItem(it, d) {
    return { id: it.id, dim: d, kind: "act", step: it.step, form: it.form, minutes: it.minutes,
      text: { zh: it.zh, en: it.en }, done: it.done, bridge: it.bridge || null };
  }

  /* One expedition a week: weakest dimension first, falling through. */
  function expeditionFor(scores, done, sinceTs) {
    done = done || {}; sinceTs = sinceTs || 0;
    var order = sortedDims(scores, true);
    for (var i = 0; i < order.length; i++) {
      var pool = LIB.EXPEDITIONS[order[i]].filter(function (it) { return eligible(it, done, sinceTs); });
      if (pool.length) { var x = pool[0]; return { id: x.id, dim: order[i], item: x }; }
    }
    return null;
  }

  /* Scoped keep completions only belong to their originating round.
   * Legacy unscoped records retain timestamp-based semantics. */
  function belongsToRound(id, roundTs) {
    var p = id.split(":");
    return p[0] !== "keep" || p.length !== 4 || Number(p[2]) === roundTs;
  }

  /* Dimensions brightened during this result: anything finished since sinceTs. */
  function actedDims(ids, done, sinceTs) {
    var out = [];
    ids.forEach(function (id) {
      if (done[id] && done[id] >= sinceTs && belongsToRound(id, sinceTs)) {
        var d = id.split(":")[1];
        if (DIMS.indexOf(d) >= 0 && out.indexOf(d) < 0) out.push(d);
      }
    });
    return out;
  }

  /* v1 stored check-offs as { "<ts>:<dim>:<act|keep>:<idx>": 1 }. */
  function migrateLegacyActions(legacy, done) {
    done = done || {};
    Object.keys(legacy || {}).forEach(function (k) {
      var p = k.split(":");
      if (p.length !== 4 || DIMS.indexOf(p[1]) < 0) return;
      var ts = Number(p[0]) || 0, id = null;
      if (p[2] === "keep") id = keepId(p[1], ts, ts);
      else LIB.ACTIONS[p[1]].forEach(function (it) { if (it.legacy === Number(p[3])) id = it.id; });
      if (id && !done[id]) done[id] = ts + 1; // finished at some point after that result
    });
    return done;
  }

  /* ---------- re-assessment & migration (METHODOLOGY §3 step 4) ---------- */
  var DAY = 86400000;
  var PERIODS = [30, 60, 90];
  function normPeriod(p) { p = Number(p); return PERIODS.indexOf(p) >= 0 ? p : 30; }
  function daysBetween(a, b) { return Math.floor(Math.abs(b - a) / DAY); }
  function retestStatus(lastTs, period, now) {
    var days = daysBetween(lastTs, now);
    return { days: days, period: normPeriod(period), due: days >= normPeriod(period) };
  }

  /* Seed history from a v1 saved result; append a new entry; cap length. */
  var HISTORY_MAX = 50;
  function historyWith(history, entry) {
    var h = (history || []).filter(function (e) { return e && e.scores && e.animal && e.ts; });
    if (!h.some(function (e) { return e.ts === entry.ts; })) h.push({ animal: entry.animal, scores: entry.scores, ts: entry.ts });
    h.sort(function (a, b) { return a.ts - b.ts; });
    return h.slice(-HISTORY_MAX);
  }

  function migrationReport(prev, cur, done, period) {
    done = done || {};
    var p = normPeriod(period);
    var days = daysBetween(prev.ts, cur.ts);
    var dims = DIMS.map(function (d) {
      var b = prev.scores[d], a = cur.scores[d];
      return { dim: d, before: b, after: a, delta: a - b, stateBefore: mapState(b), stateAfter: mapState(a) };
    });
    var rank = { fog: 0, half: 1, lit: 2 };
    var lit = dims.filter(function (x) { return rank[x.stateAfter] > rank[x.stateBefore]; }).map(function (x) { return x.dim; });
    /* held: already half-lit or better last time, and still at least that bright */
    var kept = dims.filter(function (x) { return x.stateBefore !== "fog" && rank[x.stateAfter] >= rank[x.stateBefore]; })
      .map(function (x) { return x.dim; });
    var actions = [], expeditions = [];
    Object.keys(done).forEach(function (id) {
      var t = done[id];
      if (t >= prev.ts && t < cur.ts && belongsToRound(id, prev.ts)) {
        if (id.indexOf("x:") === 0) expeditions.push(id); else actions.push(id);
      }
    });
    return {
      changed: prev.animal !== cur.animal, from: prev.animal, to: cur.animal,
      days: days, period: p, short: days < p,
      dims: dims, lit: lit, kept: kept, actions: actions, expeditions: expeditions
    };
  }

  function findItem(id) {
    var p = id.split(":");
    if (p[0] === "keep" && DIMS.indexOf(p[1]) >= 0) return ANALYSIS[p[1]].keep;
    var src = p[0] === "x" ? LIB.EXPEDITIONS : p[0] === "a" ? LIB.ACTIONS : null;
    if (!src || !src[p[1]]) return null;
    var hit = null;
    src[p[1]].forEach(function (it) { if (it.id === id) hit = it; });
    return hit;
  }

  /* First sentence for captions and the share card. English splitting skips
   * common abbreviations and initials, and a very short lead sentence
   * (e.g. "A main axis.") is joined with the next so it reads as a thought. */
  var ABBR = /(?:\b(?:e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|St|No)|\b[A-Z])\.$/;
  function sentences(text, loc) {
    var out = [], cur = "";
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      cur += c;
      if (loc === "zh") {
        if (/[。！？]/.test(c)) {
          while (i + 1 < text.length && /[」”’）]/.test(text[i + 1])) cur += text[++i];
          out.push(cur); cur = "";
        }
      } else if (/[.!?]/.test(c)) {
        while (i + 1 < text.length && /["'”’)]/.test(text[i + 1])) cur += text[++i];
        var next = text.slice(i + 1);
        if ((next === "" || /^\s+["'“‘(]?[A-Z0-9]/.test(next)) && !(c === "." && ABBR.test(cur))) {
          out.push(cur.trim()); cur = "";
        }
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function firstSentence(text, loc) {
    var s = sentences(text, loc);
    if (!s.length) return text;
    var minLen = loc === "zh" ? 6 : 20;
    if (s[0].length < minLen && s.length > 1) return s[0] + (loc === "zh" ? "" : " ") + s[1];
    return s[0];
  }

  /* Namespacing makes stale writes invisible even if clearing interleaves
   * with a write. The post-check removes such writes. The marker contains
   * no personal data; unscoped legacy keys are the initial generation. */
  function localRecords(storage) {
    var prefix = "infovore.", keys = ["result", "history", "done", "notes", "period", "actions"];
    function raw(k) { try { return storage ? storage.getItem(prefix + k) : null; } catch (e) { return null; } }
    function generation() { return raw("generation") || ""; }
    function key(g, k) { return g ? "records." + g + "." + k : k; }
    function read(g, k, fallback) {
      try { var v = raw(key(g, k)); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    }
    function remove(g, k) { try { if (storage) storage.removeItem(prefix + key(g, k)); } catch (e) {} }
    function write(g, k, value) {
      if (g !== generation()) return false;
      try { if (storage) storage.setItem(prefix + key(g, k), JSON.stringify(value)); } catch (e) {}
      if (g !== generation()) { remove(g, k); return false; }
      return true;
    }
    function clear() {
      if (!storage) return "";
      var old = generation(), next = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
      try { storage.setItem(prefix + "generation", next); } catch (e) { return null; }
      keys.forEach(function (k) { remove(old, k); });
      return generation();
    }
    return { generation: generation, read: read, write: write, remove: remove, clear: clear };
  }

  function resultCopy(r) {
    var animal = data.ANIMALS[r.animal];
    if (r.animal !== "otter" || !isLowProfile(r.scores)) return animal;
    return Object.assign({}, animal, data.LOW_OTTER);
  }

  return {
    weeklyStart: weeklyStart, normalizeKeepCompletions: normalizeKeepCompletions,
    localRecords: localRecords, resultCopy: resultCopy,
    MAX: MAX, computeResult: computeResult, assignAnimal: assignAnimal, scoreBreakdown: scoreBreakdown,
    bandOf: bandOf, mapState: mapState, mapLevel: mapLevel, ACTED_BONUS: ACTED_BONUS,
    isLowProfile: isLowProfile, sortedDims: sortedDims, actionListFor: actionListFor,
    expeditionFor: expeditionFor, actedDims: actedDims, migrateLegacyActions: migrateLegacyActions,
    PERIODS: PERIODS, normPeriod: normPeriod, retestStatus: retestStatus, DAY: DAY,
    historyWith: historyWith, migrationReport: migrationReport, findItem: findItem, LIB: LIB,
    sentences: sentences, firstSentence: firstSentence
  };
});
