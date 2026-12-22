// mindmap.js — builds the interactive mind map in section 6.
// data lives in one object, everything else is layout math.
// click a branch to unfold its leaves, click the center to open/close all,
// click the little grey "§n" on a branch to jump to that part of the page.
// written by Atharva Phadnis

(function () {
  "use strict";

  var host = document.getElementById("mindmapRoot");
  if (!host) return;

  /* ---------- the content ---------- */

  var COLORS = {
    indigo: "#5457d6",
    orange: "#e07b39",
    green:  "#1a9c6b",
    red:    "#d64545",
    yellow: "#e0a004",
    purple: "#9457d6"
  };

  var DATA = {
    center: "WHY DO WE DREAM ?",
    branches: [
      {
        title: "what is a dream?",
        ref: "\u00a71", href: "#question", color: COLORS.yellow,
        pos: [75, 22],
        leaves: ["a story your brain runs asleep", "4\u20136 dreams every night", "95% never survive till breakfast"]
      },
      {
        title: "sleep stages + REM",
        ref: "\u00a72", href: "#sleep", color: COLORS.indigo,
        pos: [25, 22],
        leaves: ["N1 \u2192 N2 \u2192 N3 \u2192 REM", "REM: eyes dart, body off", "discovered by accident, 1953"]
      },
      {
        title: "Frankenstein, 1816",
        ref: "\u00a73", href: "#frankenstein", color: COLORS.orange,
        pos: [80, 50],
        leaves: ["rainy summer, ghost-story bet", "a waking dream of the monster", "written down by breakfast"]
      },
      {
        title: "who writes the story?",
        ref: "\u00a74", href: "#who", color: COLORS.green,
        pos: [73, 78],
        leaves: ["memory janitor files the day", "flight simulator rehearses threats", "story machine spins REM noise"]
      },
      {
        title: "the night rhythm",
        ref: "\u00a75", href: "#lab", color: COLORS.purple,
        pos: [27, 78],
        leaves: ["one cycle \u2248 90 minutes", "REM grows every cycle", "late sleep = dream-rich"]
      },
      {
        title: "why dreams vanish",
        ref: "\u00a71", href: "#question", color: COLORS.red,
        pos: [20, 50],
        leaves: ["REM memory chemistry is low", "no replay while awake", "a journal catches them!"]
      }
    ]
  };

  /* ---------- helpers ---------- */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  // keep a percent coordinate inside the box so leaves never fall off the edge
  function clampPct(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  // leaf position: step outward from the center, fanned along the way.
  // mostly-horizontal branches (left/right of the map) get a vertical column
  // beside them, with the middle leaf pushed further out so it never sits on
  // top of the branch node itself.
  function leafPos(branch, i, count) {
    var dx = branch.pos[0] - 50;
    var dy = branch.pos[1] - 50;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var px = -uy, py = ux; // perpendicular direction
    var k = i - (count - 1) / 2; // -1, 0, +1
    var horizontal = Math.abs(ux) > 0.7;
    var out = horizontal ? (k === 0 ? 26 : 14) : (k === 0 ? 20 : 16);
    var perp = k * 13.5; // percent of container height between leaves
    return [
      clampPct(branch.pos[0] + ux * out + px * perp, 13, 87),
      clampPct(branch.pos[1] + uy * out + py * perp, 5, 95)
    ];
  }

  /* ---------- build the nodes ---------- */

  var svgNS = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "mm-links");
  host.appendChild(svg);

  var branchOpen = DATA.branches.map(function () { return false; });

  function makeNode(cls, html, x, y) {
    var n = el("div", "mm-node " + cls);
    n.innerHTML = html;
    n.style.left = x + "%";
    n.style.top = y + "%";
    n.style.opacity = "0";
    host.appendChild(n);
    return n;
  }

  var centerNode = makeNode("mm-center", DATA.center, 50, 50);

  var branchNodes = DATA.branches.map(function (b, i) {
    var node = makeNode("mm-branch",
      '<span class="mm-dot" style="background:' + b.color + '"></span>' +
      b.title +
      '<span class="mm-ref">' + b.ref + ' \u00b7 read \u2192</span>',
      b.pos[0], b.pos[1]);

    // the little grey ref acts as a link, the rest of the node folds leaves
    var ref = node.querySelector(".mm-ref");
    ref.addEventListener("click", function (e) {
      e.stopPropagation();
      window.location.hash = b.href;
    });

    node.addEventListener("click", function () {
      branchOpen[i] = !branchOpen[i];
      updateLeaves(i, true);
      drawLinks();
    });

    return node;
  });

  var leafNodes = DATA.branches.map(function (b, bi) {
    return b.leaves.map(function (text, li) {
      var p = leafPos(b, li, b.leaves.length);
      var node = makeNode("mm-leaf", text, p[0], p[1]);
      // leaves are not part of the entry fade; their visibility is
      // controlled purely by the mm-hidden class (inline opacity would win)
      node.style.opacity = "";
      node.style.transitionDelay = (li * 45) + "ms"; // little cascade when unfolding
      return node;
    });
  });

  // start folded — otherwise all 18 leaves would show at once
  DATA.branches.forEach(function (b, i) { updateLeaves(i, false); });

  // put each leaf group right after its branch in the DOM.
  // irrelevant on desktop (absolute positioning), but on phones the map is
  // normal flow, and leaves must sit under the branch they belong to.
  DATA.branches.forEach(function (b, bi) {
    var anchor = branchNodes[bi];
    leafNodes[bi].forEach(function (n) {
      anchor.insertAdjacentElement("afterend", n);
      anchor = n;
    });
  });

  function updateLeaves(bi, animate) {
    leafNodes[bi].forEach(function (node) {
      node.classList.toggle("mm-hidden", !branchOpen[bi]);
    });
  }

  /* ---------- the connector lines ---------- */

  // endpoints come from real rendered positions, so the lines follow the
  // actual boxes no matter what screen size you are on.
  function nodeAnchor(node) {
    var hb = host.getBoundingClientRect();
    var nb = node.getBoundingClientRect();
    return [nb.left - hb.left + nb.width / 2, nb.top - hb.top + nb.height / 2];
  }

  function curve(x1, y1, x2, y2, bend) {
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2;
    // push the control point sideways a bit so curves look hand drawn
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var px = -dy / len, py = dx / len;
    var k = 22 * (bend || 1);
    return "M " + x1 + " " + y1 + " Q " + (mx + px * k) + " " + (my + py * k) + " " + x2 + " " + y2;
  }

  // on narrow screens the css switches the map to a vertical tree and
  // hides the svg, so drawing lines there is pointless (and impossible,
  // the nodes are position:static in that mode)
  function isLinearMode() {
    return window.matchMedia("(max-width: 699px)").matches;
  }

  function drawLinks() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    if (isLinearMode()) return;

    var c = nodeAnchor(centerNode);

    DATA.branches.forEach(function (b, i) {
      var p = nodeAnchor(branchNodes[i]);
      var path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", curve(c[0], c[1], p[0], p[1], i % 2 ? 1 : -1));
      svg.appendChild(path);

      if (branchOpen[i]) {
        leafNodes[i].forEach(function (ln, li) {
          var lp = nodeAnchor(ln);
          var lp2 = document.createElementNS(svgNS, "path");
          lp2.setAttribute("d", curve(p[0], p[1], lp[0], lp[1], li % 2 ? -1 : 1));
          svg.appendChild(lp2);
        });
      }
    });
  }

  /* ---------- center node = open / close everything ---------- */

  var allOpen = false;
  centerNode.addEventListener("click", function () {
    allOpen = !allOpen;
    branchOpen = branchOpen.map(function () { return allOpen; });
    DATA.branches.forEach(function (b, i) { updateLeaves(i, true); });
    drawLinks();
    centerNode.textContent = allOpen ? "CLICK TO FOLD ALL" : DATA.center;
  });

  /* ---------- entry animation + redraw on resize ---------- */

  // measure first (nodes are in the DOM), then fade everything in one by one
  requestAnimationFrame(function () {
    drawLinks();
    var nodes = [centerNode].concat(branchNodes);
    nodes.forEach(function (n, i) {
      n.style.transitionDelay = (i * 70) + "ms";
    });
    requestAnimationFrame(function () {
      nodes.forEach(function (n) {
        n.style.opacity = "1";
        n.style.transitionDelay = "";
      });
    });
  });

  window.addEventListener("resize", drawLinks);

  // fonts/images can shift sizes slightly after first paint; one late redraw
  window.addEventListener("load", drawLinks);
})();
