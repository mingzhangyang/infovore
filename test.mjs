/* infovore — test.mjs
 * Node checks for data.js + scoring.js (the scoring module app.js ships; SPEC §2–§3).
 * Run: node test.mjs
 */
import { createRequire } from "node:module";
import "./test-share.mjs";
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
/* The test never asks anyone's gender: copy speaks to "you", or says "they" / 对方 for others. */
const gendered = [];
for (const [k, a] of Object.entries(ANIMALS)) for (const [f, v] of Object.entries(a)) {
  if (!v || typeof v !== "object") continue;
  if (/\b(he|him|his|she|her|hers)\b/i.test(v.en || "")) gendered.push(k + "." + f + ".en");
  if (/[他她](?!们|人)/.test((v.zh || "").replace(/其他/g, ""))) gendered.push(k + "." + f + ".zh");
}
assert(gendered.length === 0, "animal copy has no gendered pronouns" + (gendered.length ? ": " + gendered.join(", ") : ""));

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
{
  const T = ANALYSIS.templates, LOWS = require("./data.js").LOW_OTTER.strongest, tpls = [T.even, LOWS.one, LOWS.many];
  for (const which of ["strongest", "weakest"]) for (const st of ["lit", "half", "fog"]) tpls.push(T[which][st].one, T[which][st].many);
  assert(tpls.every(x => ["zh", "en"].every(l => x[l].includes("{score}") && (x === T.even || x[l].includes("{dims}")))),
    "strongest / weakest / even templates: every state, one and many, both languages, with placeholders");
}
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
{
  const bad = [];
  const walk = (v, path) => {
    if (typeof v === "string") {
      if (path.endsWith(".en") && /\b(he|him|his|she|her|hers)\b/i.test(v)) bad.push(path);
      if (path.endsWith(".zh") && /[他她](?!们|人)/.test(v.replace(/其他/g, ""))) bad.push(path);
    } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path + "." + k);
  };
  for (const d of Object.keys(LIB.ACTIONS)) { walk(LIB.ACTIONS[d], d + ".actions"); walk(LIB.EXPEDITIONS[d], d + ".expeditions"); }
  assert(bad.length === 0, "library copy has no gendered pronouns" + (bad.length ? ": " + bad.join(", ") : ""));
}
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
assert(legacy["a:breadth:1"] === 1001 && legacy["a:depth:2"] === 1001 && legacy["keep:reach:1000:1000"] === 1001 && Object.keys(legacy).length === 3,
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

console.log("weekly / keep / privacy regressions:");
const w0 = t0, w1 = w0 + 7 * D;
const weekDone = { "a:breadth:1": w0 + D, "x:breadth:1": w0 + D };
assert(S.weeklyStart(w0, w1 - 1) === w0 && S.weeklyStart(w0, w1) === w1 && S.weeklyStart(w0, w0 + 21 * D) === w0 + 21 * D, "weekly boundaries anchored to assessment");
assert(S.actionListFor(lop, weekDone, w0).items[0].id === "a:breadth:1" && S.expeditionFor(lop, weekDone, w0).id === "x:breadth:1", "completed assignments stay visible within the week");
assert(!S.actionListFor(lop, weekDone, w1).items.some(it => it.id === "a:breadth:1") && S.expeditionFor(lop, weekDone, w1).id === "x:breadth:2", "completed assignments retire in the next week without retest");
const high = computeResult("aaaaacaaaacbbadbaaaaacaaaaacaaab".split("")).scores;
assert(DIMENSIONS.every(d => high[d] >= 65), "reachable all-high assessment fixture");
const keep0 = S.actionListFor(high, {}, w0).items[0].id;
const keep1 = S.actionListFor(high, {}, w1).items[0].id;
const keepNextWeek = S.actionListFor(high, {}, w1, w0).items[0].id;
assert(keepNextWeek !== keep1 && keepNextWeek !== keep0, "keep IDs distinguish both assessment and week, including a retest at a week boundary");
const keeps = { [keep0]: w0 + D };
assert(keep0 !== keep1 && !keeps[keep1] && S.actedDims(Object.keys(keeps), keeps, w1).length === 0, "new keep assignment starts unchecked");
keeps[keep1] = w1 + D; delete keeps[keep1];
assert(keeps[keep0] === w0 + D && S.migrationReport({ animal: "otter", scores: high, ts: w0 }, { animal: "otter", scores: high, ts: w1 }, keeps, 30).actions.includes(keep0), "second-round toggle preserves earlier activity");
assert(S.findItem(keep0).zh && S.findItem(keep0).en, "keep history resolves bilingual label");
const misdatedKeep = { [keep0]: w1 + D };
assert(S.actedDims([keep0], misdatedKeep, w1).length === 0 &&
  !S.migrationReport({ animal: "otter", scores: high, ts: w1 }, { animal: "otter", scores: high, ts: w1 + 2 * D }, misdatedKeep, 30).actions.includes(keep0),
  "scoped keep from an earlier round cannot count in a later round even with a later timestamp");
assert(S.normalizeKeepCompletions({ "keep:breadth": w0 + D }, [{ts: w0}])[keep0] === w0 + D, "old keep record migrates to its assignment");
const memory = new Map();
const storage = { getItem: k => memory.get(k) ?? null, setItem: (k,v) => memory.set(k,v), removeItem: k => memory.delete(k) };
const tabA = S.localRecords(storage), tabB = S.localRecords(storage);
const genA = tabA.generation();
tabA.write(genA, "done", weekDone); tabA.write(genA, "history", [changedPrev]); tabA.write(genA, "result", changedPrev);
const genB = tabB.clear();
assert(genB !== genA && !tabA.write(genA, "done", weekDone) && !tabA.write(genA, "history", [changedPrev]) && !tabA.write(genA, "result", changedPrev), "stale tab cannot restore deletion via action or retest");
assert(tabB.read(genB, "done", null) === null && tabB.read(genB, "history", null) === null && tabB.read(genB, "result", null) === null && !memory.has("infovore.history"), "deleted generation stays empty");
assert(tabA.write(genB, "history", [changedCur]) && tabB.read(genB, "history", []).length === 1, "fresh generation accepts new assessments");
const interleaved = { ...storage, setItem(k,v) { if (k.endsWith(".done")) tabB.clear(); storage.setItem(k,v); } };
const racing = S.localRecords(interleaved), oldGen = racing.generation();
assert(!racing.write(oldGen, "done", weekDone) && !memory.has("infovore.records." + oldGen + ".done"), "clear during write removes the stale generation write");
const fallbackAnswers = Array(32).fill("c"); [3,9,12].forEach(i => fallbackAnswers[i] = "a"); fallbackAnswers[15] = "b";
const fallback = computeResult(fallbackAnswers), fallbackCopy = S.resultCopy(fallback);
assert(fallback.animal === "otter" && S.isLowProfile(fallback.scores), "reachable low Otter fixture");
for (const loc of ["zh", "en"]) {
  assert(["map_shape","verdict","strengths","blindspot","first_step"].every(f => fallbackCopy[f][loc] && fallbackCopy[f][loc] !== ANIMALS.otter[f][loc]), "low Otter uses coherent distinct copy in " + loc);
}
assert(S.resultCopy({ animal: "otter", scores: {breadth:55,depth:55,novelty:55,dissent:55,reach:55} }) === ANIMALS.otter, "ordinary Otter copy unchanged");
console.log("score breakdown:");
/* Invite-test feedback (2026-12-10): an Otter with depth 69 and dissent 35
 * who picked 2a ("finish it and think about where it's right") asked which
 * questions pulled dissent down. This fixture reproduces that profile. */
const whyAnswers = "aadaacbbaaadcddddcbacaacadacdbab".split("");
const whyV1 = computeResult(whyAnswers, 1), whyRes = computeResult(whyAnswers);
assert(whyV1.animal === "otter" && whyV1.scores.depth === 69 && whyV1.scores.dissent === 35 && whyAnswers[1] === "a" && whyV1.v === 1,
  "fixture reproduces the reported Otter under scoring v1 (depth 69, dissent 35, chose 2a)");
assert(whyRes.v === S.VERSION && whyRes.scores.dissent === 53 && whyRes.scores.depth === 69 && whyRes.animal === "otter",
  "under the current rules the same answers give dissent 53 (Q5a, Q15d, Q27a now count), depth unchanged");
const whyOld = S.scoreBreakdown(whyAnswers, whyV1.scores, 1);
assert(whyOld && whyOld.dissent.raw === 6 && whyOld.dissent.max === 17 &&
  JSON.stringify(whyOld.dissent.traded.map(x => x.index + 1).sort((a, b) => a - b)) === "[5,15,27,29]", "v1 breakdown still explains the v1 score (trades on Q5, Q15, Q27, Q29)");
assert(S.scoreBreakdown(whyAnswers, whyV1.scores) === null, "v1 scores are not explained with the v2 table");
const why = S.scoreBreakdown(whyAnswers, whyRes.scores);
assert(DIMENSIONS.every(d => {
  const b = why[d];
  return b.raw === b.rows.reduce((n, x) => n + x.got, 0) && b.max === S.MAX[d] && b.max === b.rows.reduce((n, x) => n + x.max, 0) &&
    b.score === whyRes.scores[d] && b.lost.length + b.full.length === b.rows.length;
}), "every dimension's rows add up to its raw score, its max, and the shown score");
const wd = why.dissent;
assert(wd.rows.length === 10 && wd.raw === 9 && wd.max === 17, "dissent: 10 counting questions, 9 of 17 points");
assert(wd.full.some(x => x.index === 1 && x.chosen === "a" && x.got === 2), "dissent: 2a is listed as full marks, not as a drop");
assert(wd.lost.every((x, i, a) => i === 0 || (a[i - 1].max - a[i - 1].got) >= (x.max - x.got)), "dissent: drops are ordered by points lost");
assert(JSON.stringify(wd.traded.map(x => x.index + 1).sort((a, b) => a - b)) === "[15,27,29]" && wd.traded.every(x => x.tradeoff.join() === "depth"),
  "dissent: remaining depth-for-dissent trades are Q15, Q27 (1 point each) and Q29 (2 points)");
assert(wd.full.some(x => x.index === 4 && x.chosen === "a"), "dissent: Q5a (data and primary sources) now earns full marks");
const q8 = wd.lost.find(x => x.index === 7);
assert(q8 && q8.elsewhere.join() === "novelty" && q8.tradeoff.length === 0, "Q8b counts toward novelty but is not a trade (8a scores higher on both)");
const q21 = wd.lost.find(x => x.index === 20);
assert(q21 && q21.best.join() === "a,b", "ties for full marks list every full-marks option");
assert(S.scoreBreakdown(whyAnswers, { ...whyRes.scores, dissent: 36 }) === null, "no breakdown when saved answers don't reproduce saved scores");
assert(S.scoreBreakdown(whyAnswers.slice(0, 31), null) === null && S.scoreBreakdown(undefined, whyRes.scores) === null, "no breakdown without a full answer set");
const nearAnswers = QUESTIONS.map((q, i) => (q.options.find(o => o.score.near) || q.options.reduce((m, o) => o.score.reach > m.score.reach ? o : m)).id);
const nearRes = computeResult(nearAnswers), nearWhy = S.scoreBreakdown(nearAnswers, nearRes.scores).reach;
assert(nearRes.near >= 4 && nearRes.scores.reach === 35 && nearWhy.capped && nearWhy.score === 35, "reach breakdown reports the near cap");
assert(!why.reach.capped, "no cap note when the cap didn't apply");
for (const loc of ["zh", "en"]) {
  const an = UI[loc].analysis;
  assert(["whySummary","whyMost","whyMostOne","whyMore","whyAllFull","whyListSep","whyTraded","whyLostTitle","whyFullTitle","whyQ","whyChose","whyPoints","whyElsewhere","whyCapped"].every(k => an[k]) &&
    !an.whyBest && an.whySummary.includes("{got}") && an.whyMost.includes("{list}") && an.whyMost.includes("{more}") && an.whyTraded.includes("{dims}") && an.whyCapped.includes("{near}"), "breakdown copy complete in " + loc);
}
/* Band copy must not claim a single answer the user may have contradicted:
 * the old low/mid dissent lines restated options 2c and 2b. */
assert(!/基本不看|看了就关/.test(ANALYSIS.dissent.low.zh) && !/mostly don't read|close at once/.test(ANALYSIS.dissent.low.en), "low dissent copy doesn't say you don't read dissent");
assert(!/找它的漏洞/.test(ANALYSIS.dissent.mid.zh) && !/find their holes/.test(ANALYSIS.dissent.mid.en), "mid dissent copy doesn't restate option 2b");
/* Same check for the other dimensions: no single option restated as a fact
 * about everyone in the band (1C "swipe past", 25B ordinary people's lives,
 * "broad" in low depth), no absolutes the answers can contradict. */
assert(["novelty", "dissent"].every(d => !/多数题|most of this dimension/.test(ANALYSIS[d].low.zh + ANALYSIS[d].low.en)),
  "low copy makes no 'most questions' claim a low band can't guarantee");
assert(!/本能反应是划走/.test(ANALYSIS.novelty.low.zh) && !/instinct .* is to swipe/.test(ANALYSIS.novelty.low.en), "low novelty copy doesn't restate option 1C");
assert(!/快、广/.test(ANALYSIS.depth.low.zh) && !/quick, broad/.test(ANALYSIS.depth.low.en), "low depth copy makes no breadth claim");
assert(!/普通人/.test(ANALYSIS.reach.mid.zh) && !/ordinary people/.test(ANALYSIS.reach.mid.en), "mid reach copy doesn't contradict option 25B");
assert(!/根本没有|基本就是/.test(ANALYSIS.reach.low.zh) && !/no door .* at all|basically/.test(ANALYSIS.reach.low.en), "low reach copy has no absolutes");

console.log("scoring versions:");
const v1q = S.questionsFor(1);
assert(v1q !== QUESTIONS && [["q05","a"],["q15","d"],["q27","a"]].every(([q, o]) =>
  v1q.find(x => x.id === q).options.find(x => x.id === o).score.dissent === 0 &&
  QUESTIONS.find(x => x.id === q).options.find(x => x.id === o).score.dissent === 1), "v1 table is rebuilt from the revision log; the current table is untouched");
assert(S.questionsFor(S.VERSION) === QUESTIONS && S.versionOf({}) === 1 && S.versionOf({ v: 2 }) === 2, "versions: current table, unversioned results count as v1");
const savedV1 = { animal: whyV1.animal, scores: whyV1.scores, near: whyV1.near, answers: whyAnswers, ts: 5 };
const up = S.rescore(savedV1);
assert(up !== savedV1 && up.v === S.VERSION && up.scores.dissent === 53 && up.rescored.v === 1 && up.rescored.scores.dissent === 35 && up.ts === 5,
  "rescore: a v1 result is re-scored from its answers, old numbers kept");
assert(S.rescore(up) === up && S.rescore(up).rescored.scores.dissent === 35, "rescore is idempotent");
const noAnswers = { animal: "fox", scores: whyV1.scores, ts: 6 };
assert(S.rescore(noAnswers) === noAnswers && S.rescore(null) === null, "a result without answers is left as it was");
const h2 = S.historyWith([{ animal: "otter", scores: whyV1.scores, ts: 5 }], up);
assert(h2.length === 1 && h2[0].scores.dissent === 53 && h2[0].v === S.VERSION && !h2[0].answers, "history: same-ts entry replaced, version kept, no answers stored");
/* Same answers, old test under v1, new test under v2: a fair report shows
 * no change at all, rather than counting the rules change as progress. */
const rep = S.migrationReport({ animal: whyV1.animal, scores: whyV1.scores, ts: 1 }, { ...up, ts: 40 * S.DAY }, {}, 30);
assert(rep.rules && rep.rules.aligned && rep.rules.revisions.length === 1 && rep.rules.revisions[0].version === 2 &&
  rep.dims.every(x => x.delta === 0) && !rep.changed && rep.lit.length === 0, "mixed versions: this test is re-scored under the earlier rules, so identical answers show no change");
const antPrev = { animal: "ant", scores: { breadth: 30, depth: 70, novelty: 40, dissent: 41, reach: 30 }, ts: 1 };
const antAnswers = QUESTIONS.map((q, i) => [4, 14, 26].includes(i) ? q.options.find(o => o.score.depth > 0 && o.score.dissent === 1).id :
  (q.options.find(o => o.score.near) || q.options.reduce((m, o) => (o.score.reach + o.score.dissent) < (m.score.reach + m.score.dissent) ? o : m)).id);
[[1, "a"], [8, "a"], [20, "b"], [28, "b"]].forEach(([i, id]) => antAnswers[i] = id); // some dissent, little reach: v1 dissent 35
const antV1 = computeResult(antAnswers, 1), antV2 = computeResult(antAnswers);
if (antV1.animal === "ant" && antV2.animal !== "ant") {
  const antRep = S.migrationReport({ ...antPrev, scores: antV1.scores }, { ...antV2, answers: antAnswers, ts: 40 * S.DAY }, {}, 30);
  assert(!antRep.changed && antRep.to === "ant", "an Ant who only gained from the rules is not reported as migrating (" + antV2.animal + " under v2)");
} else assert(false, "fixture: answers that are Ant under v1 but not under v2 (" + antV1.animal + "/" + antV2.animal + ")");
const noAns = S.migrationReport({ animal: whyV1.animal, scores: whyV1.scores, ts: 1 }, { animal: up.animal, scores: up.scores, v: 2, ts: 40 * S.DAY }, {}, 30);
assert(noAns.rules && !noAns.rules.aligned && noAns.dims.find(x => x.dim === "dissent").delta === 18, "without answers the report can't align; it compares as stored and is flagged");
assert(S.migrationReport({ ...up, ts: 1 }, { ...up, ts: 40 * S.DAY }, {}, 30).rules === null, "no flag when both tests used the same rules");
/* Same 2000 profiles, both rule versions: who changes animal. */
const shift = {};
for (let run = 0; run < 2000; run++) {
  const a = QUESTIONS.map(q => q.options[Math.floor(rand() * 4)].id);
  if (rand() < 0.5) [4, 14, 26].forEach(i => a[i] = QUESTIONS[i].options.find(o => o.score.dissent === 1 && o.score.depth > 0).id);
  const x = computeResult(a, 1).animal, y = computeResult(a).animal;
  if (x !== y) shift[x + "→" + y] = (shift[x + "→" + y] || 0) + 1;
}
assert(Object.keys(shift).every(k => /→fox$|^ant→/.test(k)), "v2 can only move people into Fox or out of Ant (dissent only rises)");
console.log("  v1→v2 animal changes:", JSON.stringify(shift));

console.log("copy that must match the scores:");
const otterCopy = scores => S.resultCopy({ animal: "otter", scores });
const peakCopy = S.resultCopy(whyRes);
assert(peakCopy.verdict.zh.startsWith("你身上已经有一处真正亮起来了：深度。") && peakCopy.verdict.en.startsWith("One part of you is already genuinely lit: Depth.") &&
  !/\{\w+\}/.test(JSON.stringify(peakCopy)) && peakCopy.rarity === ANIMALS.otter.rarity, "Otter with one lit island names it, singular");
assert(peakCopy.blindspot.zh.startsWith("新奇耐受。这是你地图上雾最浓的地方") && peakCopy.first_step.zh.startsWith("从雾最浓的新奇耐受开始"), "fog wording when the weakest is below 45 (novelty 31)");
assert(!/没有一座你自己的山|五维均衡/.test(peakCopy.verdict.zh + peakCopy.strengths.zh), "Otter with a lit island isn't told it has no mountain");
assert(peakCopy.map_shape.zh === "深度已经点亮，异见耐受半亮，广度、远望、新奇耐受还在雾里——还没连成哪一种动物的典型形状。" &&
  peakCopy.map_shape.en === "Depth lit; Dissent tolerance half-lit; Breadth, Reach and Novelty tolerance still in fog — not yet any one animal's typical shape.",
  "map shape lists each island's real state (" + peakCopy.map_shape.zh + ")");
const twoPeaks = otterCopy({ breadth: 50, depth: 70, novelty: 40, dissent: 66, reach: 50 });
assert(twoPeaks.verdict.zh.startsWith("你身上已经有几处真正亮起来了：深度、异见耐受。") && twoPeaks.verdict.en.startsWith("Parts of you are already genuinely lit: Depth and Dissent tolerance."), "two lit islands: plural wording, brightest first");
const halfLow = otterCopy({ breadth: 66, depth: 50, novelty: 50, dissent: 50, reach: 50 });
assert(!/雾/.test(halfLow.blindspot.zh + halfLow.first_step.zh + halfLow.map_shape.zh) && !/fog/i.test(halfLow.blindspot.en + halfLow.first_step.en + halfLow.map_shape.en) &&
  halfLow.blindspot.zh.startsWith("深度、新奇耐受、异见耐受、远望。这是你地图上最暗的地方，还只是半亮"), "no fog anywhere: the weakest is called dimmest, never foggiest");
const allLit = { breadth: 65, depth: 66, novelty: 69, dissent: 88, reach: 68 };
assert(S.assignAnimal(allLit) === "otter", "fixture: an all-lit profile can be an Otter");
const allLitCopy = otterCopy(allLit);
assert(allLitCopy.verdict.zh.startsWith("五座岛都已经点亮了") && allLitCopy.blindspot.zh.startsWith("广度。五座岛里这里最暗，虽然也已点亮") &&
  !/雾最浓|其余的还没跟上/.test(JSON.stringify(allLitCopy)) && S.actionListFor(allLit, {}, 0).keep, "all five lit: its own copy, and its first step's keep list is real");
assert(peakCopy.personal && allLitCopy.personal && S.resultCopy(fallback).personal && !S.resultCopy({ animal: "owl", scores: whyRes.scores }).personal &&
  !otterCopy({ breadth: 55, depth: 55, novelty: 55, dissent: 55, reach: 55 }).personal && UI.zh.map.shapeTitleYours && UI.en.map.shapeTitleYours,
  "variant copy that describes the person's own map is labelled as theirs, not as the type's typical map");
/* Every Otter copy claim checked against the scores, over a grid of
 * profiles (8^5 = 32768): each statement must follow the island states. */
{
  const vals = [10, 30, 44, 45, 55, 64, 65, 80], bad = {}, seenKinds = new Set();
  const flag = (k, sc) => { if (!bad[k]) bad[k] = JSON.stringify(sc); };
  for (let i = 0; i < 8 ** 5; i++) {
    const sc = {}; let n = i;
    for (const d of DIMENSIONS) { sc[d] = vals[n % 8]; n = Math.floor(n / 8); }
    const v = DIMENSIONS.map(d => sc[d]), min = Math.min(...v), max = Math.max(...v), avg = v.reduce((a, b) => a + b) / 5;
    const c = S.resultCopy({ animal: "otter", scores: sc });
    const zh = ["verdict", "strengths", "blindspot", "first_step", "map_shape"].map(f => c[f].zh).join("|");
    const en = ["verdict", "strengths", "blindspot", "first_step", "map_shape"].map(f => c[f].en).join("|");
    seenKinds.add(c === ANIMALS.otter ? "balanced" : c.verdict.zh.slice(0, 8));
    if (/\{\w+\}/.test(zh + en)) flag("unfilled placeholder", sc);
    if (c === ANIMALS.otter && (min < 45 || max >= 65)) flag("balanced copy for a profile with fog or a lit island", sc);
    if (/雾最浓|foggiest|thickest/.test(zh + en) && min >= 45) flag("'foggiest' with no fog", sc);
    if (/没有一座岛完全点亮|没有特别亮|no island fully lit|no brilliant point/.test(zh + en) && max >= 65) flag("'nothing lit' with a lit island", sc);
    if (/五座岛都已经点亮|All five islands are already lit/.test(zh + en) && min < 65) flag("'all lit' with an unlit island", sc);
    if (/较低水平|still low overall/.test(zh + en) && avg >= 45) flag("'low overall' with average >= 45", sc);
    if (/多数区域仍在雾中|Much of the map was foggy/.test(zh + en)) flag("'most regions in fog' without counting", sc);
    if (/全部点亮/.test(c.map_shape.zh) && min < 65) flag("map shape 'all lit' with an unlit island", sc);
    if (c !== ANIMALS.otter && !S.isLowProfile(sc)) {
      const lead = c.blindspot.zh.split("。")[0].split("、");
      const lows = DIMENSIONS.filter(d => sc[d] === min).map(d => UI.zh.dims[d]);
      if (JSON.stringify(lead) !== JSON.stringify(lows)) flag("blind spot doesn't name exactly the tied-lowest dimensions", sc);
      if (/离点亮线最近的是/.test(c.strengths.zh) && c.strengths.zh.split("是")[1].split("：")[0] !== DIMENSIONS.filter(d => sc[d] === max).map(d => UI.zh.dims[d]).join("、"))
        flag("'closest to the line' doesn't name exactly the tied-highest dimensions", sc);
    }
    const note = S.weakestNote(sc);
    if (JSON.stringify(note.dims) !== JSON.stringify(DIMENSIONS.filter(d => sc[d] === min)) || note.state !== S.mapState(min)) flag("weakestNote wrong", sc);
    if (c.personal && !/全部点亮/.test(c.map_shape.zh)) {
      for (const d of DIMENSIONS) {
        const name = UI.zh.dims[d], state = sc[d] >= 65 ? "已经点亮" : sc[d] >= 45 ? "半亮" : "还在雾里";
        const clause = c.map_shape.zh.split(/，|——/).find(x => x.includes(name));
        if (!clause || !clause.endsWith(state)) { flag("map shape states " + d + " wrongly", sc); break; }
        const nameEn = UI.en.dims[d], stateEn = sc[d] >= 65 ? " lit" : sc[d] >= 45 ? " half-lit" : " still in fog";
        const clauseEn = c.map_shape.en.split(/; | — /).find(x => x.includes(nameEn));
        if (!clauseEn || !clauseEn.endsWith(stateEn)) { flag("English map shape states " + d + " wrongly", sc); break; }
      }
    }
  }
  assert(Object.keys(bad).length === 0, "Otter copy matches the scores on all 32768 grid profiles" + (Object.keys(bad).length ? ": " + JSON.stringify(bad) : ""));
  assert(seenKinds.size === 6, "grid reaches all six Otter wordings (balanced, low, uneven, one lit, several lit, all lit): " + [...seenKinds].join(" / "));
}
/* Strongest / weakest lines on the same grid: they name exactly the tied
 * dimensions, and each claim follows the real island state. */
{
  const vals = [10, 30, 44, 45, 55, 64, 65, 72, 80], sc = {}, bad = {}; // 72: a lit top and a lit bottom, both untied
  const zhDims = ds => ds.map(d => UI.zh.dims[d]).join("、"), seen = new Set();
  for (let i = 0; i < 9 ** 5; i++) {
    let n = i; for (let k = 0; k < 5; k++) { sc[DIMENSIONS[k]] = vals[n % 9]; n = Math.floor(n / 9); }
    const flag = (why) => { if (!bad[why]) bad[why] = JSON.stringify(sc); };
    const lines = S.extremeLines(sc), max = Math.max(...Object.values(sc)), min = Math.min(...Object.values(sc));
    const hi = DIMENSIONS.filter(d => sc[d] === max), lo = DIMENSIONS.filter(d => sc[d] === min);
    if (/\{\w+\}/.test(JSON.stringify(lines))) flag("unfilled placeholder");
    if (max === min) { if (lines.length !== 1 || !lines[0].zh.includes("同分（都是 " + max + " 分）")) flag("all five tied: one 'even' line"); continue; }
    const [strong, weak] = lines;
    seen.add(S.mapState(max) + (hi.length > 1) + "/" + S.mapState(min) + (lo.length > 1));
    if (!strong.zh.startsWith("你的" + zhDims(hi) + (hi.length > 1 ? "并列" : "是"))) flag("strongest names exactly the tied-highest");
    if (!weak.zh.startsWith("你的" + zhDims(lo) + (lo.length > 1 ? "并列" : "是"))) flag("weakest names exactly the tied-lowest");
    if (!strong.zh.includes(max + " 分") || !weak.zh.includes(min + " 分")) flag("scores shown");
    if (/高地/.test(strong.zh) !== (max >= 65) || /high ground/.test(strong.en) !== (max >= 65)) flag("'high ground' only when the strongest is lit");
    if (/还在雾里/.test(strong.zh) !== (max < 45) || /still in fog/.test(strong.en) !== (max < 45)) flag("strongest 'in fog' only when it is");
    if (/雾最浓/.test(weak.zh) !== (min < 45) || /foggiest/.test(weak.en) !== (min < 45)) flag("'foggiest' only when the weakest is in fog");
    if (/没有雾/.test(weak.zh) !== (min >= 45 && min < 65) || /no fog/.test(weak.en) !== (min >= 45 && min < 65)) flag("'no fog on your map' only when the weakest is half-lit");
    if (/已点亮|已经点亮/.test(weak.zh) !== (min >= 65) || /lit too/.test(weak.en) !== (min >= 65)) flag("weakest 'lit too' only when all five are lit");
    if (hi.length > 1 && !/ tie /.test(strong.en) || hi.length === 1 && !strong.en.startsWith("Your " + UI.en.dims[hi[0]] + " is ")) flag("English strongest agrees in number");
    if (lo.length > 1 && !/ tie /.test(weak.en) || lo.length === 1 && !weak.en.startsWith("Your " + UI.en.dims[lo[0]] + " is ")) flag("English weakest agrees in number");
  }
  assert(Object.keys(bad).length === 0 && seen.size === 24, "strongest / weakest lines name every tie and follow the island state on all 59049 grid profiles (" +
    seen.size + " state×count combinations)" + (Object.keys(bad).length ? ": " + JSON.stringify(bad) : ""));
  const low = { breadth: 40, depth: 40, novelty: 30, dissent: 30, reach: 20 }, lowLines = S.extremeLines(low, S.resultCopy({ animal: "otter", scores: low }).strongest);
  assert(S.isLowProfile(low) && lowLines[0].zh === "你的广度、深度并列相对较高（都是 40 分）。这些可以成为进一步探索的起点。" &&
    lowLines[0].en === "Your Breadth and Depth tie as relatively higher (40 each). These can be starting points for further exploration." &&
    lowLines[1].zh.startsWith("你的远望是最薄的一处（20 分）"), "low Otter keeps its own strongest line, with ties named");
}
/* Reviewed bilingual copy and its score claims form one contract. The grid
 * verifies the claims; exact copy/section checks catch edits even if both
 * data.js and SPEC.md were changed together. Otter's typical copy is only
 * rendered when all five islands are half-lit. */
{
  const contracts = {
    whale: { section: "1. 深海鲸 Deep-Sea Whale", claims: {"depth":"lit","reach":"notFog"},
      zh: "深处一片亮光，远处也看得见轮廓。",
      en: "The depths are lit, and the distant outlines are visible too." },
    hummingbird: { section: "2. 蜂鸟 Hummingbird", claims: {"breadth":"lit","depth":"fog"},
      zh: "主题大陆亮成一片，但全是浅滩，没有一处深水区。",
      en: "The topic continents lit wide, but all shallows; no deep water anywhere." },
    owl: { section: "3. 猫头鹰 Owl", claims: {"depth":"lit","novelty":"notFog","breadth":"notLit"},
      zh: "深处亮着，边缘也有光；主题大陆尚未完全点亮。",
      en: "The depths are lit, light reaches the edges too; the topic continents are not fully lit." },
    fox: { section: "4. 狐狸 Fox", claims: {"novelty":"lit","dissent":"lit","breadth":"notFog"},
      zh: "边缘地带和对岸都亮着，主题大陆也至少半亮——这是一张路很多的地图。",
      en: "The edges and the opposite shore lit, the topic continents at least half-lit — a map with many roads." },
    ant: { section: "5. 蚂蚁 Ant", claims: {"reach":"fog","dissent":"notLit"},
      zh: "可见范围收得很近，对岸尚未完全点亮。",
      en: "The visible radius is pulled in close; the opposite shore is not fully lit." },
    migrant: { section: "6. 候鸟 Migrant Bird", claims: {"reach":"lit","breadth":"notFog"},
      zh: "可见范围一直亮到远处，主题大陆也至少半亮。",
      en: "The visible radius is lit far out, and the topic continents are at least half-lit." },
    frog_scholar: { section: "7. 井蛙学者 The Frog Scholar", claims: {"depth":"lit","breadth":"fog","novelty":"notLit"},
      zh: "深处亮着，主题大陆还在雾里，边缘地带尚未完全点亮。",
      en: "The depths are lit; the topic continents are in fog, and the edges are not fully lit." },
    otter: { section: "8. 水獭 Otter", claims: {"breadth":"half","depth":"half","novelty":"half","dissent":"half","reach":"half"},
      zh: "五座岛都半亮，没有全雾，也没有完全点亮的岛。",
      en: "All five islands are half-lit; none is fully fogged or fully lit." }
  };
  const ok = { lit: v => v >= 65, half: v => v >= 45 && v < 65, fog: v => v < 45, notFog: v => v >= 45, notLit: v => v < 65 };
  const vals = [0, 30, 35, 36, 40, 44, 45, 50, 55, 59, 60, 64, 65, 69, 70, 74, 75, 90], bad = {}, reached = {};
  const sc = {};
  for (let i = 0; i < 18 ** 5; i++) {
    let n = i; for (let k = 0; k < 5; k++) { sc[DIMENSIONS[k]] = vals[n % 18]; n = Math.floor(n / 18); }
    const a = S.assignAnimal(sc), c = contracts[a].claims;
    if (a === "otter" && !DIMENSIONS.every(d => ok.half(sc[d]))) continue;
    reached[a] = true;
    for (const d in c) if (!ok[c[d]](sc[d]) && !bad[a]) bad[a] = d + " should be " + c[d] + " in " + JSON.stringify(sc);
  }
  assert(Object.keys(contracts).every(a => reached[a]) && Object.keys(bad).length === 0,
    "every type's reviewed map claims match its rule (1.9M profiles)" + (Object.keys(bad).length ? ": " + JSON.stringify(bad) : ""));
  const spec = fs.readFileSync(new URL("./SPEC.md", import.meta.url), "utf8");
  const prefix = "- **地图初始形态 / Initial map：** ";
  function mapCopyMatches(a, copy, specText) {
    const c = contracts[a];
    const section = specText.split(/^### /m).find(s => s.startsWith(c.section + " —"));
    const lines = section ? section.split("\n").filter(s => s.startsWith(prefix)) : [];
    return copy.zh === c.zh && copy.en === c.en && lines.length === 1 &&
      lines[0].slice(prefix.length).split("〔")[0].trimEnd() === c.zh + "/ " + c.en;
  }
  for (const a in contracts) assert(mapCopyMatches(a, ANIMALS[a].map_shape, spec), "reviewed bilingual map and SPEC section match: " + a);
  const frog = ANIMALS.frog_scholar.map_shape;
  const contradictory = { ...frog, en: frog.en + " The strongest contrast of any type." };
  const synchronized = spec.replace(frog.zh + "/ " + frog.en, frog.zh + "/ " + contradictory.en);
  assert(synchronized !== spec && !mapCopyMatches("frog_scholar", contradictory, spec), "reject contradictory English-only map edit");
  assert(!mapCopyMatches("frog_scholar", contradictory, synchronized), "reject contradictory synchronized data/SPEC edit");
  const frogScores = { breadth: 35, depth: 75, novelty: 45, dissent: 75, reach: 75 };
  const hummingbirdScores = { breadth: 70, depth: 0, novelty: 0, dissent: 0, reach: 0 };
  const spread = scores => Math.max(...Object.values(scores)) - Math.min(...Object.values(scores));
  assert(S.assignAnimal(frogScores) === "frog_scholar" && S.assignAnimal(hummingbirdScores) === "hummingbird" &&
    spread(frogScores) < spread(hummingbirdScores), "rule-level counterexample to Frog Scholar strongest-contrast claim");
}
const uneven = { breadth: 30, depth: 64, novelty: 64, dissent: 55, reach: 60 };
assert(S.assignAnimal(uneven) === "otter" && S.resultCopy({ animal: "otter", scores: uneven }).verdict.zh.startsWith("还没有一处真正亮起来") &&
  !/都不排斥/.test(S.resultCopy({ animal: "otter", scores: uneven }).verdict.zh), "a real Otter with fog and nothing lit isn't told it's open to everything");
assert(!/没有一个节点特别亮|no single node shines/.test(ANIMALS.fox.map_shape.zh + ANIMALS.fox.map_shape.en), "fox map shape doesn't contradict its rule (novelty ≥ 70, dissent ≥ 65 are lit)");
assert(!/本周探险就是为它挑的|was picked for it/.test(JSON.stringify(require("./data.js").PEAK_OTTER)), "Otter first step doesn't claim the expedition was picked for that dimension");
assert(!/远方/.test(ANIMALS.whale.blindspot.zh) && !/faraway/.test(ANIMALS.whale.blindspot.en), "whale blind spot doesn't contradict its reach ≥ 60 rule");
assert(!/94%/.test(JSON.stringify(ANIMALS.frog_scholar)), "no unlabelled percentile in Frog Scholar copy");
assert(!UI.zh.quiz.teaser10.includes("远望") && UI.zh.quiz.teaser10.includes("{dims}") && UI.en.quiz.teaser10.includes("{dims}") && UI.zh.quiz.teaser10None && UI.en.quiz.teaser10None && UI.zh.quiz.teaser10Tie.includes("{dims}") && UI.en.quiz.teaser10Tie.includes("{dims}"),
  "Q10 teaser is built from the answers, not a fixed claim");
assert(S.leadingDims(Array(10).fill("c")).every(d => DIMENSIONS.includes(d)), "leadingDims only returns known dimensions");
const nothing = QUESTIONS.slice(0, 10).map(q => q.options.reduce((m, o) => DIMENSIONS.reduce((n, d) => n + (o.score[d] || 0), 0) < DIMENSIONS.reduce((n, d) => n + (m.score[d] || 0), 0) ? o : m).id);
assert(S.leadingDims(nothing).length === 0, "no leading dimension when the first ten answers score nothing");
assert(JSON.stringify(S.leadingDims(whyAnswers.slice(0, 10))) === '["breadth","dissent"]', "ties after Q10 are all named (fixture: breadth 5/6 = dissent 5/6)");

console.log("sharing:");
const QRD = require("./qr.js");
assert(QRD.site === "https://infovore.orangely.xyz/", "share links use the public domain");
assert(["", ...Object.keys(ANIMALS)].every(k => {
  const rows = QRD.codes[k]; return rows && rows.length >= 21 && rows.every(r => r.length === rows.length && /^[01]+$/.test(r));
}), "a square QR matrix for the site and for every animal's ?from= link");
for (const loc of ["zh", "en"]) {
  const sh = UI[loc].share, fr = UI[loc].friend;
  assert(["cta","sheetTitle","hint","hintInApp","save","close","cardInvite","migCaptionChanged","migCaptionSame"].every(k => sh[k]) &&
    ["intro","ask","compare","same"].every(k => fr[k]) && sh.caption.includes("{url}"), "share & friend copy complete in " + loc);
}
const { runAppRegressions, runRescoreRegression, runMapAndShareRegression } = await import("./test-app.mjs");
runAppRegressions({ S, data: require("./data.js"), assert, fallback, fallbackAnswers, t0 });
runRescoreRegression({ S, data: require("./data.js"), assert, t0, answers: whyAnswers });
runMapAndShareRegression({ S, data: require("./data.js"), library: LIB, assert, t0, antAnswers });

console.log(failures === 0 ? "\nALL TESTS PASSED" : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
