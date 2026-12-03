/* infovore — scoring.js
 * The single implementation of scoring, assignment and result assembly.
 * Used by app.js in the browser and by test.mjs in Node, so the tests
 * exercise the exact code that ships (no replicated copy to drift).
 * Thresholds follow SPEC §2–§3; they are design placeholders until the
 * calibration phase (ROADMAP phase 5) — do not change them silently.
 */
(function (root, factory) {
  var data = (typeof module !== "undefined" && module.exports) ? require("./data.js") : root.INFOVORE;
  var api = factory(data);
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  root.INFOVORE_SCORING = api;
})(typeof self !== "undefined" ? self : this, function (data) {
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
  function actionListFor(scores) {
    var order = sortedDims(scores, true); // lowest first
    var lowest = order[0], second = order[1];
    var items = [];
    if (scores[lowest] >= 65) {
      var strongest = sortedDims(scores, false)[0];
      [lowest, second, strongest].forEach(function (d) {
        items.push({ dim: d, kind: "keep", idx: 0, text: ANALYSIS[d].keep });
      });
      return { keep: true, items: items };
    }
    items.push({ dim: lowest, kind: "act", idx: 0, text: ANALYSIS[lowest].actions[0] });
    items.push({ dim: lowest, kind: "act", idx: 1, text: ANALYSIS[lowest].actions[1] });
    items.push({ dim: second, kind: "act", idx: 0, text: ANALYSIS[second].actions[0] });
    return { keep: false, items: items };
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

  return {
    MAX: MAX, computeResult: computeResult, assignAnimal: assignAnimal,
    bandOf: bandOf, mapState: mapState, mapLevel: mapLevel, ACTED_BONUS: ACTED_BONUS,
    isLowProfile: isLowProfile, sortedDims: sortedDims, actionListFor: actionListFor,
    sentences: sentences, firstSentence: firstSentence
  };
});
