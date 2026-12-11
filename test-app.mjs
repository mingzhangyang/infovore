/* Simulated DOM integration checks of the shipped app.js, not a browser test. */
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("./app.js", import.meta.url), "utf8");
function openTab(S, data, storage, clock) {
  let dynamic = new Map();
  const events = {}, staticNodes = new Map();
  function node(attrs = {}) {
    let html = "", queries = new Map();
    return {
      hidden: false, checked: false, value: "", handlers: {},
      classList: { toggle() {}, add() {} }, appendChild() {},
      addEventListener(type, fn) { this.handlers[type] = fn; },
      getAttribute(name) { return attrs[name] ?? null; },
      get innerHTML() { return html; },
      set innerHTML(value) { html = value; queries = new Map(); dynamic = new Map(); },
      querySelectorAll(selector) {
        if (!queries.has(selector)) {
          const re = selector === ".option" ? /data-opt="([^"]+)"/g : /<input type="checkbox" data-item="([^"]+)"( checked)?/g;
          queries.set(selector, [...html.matchAll(re)].map(m => {
            const el = node({ [selector === ".option" ? "data-opt" : "data-item"]: m[1] });
            el.checked = !!m[2]; return el;
          }));
        }
        return queries.get(selector);
      }
    };
  }
  for (const id of ["view-intro", "view-quiz", "view-teaser", "view-result", "lang-zh", "lang-en"]) staticNodes.set(id, node());
  const document = {
    documentElement: {}, hidden: false,
    addEventListener(type, fn) { events[type] = fn; },
    getElementById(id) {
      if (staticNodes.has(id)) return staticNodes.get(id);
      if (![...staticNodes.values()].some(n => n.innerHTML.includes('id="' + id + '"'))) return null;
      if (!dynamic.has(id)) {
        const html = [...staticNodes.values()].map(n => n.innerHTML).join("");
        const tag = html.match(new RegExp('<[^>]+id="' + id + '"[^>]*>'))[0];
        dynamic.set(id, node(Object.fromEntries([...tag.matchAll(/(data-[\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]))));
      }
      return dynamic.get(id);
    }
  };
  const window = {
    INFOVORE: data, INFOVORE_SCORING: S,
    INFOVORE_MAP: { render() { return ""; }, animate() {}, preload() {} },
    scrollY: 0, scrollTo() {}, confirm() { return true; }, alert() { throw Error("unexpected alert"); },
    addEventListener(type, fn) { events[type] = fn; }
  };
  class FakeDate extends Date { static now() { return clock.now; } }
  vm.runInNewContext(source, { window, document, localStorage: storage, navigator: { language: "en" },
    Date: FakeDate, Image: class {}, setTimeout() { return 1; }, clearTimeout() {} });
  const view = name => staticNodes.get("view-" + name);
  return { view, events, element: id => document.getElementById(id),
    click(id) { const el = document.getElementById(id); el.handlers.click({ target: el }); },
    answer(opt) { const el = view("quiz").querySelectorAll(".option").find(n => n.getAttribute("data-opt") === opt); el.handlers.click(); },
    actions() { return view("result").querySelectorAll("input[data-item]"); }
  };
}

export function runAppRegressions({ S, data, assert, fallback, fallbackAnswers, t0 }) {
  const values = new Map(), clock = { now: t0 + S.DAY };
  const storage = { getItem: k => values.get(k) ?? null, setItem: (k,v) => values.set(k,v), removeItem: k => values.delete(k) };
  const records = S.localRecords(storage);
  const result = { ...fallback, answers: fallbackAnswers, ts: t0 };
  function seed() { const g = records.generation(); records.write(g, "result", result); records.write(g, "history", [result]); }
  function empty() { const g = records.generation(); return ["result", "history", "done"].every(k => records.read(g, k, null) === null); }
  seed();
  const a = openTab(S, data, storage, clock), b = openTab(S, data, storage, clock);
  a.click("btn-resume"); b.click("btn-resume");
  const escaped = s => s.replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  for (const loc of ["zh", "en"]) {
    a.click("lang-" + loc);
    const lowCopy = S.resultCopy(result);
    assert(["verdict", "strengths", "blindspot", "first_step"].every(f => a.view("result").innerHTML.includes(escaped(data.LOW_OTTER[f][loc]))) &&
      a.view("result").innerHTML.includes(escaped(lowCopy.map_shape[loc])), "rendered low Otter fields in " + loc);
  }
  const check = a.actions()[0], id = check.getAttribute("data-item");
  check.checked = true; check.handlers.change();
  assert(a.actions().some(n => n.getAttribute("data-item") === id && n.checked), "rendered completion remains checked within week");
  clock.now = t0 + 7 * S.DAY; a.events.focus();
  assert(!a.actions().some(n => n.getAttribute("data-item") === id), "rendered list refreshes after clock advances without retest");
  const stale = a.actions()[0]; b.click("btn-clear");
  stale.checked = true; stale.handlers.change(); // intentionally no storage event: write guard must work
  assert(empty() && !a.view("intro").hidden, "stale result action after another tab clears cannot restore records");
  seed();
  const c = openTab(S, data, storage, clock), d = openTab(S, data, storage, clock);
  c.click("btn-start"); d.click("btn-resume");
  for (let i = 0; i < 31; i++) { c.answer(fallbackAnswers[i]); if (i === 9 || i === 19) c.click("btn-teaser-next"); }
  d.click("btn-clear"); c.answer(fallbackAnswers[31]);
  assert(empty() && !c.view("intro").hidden, "stale in-progress retest after clear cannot restore result or history");
  c.click("btn-start");
  for (let i = 0; i < 32; i++) { c.answer(fallbackAnswers[i]); if (i === 9 || i === 19) c.click("btn-teaser-next"); }
  assert(records.read(records.generation(), "history", []).length === 1 && !c.view("result").hidden, "fresh quiz after clear creates only a new history entry");

  function retake(tab, answers) {
    tab.click("btn-retake");
    for (let i = 0; i < answers.length; i++) {
      tab.answer(answers[i]); if (i === 9 || i === 19) tab.click("btn-teaser-next");
    }
  }
  const g = records.generation(), first = records.read(g, "result", null);
  const e = openTab(S, data, storage, clock), f = openTab(S, data, storage, clock);
  e.click("btn-resume"); f.click("btn-resume");
  clock.now = first.ts + 10;
  const completed = e.actions()[0], completedId = completed.getAttribute("data-item");
  completed.checked = true; completed.handlers.change();
  const oldChecked = e.actions().find(n => n.getAttribute("data-item") === completedId);
  const oldUnchecked = e.actions().find(n => !n.checked);
  e.click("btn-exp-done");
  const oldNote = e.element("exp-note"), oldExpId = oldNote.getAttribute("data-item");
  oldNote.value = "previous reflection"; oldNote.handlers.input();
  clock.now += 10; retake(f, fallbackAnswers);
  const second = records.read(g, "result", null);
  const before = records.read(g, "done", {});
  oldChecked.checked = false; oldChecked.handlers.change(); // no storage event
  assert(JSON.stringify(records.read(g, "done", {})) === JSON.stringify(before) &&
    S.migrationReport(first, second, before, 30).actions.includes(completedId), "stale pre-event undo preserves earlier action and migration history");
  assert(!e.actions().some(n => n.getAttribute("data-item") === completedId), "stale result refreshes to the latest assignment");
  oldUnchecked.checked = true; oldUnchecked.handlers.change(); // old closure after refresh
  oldNote.value = "overwritten"; oldNote.handlers.input();
  assert(JSON.stringify(records.read(g, "done", {})) === JSON.stringify(before) &&
    records.read(g, "notes", {})[oldExpId] === "previous reflection", "old callbacks cannot modify the new round or previous reflection");
  const current = e.actions()[0], currentId = current.getAttribute("data-item");
  current.checked = true; current.handlers.change();
  assert(records.read(g, "done", {})[currentId] >= second.ts, "fresh result action still works");
  const highAnswers = "aaaaacaaaacbbadbaaaaacaaaaacaaab".split("");
  clock.now += 10; retake(f, highAnswers);
  e.events.storage({ key: "infovore.records." + g + ".result" });
  const oldKeep = e.actions()[0], oldKeepId = oldKeep.getAttribute("data-item");
  assert(oldKeepId.startsWith("keep:"), "storage event refreshes stale result to all-high keep list");
  clock.now += 10; retake(f, highAnswers);
  e.events.focus();
  const newKeep = e.actions()[0];
  oldKeep.checked = true; oldKeep.handlers.change();
  assert(!records.read(g, "done", {})[oldKeepId] &&
    newKeep.getAttribute("data-item") !== oldKeepId, "focus refresh and old keep callback cannot credit newer round");
  newKeep.checked = true; newKeep.handlers.change();
  assert(!!records.read(g, "done", {})[newKeep.getAttribute("data-item")], "current-round keep remains writable");
}

/* A result saved under scoring v1 (no version field) is re-scored from its
 * own answers on load, the page says what changed, and the migration report
 * flags that the previous test used the old rules. */
export function runRescoreRegression({ S, data, assert, t0, answers }) {
  const values = new Map(), clock = { now: t0 + S.DAY };
  const storage = { getItem: k => values.get(k) ?? null, setItem: (k,v) => values.set(k,v), removeItem: k => values.delete(k) };
  const v1 = S.computeResult(answers, 1);
  const saved = { animal: v1.animal, scores: v1.scores, near: v1.near, answers, ts: t0 };
  const earlier = { animal: "ant", scores: { breadth: 30, depth: 60, novelty: 40, dissent: 30, reach: 30 }, ts: t0 - 40 * S.DAY };
  values.set("infovore.result", JSON.stringify(saved));
  values.set("infovore.history", JSON.stringify([earlier, { animal: saved.animal, scores: saved.scores, ts: t0 }]));
  const tab = openTab(S, data, storage, clock);
  tab.click("btn-resume");
  const stored = JSON.parse(values.get("infovore.result"));
  assert(stored.v === S.VERSION && stored.scores.dissent === S.computeResult(answers).scores.dissent &&
    stored.rescored.v === 1 && stored.rescored.scores.dissent === v1.scores.dissent, "saved v1 result is re-scored from its answers on load, old scores kept");
  const hist = JSON.parse(values.get("infovore.history"));
  assert(hist.length === 2 && hist[1].v === S.VERSION && hist[1].scores.dissent === stored.scores.dissent && !hist[0].v,
    "its history entry is replaced in place; the earlier v1 entry is kept as it was");
  const html = tab.view("result").innerHTML;
  const esc = t => t.replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  assert(html.includes(v1.scores.dissent + " → " + stored.scores.dissent) && html.includes(esc("(" + data.SCORING.revisions[0].date + ") " + data.SCORING.revisions[0].note.en)),
    "result page explains the re-score, each revision with its own date");
  assert(html.includes("To keep the comparison fair, this report scores this test under those rules too"), "migration report compares under the earlier test's rules and says so");
  /* The full-marks option of a question that cost points must not appear
   * anywhere on the page (it would be an answer key for the next retest). */
  const why = S.scoreBreakdown(answers, stored.scores), leaked = [];
  for (const dim of data.DIMENSIONS) for (const row of why[dim].lost) for (const id of row.best) {
    if (id === answers[row.index]) continue;
    const text = data.QUESTIONS[row.index].options.find(o => o.id === id).text.en;
    if (html.includes(esc(text))) leaked.push("Q" + (row.index + 1) + id);
  }
  assert(html.includes('id="why-dissent"') && leaked.length === 0, "breakdown renders without naming any full-marks option" + (leaked.length ? ": " + leaked.join(", ") : ""));
  const oneTrade = data.DIMENSIONS.filter(d => why[d].traded.length === 1);
  assert(oneTrade.length === 0 || html.includes(" trades one habit against another"), "a single traded question reads in the singular (" + oneTrade.join() + ")");
  const again = openTab(S, data, storage, clock);
  again.click("btn-resume");
  assert(JSON.parse(values.get("infovore.result")).rescored.scores.dissent === v1.scores.dissent, "re-scoring is idempotent across reloads");
  tab.click("btn-retake");
  for (let i = 0; i < 10; i++) tab.answer(answers[i]);
  const lead = S.joinDims(S.leadingDims(answers.slice(0, 10)), "en");
  /* reach cap: the visible summary must explain why reach shows 35 */
  const nearAnswers = data.QUESTIONS.map(q => (q.options.find(o => o.score.near) || q.options.reduce((m, o) => o.score.reach > m.score.reach ? o : m)).id);
  const nearRes = S.computeResult(nearAnswers);
  values.set("infovore.result", JSON.stringify({ ...nearRes, answers: nearAnswers, ts: t0 + 2 }));
  const capTab = openTab(S, data, storage, clock);
  capTab.click("btn-resume");
  const summary = capTab.view("result").innerHTML.match(/<details class="why" id="why-reach"[^>]*><summary>([^<]*)<\/summary>/);
  assert(nearRes.scores.reach === 35 && summary && summary[1].includes("reach is capped at 35"), "capped reach: the summary itself says why the score is 35");
  assert(lead && tab.view("teaser").innerHTML.includes("so far, " + lead + " are tied for brightest"), "Q10 teaser names the dimensions tied for brightest so far (" + lead + ")");
}

/* Keep assessment copy separate from action-brightened levels, and exercise
 * the actual migration-card function with the mixed-version Ant fixture. */
export function runMapAndShareRegression({ S, data, library, assert, t0, antAnswers }) {
  const values = new Map(), clock = { now: t0 + S.DAY };
  const storage = { getItem: k => values.get(k) ?? null, setItem: (k,v) => values.set(k,v), removeItem: k => values.delete(k) };
  const scores = { breadth: 55, depth: 69, novelty: 55, dissent: 55, reach: 36 };
  const result = { animal: S.assignAnimal(scores), scores, v: S.VERSION, ts: t0 };
  assert(result.animal === "otter" && S.resultCopy(result).personal, "fixture: personal Otter map with reach 36");
  values.set("infovore.result", JSON.stringify(result));
  const tab = openTab(S, data, storage, clock);
  tab.click("btn-resume");
  const shape = () => tab.view("result").innerHTML.match(/<p class="map-shape">.*?<\/p>/)[0];
  for (const loc of ["zh", "en"]) {
    tab.click("lang-" + loc);
    const reachRow = () => tab.view("result").innerHTML.match(/<div class="mapfoot-row state-[^"]+">.*?<\/div>/g)
      .find(row => row.includes("<small>" + data.UI[loc].dims.reach + "</small>"));
    const initial = shape(), action = tab.actions().find(n => n.getAttribute("data-item").startsWith("a:reach:"));
    assert(initial.includes(loc === "zh" ? "测评时" : "at assessment") && reachRow().includes("state-fog"), "map labels the assessment baseline in " + loc);
    assert(!!action, "fixture has a Reach action in " + loc);
    if (!action) continue;
    const id = action.getAttribute("data-item");
    action.checked = true; action.handlers.change();
    assert(shape() === initial && reachRow().includes("state-half") && reachRow().includes('class="dim-val">36'), "completion brightens reach but preserves labelled assessment copy and score in " + loc);
    const undo = tab.actions().find(n => n.getAttribute("data-item") === id);
    undo.checked = false; undo.handlers.change();
    assert(shape() === initial && reachRow().includes("state-fog"), "undo restores fog without changing assessment copy in " + loc);
  }

  /* Assessment minima and actual weekly targets are different facts. */
  const esc = x => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const tied = { breadth: 66, depth: 50, novelty: 50, dissent: 50, reach: 50 };
  const minima = ["depth", "novelty", "dissent", "reach"];
  const retired = dims => Object.fromEntries(dims.flatMap(d => library.ACTIONS[d].map(it => [it.id, t0 + S.DAY])));
  clock.now = t0 + 8 * S.DAY; // prior-week completions have retired
  const cases = [
    ["fog", scores, "assessmentFog", ["reach"], {}, ["a:reach:1", "a:reach:2", "a:breadth:1"]],
    ["four-way tie", tied, "assessmentDim", minima, {}, ["a:depth:1", "a:depth:2", "a:novelty:1"]],
    ["first pool exhausted", tied, "assessmentDim", minima, retired(["depth"]), ["a:novelty:1", "a:novelty:2", "a:novelty:3"]],
    ["all lowest pools exhausted", tied, "assessmentDim", minima, retired(minima), ["a:breadth:1", "a:breadth:2", "a:breadth:3"]],
    ["all pools exhausted", tied, "assessmentDim", minima, retired(data.DIMENSIONS), []],
    ["all five tied", { breadth: 50, depth: 50, novelty: 50, dissent: 50, reach: 50 }, "assessmentEven", data.DIMENSIONS, {}, ["a:breadth:1", "a:breadth:2", "a:depth:1"]]
  ];
  for (const [label, sc, key, dims, done, expectedIds] of cases) {
    values.clear();
    values.set("infovore.result", JSON.stringify({ animal: S.assignAnimal(sc), scores: sc, v: S.VERSION, ts: t0 }));
    values.set("infovore.done", JSON.stringify(done));
    const noteTab = openTab(S, data, storage, clock);
    noteTab.click("btn-resume");
    const targetDims = [...new Set(expectedIds.map(id => id.split(":")[1]))];
    for (const loc of ["zh", "en"]) {
      noteTab.click("lang-" + loc);
      const q = loc === "zh" ? ["「", "」"] : ["\u201c", "\u201d"];
      const names = ds => S.joinNames(ds.map(d => q[0] + data.UI[loc].map.regions[d].name + q[1]), loc);
      const copy = data.UI[loc].library;
      const want = copy[key].replace("{regions}", names(dims)) + (loc === "zh" ? "" : " ") +
        (targetDims.length ? copy.actionTargets.replace("{regions}", names(targetDims)) : copy.actionsEmpty);
      const ids = noteTab.actions().map(n => n.getAttribute("data-item"));
      assert(JSON.stringify(ids) === JSON.stringify(expectedIds), "rendered action IDs: " + label + " (" + loc + ")");
      assert(noteTab.view("result").innerHTML.includes('<p class="note">' + esc(want) + "</p>"), "action list assessment and actual targets: " + label + " (" + loc + ")");
      if (label === "fog" || label === "four-way tie") {
        const lines = [...noteTab.view("result").innerHTML.matchAll(/<p class="analysis-line">(.*?)<\/p>/g)].map(m => m[1]);
        assert(JSON.stringify(lines) === JSON.stringify(S.extremeLines(sc).map(l => esc(l[loc]))) && (label === "fog" || lines[1].includes(loc === "zh" ? "并列最薄" : " tie for the thinnest")),
          "analysis card renders the tie-aware strongest / weakest lines: " + label + " (" + loc + ")");
      }
    }
  }

  const old = { ...S.computeResult(antAnswers, 1), ts: t0 - 40 * S.DAY };
  const current = { ...S.computeResult(antAnswers), answers: antAnswers, ts: t0 };
  const aligned = S.migrationReport(old, current, {}, 30);
  assert(aligned.rules.aligned && !aligned.changed && aligned.to === "ant" && current.animal !== aligned.to, "fixture: current animal differs from aligned comparison");
  const mixed = S.migrationReport(old, { ...current, answers: undefined }, {}, 30);
  const same = S.migrationReport({ ...current, ts: old.ts }, current, {}, 30);
  const section = (start, end) => source.slice(source.indexOf(start), source.indexOf(end));
  const cardCode = section("  var SITE =", "  function captionText(") + section("  function drawInvite(", "  /* ---------- language toggle");
  for (const loc of ["zh", "en"]) {
    for (const [report, captionKey, legendKey] of [[aligned, "migCaptionAligned", "cardLegendAligned"], [mixed, "migCaptionMixed", "cardLegendMixed"], [same, "migCaptionSame", "cardLegend"]]) {
      const qrKeys = [], artKeys = [], text = [];
      let shared;
      const ctx = { fillRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, save() {}, restore() {}, arc() {}, fill() {}, fillText(value) { text.push(value); } };
      const fmt = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
      const t = key => key.split(".").reduce((o, k) => o[k], data.UI[loc]);
      const site = "https://infovore.orangely.xyz/";
      vm.runInNewContext(cardCode + "\nshareMigration(current, report);", {
        current, report, state: { locale: loc }, ANIMALS: data.ANIMALS, t, fmt,
        window: { INFOVORE_QR: { site, codes: new Proxy({}, { get(_, key) { qrKeys.push(key); return ["1"]; } }) } },
        document: { createElement: () => ({ getContext: () => ctx }) },
        loadArt(key, cb) { artKeys.push(key); cb(null); },
        openSheet(canvas, filename, caption, url) { shared = { caption, url }; }
      });
      const url = site + "?from=" + current.animal;
      assert(shared && shared.url === url && shared.caption === fmt(data.UI[loc].share[captionKey], {
        from: data.ANIMALS[report.from].name[loc], to: data.ANIMALS[report.to].name[loc], current: data.ANIMALS[current.animal].name[loc], url
      }) && qrKeys.join() === current.animal, "migration invitation QR and share URL use current animal; standalone caption uses correct basis (" + loc + ", " + captionKey + ")");
      assert(artKeys.join() === [report.from, report.to].join() && text.includes(data.UI[loc].migration[legendKey]), "migration card keeps comparison animals and states scoring basis (" + loc + ", " + legendKey + ")");
    }
  }
}

