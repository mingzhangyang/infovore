/* Mock DOM regression checks of the share/copy functions shipped in app.js. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { File } from "node:buffer";

const source = readFileSync(new URL("./app.js", import.meta.url), "utf8");
const section = (start, end) => {
  const a = source.indexOf(start), b = source.indexOf(end, a + start.length);
  assert(a >= 0 && b > a, "share test source boundaries");
  return source.slice(a, b);
};
const code = section("  function copyCaption(", "  function buildCard(") +
  section("  function openSheet(", "  function shareResult(");
const caption = "My result\nhttps://infovore.orangely.xyz/?from=owl";
const url = "https://infovore.orangely.xyz/?from=owl";
function harness({ clipboard, legacy = () => false, canShare = () => true, share, encodingError = false, inApp = false } = {}) {
  const nodes = new Map(), shares = [];
  let encode, copies = 0;
  function node(tag = "div") {
    return {
      tag, children: [], handlers: {}, classList: { add() {}, remove() {} }, style: {},
      hidden: false, disabled: false, isConnected: true, textContent: "share.copyCaption",
      addEventListener(type, fn) { this.handlers[type] = fn; }, setAttribute() {}, select() {}, focus() {},
      appendChild(el) { this.children.push(el); el.parentNode = this; },
      removeChild(el) { this.children.splice(this.children.indexOf(el), 1); el.isConnected = false; },
      remove() { this.parentNode.removeChild(this); },
      querySelector(sel) { return this.children.find(el => sel === ".manual-copy" ? el.className === "manual-copy" : el.tag === sel) || null; },
      click() { this.handlers.click?.({ target: this }); }
    };
  }
  const parent = node(), sheet = node(), body = node();
  Object.defineProperty(sheet, "innerHTML", { set(html) {
    for (const el of nodes.values()) el.isConnected = false;
    nodes.clear(); parent.children = [];
    for (const m of html.matchAll(/<[^>]*id="([^"]+)"([^>]*)>/g)) {
      const el = node(); el.disabled = /\bdisabled\b/.test(m[2]); el.hidden = /\bhidden\b/.test(m[2]);
      parent.appendChild(el); nodes.set(m[1], el);
    }
  }});
  const document = { body, createElement: node, addEventListener() {}, removeEventListener() {},
    getElementById: id => id === "share-sheet" ? sheet : nodes.get(id),
    execCommand() { copies++; return legacy(); } };
  const navigator = { clipboard, canShare, share(payload) { shares.push(payload); return share?.(payload); } };
  const context = vm.createContext({ navigator, document, File, IN_APP: inApp, t: x => x, esc: x => x, setTimeout() {} });
  vm.runInContext(code, context);
  const canvas = { toDataURL: () => "data:image/png;base64,AA==", toBlob(cb) { if (encodingError) throw Error("encode"); encode = cb; } };
  return { context, parent, nodes, shares, copies: () => copies, open: () => context.openSheet(canvas, "card.png", caption, url),
    complete: blob => encode(blob), panel: () => parent.querySelector(".manual-copy"), resultButton() { const el = node("button"); parent.appendChild(el); return el; } };
}
const flush = () => new Promise(resolve => setImmediate(resolve));
const png = new Blob(["test"], { type: "image/png" });
{
  const h = harness(); h.open(); const button = h.nodes.get("sheet-system");
  assert(button.disabled); button.click(); assert.equal(h.shares.length, 0);
  h.complete(png); assert(!button.disabled); button.click();
  assert.equal(h.shares.length, 1, "native share is synchronous on click");
  assert.equal(h.shares[0].files[0].name, "card.png"); assert.equal(h.shares[0].text, caption);
}
for (const [opts, blob] of [[{}, null], [{ canShare: () => false }, png], [{ canShare: () => { throw Error("unsupported"); } }, png], [{ encodingError: true }, null]]) {
  const h = harness(opts); h.open(); if (!opts.encodingError) h.complete(blob);
  const button = h.nodes.get("sheet-system"); assert(!button.disabled);
  assert.equal(h.nodes.get("sheet-status").textContent, "share.textOnly");
  button.click(); assert.equal(h.shares[0].url, url); assert.equal(h.shares[0].files, undefined);
}
for (const legacy of [() => false, () => { throw Error("denied"); }]) {
  const h = harness({ clipboard: { writeText: () => Promise.reject(Error("denied")) }, legacy }); h.open();
  h.nodes.get("sheet-copy").click(); await flush();
  assert.equal(h.nodes.get("sheet-copy").textContent, "share.copyCaption");
  assert.equal(h.panel().querySelector("textarea").value, caption);
  assert(h.panel().querySelector("textarea").readOnly); assert.equal(h.copies(), 1);
  const btn = h.resultButton(); let ok;
  h.context.copyText(caption, btn, value => { ok = value; }); await flush();
  assert.equal(ok, false); assert.equal(btn.textContent, "share.copyCaption");
}
for (const options of [{ clipboard: { writeText: () => Promise.resolve() } }, { legacy: () => true }, { clipboard: { writeText: () => { throw Error("denied"); } }, legacy: () => true }]) {
  const h = harness(options); const btn = h.resultButton(); let ok;
  h.context.copyText(caption, btn, value => { ok = value; }); await flush();
  assert.equal(ok, true); assert.equal(btn.textContent, "share.copied"); assert.equal(h.panel(), null);
}
{
  const h = harness({ share: () => Promise.reject(Error("unavailable")) }); h.open(); h.complete(png);
  h.nodes.get("sheet-system").click(); await flush();
  assert.equal(h.nodes.get("sheet-status").textContent, "share.systemFallbackManual");
  assert.equal(h.panel().querySelector("textarea").value, caption);
}
{
  const h = harness({ share: () => Promise.reject(Object.assign(Error("cancel"), { name: "AbortError" })) }); h.open(); h.complete(png);
  h.nodes.get("sheet-system").click(); await flush(); assert.equal(h.copies(), 0); assert.equal(h.panel(), null);
}
{
  const h = harness(); h.open(); const old = h.nodes.get("sheet-system"); h.nodes.get("sheet-close").click();
  h.complete(png); assert(old.disabled); old.click(); assert.equal(h.shares.length, 0);
}
console.log("share/copy regressions passed (mock DOM, not a browser)");
