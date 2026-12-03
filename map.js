/* infovore — map.js
 * The cognitive map: an archipelago chart (decision 2026-12-03).
 * Five islands, one per dimension, sit in a fogged sea. Each island's
 * clearing in the fog grows with its score; ticking an action or
 * expedition widens it (the "brighten" animation) and plants a flag.
 *
 * Art: art/map/*.webp (illustrated, see art/map/PROMPTS.md). Every piece
 * is optional — anything that fails to load is drawn as vector instead,
 * so the map works before, during and after the art is in place.
 * Pure SVG string, no dependencies, no network beyond the page's own files.
 */
(function (root) {
  "use strict";

  var W = 360, H = 270;
  /* Layout follows the metaphor: the topic continent is the largest
   * landmass, the edges sit at the chart's rim, the opposite shore lies
   * across a channel, the visible radius reaches toward the far corner.
   * cx/cy: centre; w: drawn width; ar: art height / width. */
  var ISLANDS = {
    breadth: { cx: 100, cy: 104, w: 150, ar: 464 / 720, seed: 3 },
    depth: { cx: 222, cy: 141, w: 92, ar: 379 / 460, seed: 7 },
    novelty: { cx: 306, cy: 84, w: 78, ar: 419 / 419, seed: 11 },
    dissent: { cx: 292, cy: 210, w: 98, ar: 361 / 460, seed: 19 },
    reach: { cx: 70, cy: 212, w: 74, ar: 475 / 442, seed: 23 }
  };
  var DIMS = ["breadth", "depth", "novelty", "dissent", "reach"];

  /* ---------- art loading (each asset independent) ---------- */
  var BASE = "art/map/";
  var ASSETS = { sea: "sea.webp", fog: "fog.webp", flag: "flag.webp" };
  DIMS.forEach(function (d) { ASSETS["island-" + d] = "island-" + d + ".webp"; });
  var ok = {}; // asset key -> true once loaded
  var preloading = null;
  function preload(onChange) {
    if (preloading) return preloading;
    var keys = Object.keys(ASSETS), left = keys.length, any = false;
    preloading = true;
    keys.forEach(function (k) {
      var img = new Image();
      img.onload = function () { ok[k] = true; any = true; done(); };
      img.onerror = done;
      img.src = BASE + ASSETS[k];
    });
    function done() { if (--left === 0 && any && onChange) onChange(); }
    return preloading;
  }

  /* ---------- vector fallbacks ---------- */
  function blob(cx, cy, r, seed, scale) {
    var n = 16, pts = [];
    for (var k = 0; k < n; k++) {
      var a = (Math.PI * 2 * k) / n;
      var wob = Math.sin(a * 2 + seed) * 0.5 + Math.sin(a * 3 + seed * 1.7) * 0.3 + Math.sin(a * 5 + seed * 0.6) * 0.2;
      var rr = r * scale * (1 + 0.17 * wob);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8]);
    }
    var d = "M" + f(pts[0][0]) + " " + f(pts[0][1]);
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += "C" + f(p1[0] + (p2[0] - p0[0]) / 6) + " " + f(p1[1] + (p2[1] - p0[1]) / 6) + " " +
        f(p2[0] - (p3[0] - p1[0]) / 6) + " " + f(p2[1] - (p3[1] - p1[1]) / 6) + " " + f(p2[0]) + " " + f(p2[1]);
    }
    return d + "Z";
  }
  function vectorIsland(I, lv) {
    var r = I.w * 0.36, s = "";
    s += '<path class="isle-shallow" d="' + blob(I.cx, I.cy, r, I.seed, 1.2) + '"/>';
    s += '<path class="isle-land" d="' + blob(I.cx, I.cy, r, I.seed, 1) + '"/>';
    s += '<path class="isle-green" d="' + blob(I.cx + 2, I.cy - 1, r, I.seed + 2, 0.62) + '"/>';
    if (lv >= 45) s += '<path class="isle-contour" d="' + blob(I.cx + 3, I.cy - 2, r, I.seed + 4, 0.4) + '"/>';
    if (lv >= 65) s += '<path class="isle-contour" d="' + blob(I.cx + 4, I.cy - 3, r, I.seed + 6, 0.22) + '"/>';
    return s;
  }
  function vectorSea() {
    var s = '<rect class="isle-sea" width="' + W + '" height="' + H + '" rx="10"/>';
    for (var w = 0; w < 7; w++) {
      var y = 22 + w * 38, x = (w % 2) * 40 + 10;
      s += '<path class="isle-wave" d="M' + x + " " + y + "q8 -5 16 0t16 0M" + (x + 170) + " " + (y + 14) + 'q8 -5 16 0t16 0"/>';
    }
    s += '<g class="isle-compass" transform="translate(180 30)"><circle r="11"/><path d="M0 -15L3 0 0 15 -3 0Z"/></g>';
    return s;
  }

  function f(x) { return Math.round(x * 10) / 10; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function box(I) { var h = I.w * I.ar; return { x: I.cx - I.w / 2, y: I.cy - h / 2, w: I.w, h: h }; }

  /* Clearing radius as a multiple of half the island width:
   * 0 → 0.2 (buried), 45 → ~1 (edges in mist), 65 → ~1.4 (clear), 100 → 2. */
  function clearScale(level) { return 0.2 + 1.8 * Math.max(0, Math.min(100, level)) / 100; }
  function stateOf(lv) { return lv >= 65 ? "lit" : lv >= 45 ? "half" : "fog"; }

  /* opts: { levels: {dim: 0–100}, prev: {dim: level} | null, acted: [dim],
   *         prevActed: [dim] | null, labels: {dim}, values: {dim}, aria, uid } */
  function render(opts) {
    var uid = opts.uid || "m";
    var acted = opts.acted || [], prevActed = opts.prevActed || null;
    var s = '<svg class="isle-map" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
    s += "<defs>";
    if (ok.fog) {
      s += '<pattern id="' + uid + '-fogpat" patternUnits="userSpaceOnUse" width="180" height="135">' +
        '<image href="' + BASE + ASSETS.fog + '" width="180" height="135" preserveAspectRatio="none"/></pattern>';
    } else {
      s += '<filter id="' + uid + '-fogtex" x="0" y="0" width="100%" height="100%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="4"/>' +
        '<feColorMatrix values="0 0 0 0 0.96  0 0 0 0 0.94  0 0 0 0 0.9  0 0 0 -1.3 1.35"/></filter>';
    }
    s += '<filter id="' + uid + '-half"><feColorMatrix type="saturate" values="0.75"/></filter>';
    s += '<filter id="' + uid + '-fog"><feColorMatrix type="saturate" values="0.2"/></filter>';
    s += '<filter id="' + uid + '-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>';
    s += '<mask id="' + uid + '-clear" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="#fff"/><g filter="url(#' + uid + '-soft)">';
    DIMS.forEach(function (d) {
      var I = ISLANDS[d], r = I.w / 2;
      var to = clearScale(opts.levels[d]);
      var from = opts.prev && opts.prev[d] != null ? clearScale(opts.prev[d]) : to;
      s += '<ellipse class="isle-clear" data-dim="' + d + '" data-to="' + f(to) + '" cx="' + I.cx + '" cy="' + I.cy + '" rx="' + f(r) + '" ry="' + f(r * Math.max(I.ar, 0.8)) +
        '" fill="#000" style="transform-origin:' + I.cx + "px " + I.cy + "px;transform:scale(" + f(from) + ')"/>';
    });
    s += "</g></mask></defs>";

    /* sea */
    s += ok.sea ? '<image href="' + BASE + ASSETS.sea + '" width="' + W + '" height="' + H + '" preserveAspectRatio="none"/>' : vectorSea();

    /* islands: desaturated while still in fog, so the three states read apart */
    DIMS.forEach(function (d) {
      var I = ISLANDS[d], lv = opts.levels[d], st = stateOf(lv), b = box(I);
      var flt = st === "lit" ? "" : ' filter="url(#' + uid + "-" + st + ')"';
      s += '<g class="isle isle-' + st + '" data-dim="' + d + '"' + flt + ">";
      s += ok["island-" + d]
        ? '<image href="' + BASE + ASSETS["island-" + d] + '" x="' + f(b.x) + '" y="' + f(b.y) + '" width="' + f(b.w) + '" height="' + f(b.h) + '"/>'
        : vectorIsland(I, lv);
      s += "</g>";
    });

    /* fog: a flat veil plus a cloud texture, both cut by the clearings */
    s += '<g mask="url(#' + uid + '-clear)" class="isle-fog"><rect width="' + W + '" height="' + H + '" rx="10" class="isle-veil"/>' +
      (ok.fog
        ? '<rect width="' + W + '" height="' + H + '" rx="10" fill="url(#' + uid + '-fogpat)" class="isle-cloud-art"/>'
        : '<rect width="' + W + '" height="' + H + '" rx="10" filter="url(#' + uid + '-fogtex)" class="isle-cloud"/>') + "</g>";

    /* flags on regions brightened this round (new ones drop in) */
    DIMS.forEach(function (d) {
      if (acted.indexOf(d) < 0) return;
      var I = ISLANDS[d], b = box(I);
      var fresh = prevActed && prevActed.indexOf(d) < 0 ? " isle-flag-new" : "";
      var fx = I.cx - I.w * 0.2, fy = b.y + b.h * 0.08;
      if (ok.flag) {
        s += '<image class="isle-flag' + fresh + '" href="' + BASE + ASSETS.flag + '" x="' + f(fx - 9) + '" y="' + f(fy) + '" width="18" height="22" style="transform-origin:' + f(fx) + "px " + f(fy + 22) + 'px"/>';
      } else {
        s += '<g class="isle-flag' + fresh + '" style="transform-origin:' + f(fx) + "px " + f(fy + 18) + 'px"><path d="M' + f(fx) + " " + f(fy + 18) + "V" + f(fy) + '"/><path class="isle-flag-cloth" d="M' + f(fx) + " " + f(fy) + 'l12 4 -12 4z"/></g>';
      }
    });

    /* labels above the fog, tucked under each island */
    DIMS.forEach(function (d) {
      var I = ISLANDS[d], b = box(I);
      var ly = Math.min(b.y + b.h + 4, H - 18);
      s += '<text class="isle-label" x="' + I.cx + '" y="' + f(ly) + '" text-anchor="middle">' + esc(opts.labels[d]) + "</text>";
      s += '<text class="isle-value" x="' + I.cx + '" y="' + f(ly + 11) + '" text-anchor="middle">' + esc(opts.values[d]) + "</text>";
    });
    s += "</svg>";
    return s;
  }

  /* Play the brighten animation: clearings move from their rendered
   * (previous) scale to their target. Honors reduced-motion. */
  function animate(container) {
    var shapes = container.querySelectorAll(".isle-clear");
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function go() {
      for (var i = 0; i < shapes.length; i++) shapes[i].style.transform = "scale(" + shapes[i].getAttribute("data-to") + ")";
    }
    if (reduce || !root.requestAnimationFrame) { go(); return; }
    root.requestAnimationFrame(function () { root.requestAnimationFrame(go); });
  }

  root.INFOVORE_MAP = { render: render, animate: animate, preload: preload, clearScale: clearScale, ISLANDS: ISLANDS };
})(typeof self !== "undefined" ? self : this);
