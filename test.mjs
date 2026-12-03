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
  assert(a.keep && a.keep.zh && a.keep.en, `analysis ${d}.keep bilingual`);
}
assert(ANALYSIS.templates.strongest.zh.includes("{dim}") && ANALYSIS.templates.strongest.en.includes("{score}"), "strongest template placeholders");
assert(ANALYSIS.templates.weakest.zh.includes("{score}") && ANALYSIS.templates.weakest.en.includes("{dim}"), "weakest template placeholders");
/* ---------- intervention library (METHODOLOGY §4 entry criteria) ---------- */
console.log("library:");
const LIB = require("./library.js");
const allIds = [];
for (const d of DIMENSIONS) {
  const acts = LIB.ACTIONS[d], exps = LIB.EXPEDITIONS[d];
  assert(acts.length === 6, `${d}: 6 actions`);
  assert(exps.length === 3, `${d}: 3 expeditions`);
  assert(acts.every(x => x.zh && x.en && x.done && x.done.zh && x.done.en), `${d}: actions bilingual with a completion standard`);
  assert(acts.every(x => x.minutes > 0 && x.minutes <= 20), `${d}: actions take ≤ 20 minutes`);
  assert([...acts, ...exps].every(x => x.step === 1 || x.step === 2), `${d}: every item is 1–2 steps away`);
  assert([...acts, ...exps].every(x => x.step === 1 || (x.bridge && x.bridge.zh && x.bridge.en)), `${d}: every 2-step item names its bridge`);
  assert([...acts, ...exps].every(x => LIB.FORMS.includes(x.form)), `${d}: every item has a known form`);
  assert(exps.every(x => x.minutes <= 10 && (x.form === "read" || x.form === "watch")), `${d}: expeditions are read/watch, ≤ 10 minutes`);
  assert(exps.every(x => ["title", "how", "why", "bridge", "done"].every(k => x[k] && x[k].zh && x[k].en)), `${d}: expeditions carry title/how/why/bridge/done in zh + en`);
  assert(exps.every(x => !/https?:\/\//.test(JSON.stringify(x))), `${d}: expeditions hold no external links (search recipes only)`);
  assert(acts.filter(x => x.legacy === 0).length === 1 && acts.filter(x => x.legacy === 1).length === 1, `${d}: v1 actions 0 and 1 mapped`);
  for (const x of [...acts, ...exps]) allIds.push(x.id);
}
assert(new Set(allIds).size === allIds.length && allIds.length === 45, "45 items, ids unique");
assert(allIds.every(id => S.findItem(id) && S.findItem(id).id === id), "findItem resolves every id");

/* ---------- action list & expedition picking (scoring.js) ---------- */
console.log("picking:");
const dimsOf = list => list.items.map(it => it.dim);
const lop = { breadth: 10, depth: 90, novelty: 50, dissent: 50, reach: 30 };
const lopsided = S.actionListFor(lop, {}, 1000);
assert(!lopsided.keep && dimsOf(lopsided).join() === "breadth,breadth,reach", "action list: lowest x2 + second-lowest x1");
assert(lopsided.items.every(it => it.text.zh && it.text.en && it.done && it.step), "action list items carry text, completion standard and distance");
const before = { "a:breadth:1": 500, "a:breadth:2": 600 };
const fresh = S.actionListFor(lop, before, 1000).items.map(i => i.id);
assert(!fresh.includes("a:breadth:1") && !fresh.includes("a:breadth:2") && fresh.filter(id => id.startsWith("a:breadth")).length === 2,
  "items finished before this result are not drawn again; weakest dimension still gets 2");
const during = { "a:breadth:1": 1500 };
assert(S.actionListFor(lop, during, 1000).items[0].id === "a:breadth:1", "items finished during this result stay in the list (ticked)");
const usedUp = Object.fromEntries(LIB.ACTIONS.breadth.map(x => [x.id, 1]));
const fall = S.actionListFor(lop, usedUp, 1000);
assert(fall.items.length === 3 && dimsOf(fall).join() === "reach,reach,reach", "exhausted dimension passes its slots to the next-weakest");
const allHigh = S.actionListFor({ breadth: 90, depth: 80, novelty: 70, dissent: 85, reach: 95 }, {}, 0);
assert(allHigh.keep && allHigh.items.length === 3, "action list: all-high becomes keep list of 3");
assert(S.expeditionFor(lop, {}, 1000).id === "x:breadth:1", "expedition: weakest dimension first");
assert(S.expeditionFor(lop, { "x:breadth:1": 10 }, 1000).id === "x:breadth:2", "expedition: one done earlier is skipped");
const expAll = Object.fromEntries(allIds.filter(id => id.startsWith("x:")).map(id => [id, 1]));
assert(S.expeditionFor(lop, expAll, 1000) === null, "expedition: none left returns null");
assert(S.actedDims(["a:breadth:1", "x:reach:2", "a:depth:1"], { "a:breadth:1": 1500, "x:reach:2": 2000, "a:depth:1": 10 }, 1000).join() === "breadth,reach",
  "acted dimensions: only items finished since this result");
const legacy = S.migrateLegacyActions({ "1000:breadth:act:0": 1, "1000:depth:act:1": 1, "1000:reach:keep:0": 1, "junk": 1 });
assert(legacy["a:breadth:1"] === 1001 && legacy["a:depth:2"] === 1001 && legacy["keep:reach"] === 1001 && Object.keys(legacy).length === 3,
  "v1 check-offs migrate to stable ids and still count for that result");

/* ---------- re-assessment & migration report ---------- */
console.log("re-assessment:");
const D = S.DAY;
assert(!S.retestStatus(0, 30, 29 * D).due && S.retestStatus(0, 30, 30 * D).due, "retest due at the 30-day mark");
assert(!S.retestStatus(0, 60, 45 * D).due && S.retestStatus(0, 90, 91 * D).due, "retest honours 60/90-day periods");
assert(S.retestStatus(0, 7, 31 * D).period === 30, "unknown period falls back to 30");
let hist = S.historyWith([], { animal: "ant", scores: lop, ts: 100 });
hist = S.historyWith(hist, { animal: "ant", scores: lop, ts: 100 });
hist = S.historyWith(hist, { animal: "otter", scores: lop, ts: 50 });
assert(hist.length === 2 && hist[0].ts === 50, "history: deduplicated by ts, sorted oldest first");
/* simulated history 1: the animal changed */
const t0 = Date.UTC(2026, 0, 1), t1 = t0 + 35 * D;
const changedPrev = { animal: "ant", ts: t0, scores: { breadth: 30, depth: 50, novelty: 40, dissent: 45, reach: 20 } };
const changedCur = { animal: "otter", ts: t1, scores: { breadth: 48, depth: 52, novelty: 47, dissent: 50, reach: 46 } };
const changedDone = { "a:reach:2": t0 + D, "x:reach:1": t0 + 2 * D, "a:breadth:1": t0 - D, "a:depth:1": t1 + D };
const m1 = S.migrationReport(changedPrev, changedCur, changedDone, 30);
assert(m1.changed && m1.from === "ant" && m1.to === "otter", "changed history: from ant to otter");
assert(m1.days === 35 && !m1.short, "changed history: 35-day interval, not short");
assert(m1.lit.join() === "breadth,novelty,reach" && m1.dims.find(x => x.dim === "reach").delta === 26, "changed history: newly lit regions and deltas");
assert(m1.kept.join() === "depth,dissent", "changed history: held = regions that were already half-lit, not the newly lit ones");
assert(m1.actions.join() === "a:reach:2" && m1.expeditions.join() === "x:reach:1", "changed history: only activity inside the interval counts");
/* simulated history 2: same animal, nothing changed */
const sameCur = { animal: "ant", ts: t0 + 12 * D, scores: changedPrev.scores };
const m2 = S.migrationReport(changedPrev, sameCur, {}, 30);
assert(!m2.changed && m2.lit.length === 0 && m2.actions.length === 0, "unchanged history: no change, no activity");
assert(m2.days === 12 && m2.short, "unchanged history: 12-day interval flagged as shorter than the period");
assert(m2.kept.join() === "depth,dissent", "unchanged history: kept = regions that held half-lit or better");

const { report } = await import("./tools/library-report.mjs");
const fs = require("node:fs");
assert(fs.readFileSync(new URL("./INTERVENTIONS.md", import.meta.url), "utf8") === report(), "INTERVENTIONS.md is current (node tools/library-report.mjs > INTERVENTIONS.md)");
assert(/机检通过 \/ mechanical pass: \*\*45 \/ 45\*\*/.test(report()), "all 45 items pass the mechanical entry criteria");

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
