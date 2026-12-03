/* infovore — test.mjs
 * Node checks for data.js + scoring.js (the scoring module app.js ships; SPEC §2–§3).
 * Run: node test.mjs
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { UI, QUESTIONS, ANIMALS, ANALYSIS, DIMENSIONS } = require("./data.js");

let failures = 0;
function assert(cond, msg) {
  if (cond) { console.log("  ok  " + msg); }
  else { failures++; console.log("FAIL  " + msg); }
}

/* ---------- scoring: the same module app.js ships (scoring.js) ---------- */
const S = require("./scoring.js");
const { computeResult } = S;

/* ---------- structure checks ---------- */
console.log("structure:");
assert(QUESTIONS.length === 32, "exactly 32 questions");
assert(QUESTIONS.every(q => q.options.length === 4), "every question has 4 options");
assert(QUESTIONS.every(q => q.prompt.zh && q.prompt.en), "every prompt has zh + en");
assert(QUESTIONS.every(q => q.options.every(o => o.text.zh && o.text.en)), "every option has zh + en text");
assert(QUESTIONS.every(q => q.options.every(o =>
  ["breadth", "depth", "novelty", "dissent", "reach", "near"].every(k => Number.isInteger(o.score[k]) && o.score[k] >= 0)
)), "every option score has all 6 integer fields");

function flatten(obj, prefix = "", out = []) {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? prefix + "." + k : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, p, out); else out.push(p);
  }
  return out.sort();
}
const zhKeys = flatten(UI.zh), enKeys = flatten(UI.en);
assert(JSON.stringify(zhKeys) === JSON.stringify(enKeys), `UI key parity zh/en (${zhKeys.length} keys)`);

const animalKeys = Object.keys(ANIMALS).sort();
assert(JSON.stringify(animalKeys) === JSON.stringify(
  ["ant", "fox", "frog_scholar", "hummingbird", "migrant", "otter", "owl", "whale"]),
  "exactly the 8 expected animals");
let animalParity = true;
for (const a of Object.values(ANIMALS)) {
  for (const f of ["name", "tagline", "verdict", "strengths", "blindspot", "map_shape", "first_step"]) {
    if (!a[f] || !a[f].zh || !a[f].en) animalParity = false;
  }
  if (!Number.isInteger(a.rarity)) animalParity = false;
}
assert(animalParity, "every animal field present in zh + en, rarity integer");
assert(Object.values(ANIMALS).reduce((s, a) => s + a.rarity, 0) === 100, "rarities sum to 100");

/* ---------- Monte Carlo ---------- */
console.log("monte carlo:");
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261123);
const seen = {};
let allValid = true;
/* Real respondents answer consistently, not uniformly at random — a uniform
 * draw averages every dimension to ~50 and can only ever produce the fallback
 * types. So each run first draws a random latent tendency (a weight per
 * dimension), then answers each question by the option that best fits that
 * tendency, plus noise. Still 2000 fully random answer sets, but drawn from
 * the same kind of correlated distribution real users produce. */
for (let run = 0; run < 2000; run++) {
  const w = Object.fromEntries(DIMENSIONS.map(d => [d, rand() * rand() * 2]));
  const answers = QUESTIONS.map(q => {
    let best = null, bestVal = -Infinity;
    for (const o of q.options) {
      let v = rand() * 0.9;
      for (const d of DIMENSIONS) v += w[d] * (o.score[d] || 0);
      if (v > bestVal) { bestVal = v; best = o.id; }
    }
    return best;
  });
  const r = computeResult(answers);
  if (!ANIMALS[r.animal]) allValid = false;
  for (const d of DIMENSIONS) if (r.scores[d] < 0 || r.scores[d] > 100) allValid = false;
  seen[r.animal] = (seen[r.animal] || 0) + 1;
}
assert(allValid, "2000 random answer sets: all yield a valid animal, scores within 0–100");
assert(Object.keys(seen).length >= 4, `at least 4 distinct animals (got ${Object.keys(seen).length})`);
console.log("  distribution:", JSON.stringify(seen));

/* ---------- hand-built frog_scholar set ----------
 * Deep-digging, narrow, novelty-averse answers (SPEC §3 rule 1):
 * depth raw should be near max, breadth and novelty near zero. */
console.log("hand-built sets:");
const frogAnswers = [
  "c", "b", "b", "c", "a", "c", "a", "c",   // Q1–Q8
  "a", "c", "a", "a", "d", "d", "d", "d",   // Q9–Q16
  "b", "d", "b", "a", "b", "d", "a", "b",   // Q17–Q24
  "a", "d", "a", "c", "d", "c", "d", "b"    // Q25–Q32
];
const frog = computeResult(frogAnswers);
console.log("  frog set scores:", JSON.stringify(frog.scores), "near:", frog.near);
assert(frog.animal === "frog_scholar", `hand-built deep/narrow set yields frog_scholar (got ${frog.animal})`);


