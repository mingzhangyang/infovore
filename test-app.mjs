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
      if (!dynamic.has(id)) dynamic.set(id, node());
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
  return { view, events,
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
    assert(["map_shape", "verdict", "strengths", "blindspot", "first_step"].every(f => a.view("result").innerHTML.includes(escaped(data.LOW_OTTER[f][loc]))), "rendered low Otter fields in " + loc);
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
}
