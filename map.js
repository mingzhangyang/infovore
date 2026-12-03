/* infovore — map.js
 * The cognitive map, phase 1: an archipelago chart (decision 2026-12-03).
 * Five islands, one per dimension, sit in a fogged sea. Each island's
 * clearing in the fog grows with its score; ticking an action or
 * expedition widens it (the "brighten" animation), and lit islands show
 * more contour detail. Pure SVG string, no dependencies, no network.
 */
(function (root) {
  "use strict";

  var W = 360, H = 270;
  /* Positions follow the metaphor: the topic continent is the largest
   * landmass, the edges sit at the chart's rim, the opposite shore lies
   * across a channel, the visible radius reaches toward the far corner. */
  var ISLANDS = {
    breadth: { cx: 96, cy: 90, r: 46, seed: 3 },
    depth: { cx: 192, cy: 150, r: 33, seed: 7 },
    novelty: { cx: 296, cy: 60, r: 27, seed: 11 },
    dissent: { cx: 298, cy: 198, r: 35, seed: 19 },
    reach: { cx: 72, cy: 206, r: 29, seed: 23 }
  };

  function blob(cx, cy, r, seed, scale) {
    var n = 16, pts = [];
    for (var k = 0; k < n; k++) {
      var a = (Math.PI * 2 * k) / n;
      var wob = Math.sin(a * 2 + seed) * 0.5 + Math.sin(a * 3 + seed * 1.7) * 0.3 + Math.sin(a * 5 + seed * 0.6) * 0.2;
      var rr = r * scale * (1 + 0.17 * wob);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86]);
    }
    /* closed Catmull–Rom → cubic Bézier */
    var d = "M" + f(pts[0][0]) + " " + f(pts[0][1]);
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += "C" + f(p1[0] + (p2[0] - p0[0]) / 6) + " " + f(p1[1] + (p2[1] - p0[1]) / 6) + " " +
        f(p2[0] - (p3[0] - p1[0]) / 6) + " " + f(p2[1] - (p3[1] - p1[1]) / 6) + " " + f(p2[0]) + " " + f(p2[1]);
    }
    return d + "Z";
  }
  function f(x) { return Math.round(x * 10) / 10; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Clearing radius as a multiple of the island radius: 0 → 0.2 (buried),
   * 45 → ~1 (edges in mist), 65 → ~1.4 (clear), 100 → 2. */
  function clearScale(level) { return 0.2 + 1.8 * Math.max(0, Math.min(100, level)) / 100; }

  /* opts: { levels: {dim: 0–100}, prev: {dim: level} | null, acted: [dim],
   *         labels: {dim: name}, values: {dim: score}, aria, uid } */
  function render(opts) {
    var uid = opts.uid || "m";
    var dims = Object.keys(ISLANDS);
    var s = '<svg class="isle-map" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
    s += "<defs>";
    s += '<filter id="' + uid + '-fogtex" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="4"/>' +
      '<feColorMatrix values="0 0 0 0 0.96  0 0 0 0 0.94  0 0 0 0 0.9  0 0 0 -1.3 1.35"/></filter>';
    s += '<filter id="' + uid + '-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>';
    s += '<mask id="' + uid + '-clear" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="#fff"/><g filter="url(#' + uid + '-soft)">';
    dims.forEach(function (d) {
      var I = ISLANDS[d];
      var to = clearScale(opts.levels[d]);
      var from = opts.prev && opts.prev[d] != null ? clearScale(opts.prev[d]) : to;
      s += '<circle class="isle-clear" data-dim="' + d + '" data-to="' + f(to) + '" cx="' + I.cx + '" cy="' + I.cy + '" r="' + I.r +
        '" fill="#000" style="transform-origin:' + I.cx + "px " + I.cy + "px;transform:scale(" + f(from) + ')"/>';
    });
    s += "</g></mask></defs>";

    /* sea */
    s += '<rect class="isle-sea" width="' + W + '" height="' + H + '" rx="10"/>';
    for (var w = 0; w < 7; w++) {
      var y = 22 + w * 38, x = (w % 2) * 40 + 10;
      s += '<path class="isle-wave" d="M' + x + " " + y + "q8 -5 16 0t16 0M" + (x + 170) + " " + (y + 14) + 'q8 -5 16 0t16 0"/>';
    }
    /* the channel between the home waters and the opposite shore */
    s += '<path class="isle-channel" d="M232 262C246 222 248 176 266 150S318 118 352 122"/>';

    /* islands */
    dims.forEach(function (d) {
      var I = ISLANDS[d], lv = opts.levels[d];
      s += '<g class="isle" data-dim="' + d + '">';
      s += '<path class="isle-shallow" d="' + blob(I.cx, I.cy, I.r, I.seed, 1.2) + '"/>';
      s += '<path class="isle-land" d="' + blob(I.cx, I.cy, I.r, I.seed, 1) + '"/>';
      s += '<path class="isle-green" d="' + blob(I.cx + 2, I.cy - 1, I.r, I.seed + 2, 0.62) + '"/>';
      /* more lit → finer contour detail */
      if (lv >= 45) s += '<path class="isle-contour" d="' + blob(I.cx + 3, I.cy - 2, I.r, I.seed + 4, 0.4) + '"/>';
      if (lv >= 65) s += '<path class="isle-contour" d="' + blob(I.cx + 4, I.cy - 3, I.r, I.seed + 6, 0.22) + '"/>';
      if (lv >= 85) s += '<circle class="isle-peak" cx="' + (I.cx + 4) + '" cy="' + (I.cy - 3) + '" r="2.4"/>';
      s += "</g>";
    });

    /* fog: a flat veil plus a cloudy texture, both cut by the clearings */
    s += '<g mask="url(#' + uid + '-clear)" class="isle-fog">' +
      '<rect width="' + W + '" height="' + H + '" rx="10" class="isle-veil"/>' +
      '<rect width="' + W + '" height="' + H + '" rx="10" filter="url(#' + uid + '-fogtex)" class="isle-cloud"/></g>';

    /* flags for regions brightened this round, then labels above the fog */
    dims.forEach(function (d) {
      var I = ISLANDS[d];
      if ((opts.acted || []).indexOf(d) >= 0) {
        var fx = I.cx - 6, fy = I.cy - I.r * 0.55;
        s += '<g class="isle-flag"><path d="M' + fx + " " + (fy + 16) + "V" + fy + '"/><path class="isle-flag-cloth" d="M' + fx + " " + fy + "l12 4 -12 4z" + '"/></g>';
      }
    });
    dims.forEach(function (d) {
      var I = ISLANDS[d];
      var ly = I.cy + I.r * 0.86 + 15;
      s += '<text class="isle-label" x="' + I.cx + '" y="' + f(ly) + '" text-anchor="middle">' + esc(opts.labels[d]) + "</text>";
      s += '<text class="isle-value" x="' + I.cx + '" y="' + f(ly + 12) + '" text-anchor="middle">' + esc(opts.values[d]) + "</text>";
    });

    /* compass */
    s += '<g class="isle-compass" transform="translate(196 34)"><circle r="11"/><path d="M0 -15L3 0 0 15 -3 0Z"/><text y="-18" text-anchor="middle">N</text></g>';
    s += "</svg>";
    return s;
  }

  /* Play the brighten animation: clearings move from their rendered
   * (previous) scale to their target. Honors reduced-motion. */
  function animate(container) {
    var circles = container.querySelectorAll(".isle-clear");
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function go() {
      for (var i = 0; i < circles.length; i++) {
        circles[i].style.transform = "scale(" + circles[i].getAttribute("data-to") + ")";
      }
    }
    if (reduce || !root.requestAnimationFrame) { go(); return; }
    root.requestAnimationFrame(function () { root.requestAnimationFrame(go); });
  }

  root.INFOVORE_MAP = { render: render, animate: animate, clearScale: clearScale, ISLANDS: ISLANDS };
})(typeof self !== "undefined" ? self : this);