console.log("analysis module:");
assert(!!ANALYSIS, "ANALYSIS present");
for (const d of DIMENSIONS) {
  const a = ANALYSIS[d] || {};
  for (const band of ["high", "mid", "low"]) {
    assert(a[band] && a[band].zh && a[band].en, `analysis ${d}.${band} bilingual`);
  }
  assert(Array.isArray(a.actions) && a.actions.length === 2 && a.actions.every(x => x.zh && x.en), `analysis ${d} has 2 bilingual actions`);
  assert(a.keep && a.keep.zh && a.keep.en, `analysis ${d}.keep bilingual`);
}
assert(ANALYSIS.templates.strongest.zh.includes("{dim}") && ANALYSIS.templates.strongest.en.includes("{score}"), "strongest template placeholders");
assert(ANALYSIS.templates.weakest.zh.includes("{score}") && ANALYSIS.templates.weakest.en.includes("{dim}"), "weakest template placeholders");
/* action-list assembly (scoring.js) */
const dimsOf = list => list.items.map(it => it.dim);
const lopsided = S.actionListFor({ breadth: 10, depth: 90, novelty: 50, dissent: 50, reach: 30 });
assert(!lopsided.keep && dimsOf(lopsided).join() === "breadth,breadth,reach", "action list: lowest x2 + second-lowest x1");
assert(lopsided.items.every(it => it.text.zh && it.text.en), "action list items carry bilingual text");
const allHigh = S.actionListFor({ breadth: 90, depth: 80, novelty: 70, dissent: 85, reach: 95 });
assert(allHigh.keep && allHigh.items.length === 3, "action list: all-high becomes keep list of 3");

console.log("map & profile:");
assert(S.mapState(S.mapLevel(60, false)) === "half" && S.mapState(S.mapLevel(60, true)) === "lit",
  "acting on a region raises its map state (60 half -> 70 lit)");
assert(S.mapState(S.mapLevel(40, true)) === "half", "acted fog region at 40 becomes half-lit");
assert(S.mapLevel(95, true) === 100, "map level capped at 100");
const lowProfile = { breadth: 30, depth: 22, novelty: 38, dissent: 47, reach: 55 };
assert(S.assignAnimal(lowProfile) === "otter" && S.isLowProfile(lowProfile), "all-low profile: otter, flagged low-profile");
assert(!S.isLowProfile({ breadth: 55, depth: 55, novelty: 55, dissent: 55, reach: 55 }), "balanced mid profile is not low-profile");
assert(!S.isLowProfile({ breadth: 20, depth: 20, novelty: 20, dissent: 20, reach: 70 }), "a lit region is never low-profile");

console.log("sentences:");
assert(S.firstSentence("Read e.g. one paper. Then stop.", "en") === "Read e.g. one paper.", "en: abbreviation e.g. does not end a sentence");
assert(S.firstSentence("Mr. Smith reads widely. He is curious.", "en") === "Mr. Smith reads widely.", "en: Mr. does not end a sentence");
assert(S.firstSentence("A main axis. People who like everything struggle.", "en") === "A main axis. People who like everything struggle.",
  "en: very short lead sentence is joined with the next");
assert(S.firstSentence("主轴。什么都喜欢的人，最难回答「你最在乎什么」。后面。", "zh") === "主轴。什么都喜欢的人，最难回答「你最在乎什么」。",
  "zh: very short lead sentence is joined with the next");
assert(S.firstSentence("没有句号的一句", "zh") === "没有句号的一句", "no terminator: whole text");
let sentOk = true;
for (const a of Object.values(ANIMALS)) for (const f of ["verdict", "blindspot"]) for (const loc of ["zh", "en"]) {
  const fs = S.firstSentence(a[f][loc], loc);
  if (!fs || !a[f][loc].startsWith(fs) && !a[f][loc].replace(/\s+/g, " ").startsWith(fs)) sentOk = false;
}
assert(sentOk, "firstSentence of every verdict/blindspot is a prefix of the source text");

console.log("copy:");
assert(/示意|占位/.test(UI.zh.result.rarity) && /illustrative|placeholder/i.test(UI.en.result.rarity),
  "rarity copy is marked illustrative until calibration (zh + en)");
assert(!/只占/.test(UI.zh.share.caption) && !/only \{pct\}/i.test(UI.en.share.caption), "share caption no longer states rarity as fact");

console.log(failures === 0 ? "\nALL TESTS PASSED" : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
