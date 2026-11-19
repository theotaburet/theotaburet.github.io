// Interactive figure: the 4 lattices of JPEG blocks of the natural
// steganography embedding scheme. Each cell is an 8×8 block; hovering one
// reveals its reach, everything it depends on, transitively. The article
// (/posts/natural-steganography-jpeg/) shows the direct neighbourhood.
(function () {
  var root = document.getElementById("dct-grid");
  if (!root) return;

  var N = 8;
  // A figure, so riso inks rather than the site's one ink: the same four as
  // the article's lattices, defined in the stylesheet. White reads only on the
  // blue (4.7:1); on the pink, the green and the orange it falls to 3.1, 3.1
  // and 2.8:1, so they take the figures' dark ink.
  var COLORS = { A: "var(--riso-blue)", B: "var(--riso-pink)", C: "var(--riso-green)", D: "var(--riso-orange)" };
  var DARK = "var(--figure-dark-ink)";
  var INK = { A: "#fff", B: DARK, C: DARK, D: DARK };
  // Labels default to English; the French page overrides them with data-legend
  // (four entries, pipe separated), data-hint and data-label on the container.
  var LEGEND_TEXT = (
    root.dataset.legend ||
    "independent|depends on A|depends on A, B|depends on A, B, C"
  ).split("|");
  var LEGEND = ["A", "B", "C", "D"].map(function (k, i) {
    return [k, LEGEND_TEXT[i]];
  });
  // Each lattice may only depend on the ones before it in the A < B < C < D order.
  var PRECEDES = { A: "", B: "A", C: "AB", D: "ABC" };

  function typeAt(r, c) {
    if (r % 2 === 0) return c % 2 === 0 ? "A" : "C";
    return c % 2 === 0 ? "D" : "B";
  }

  // Transitive closure over the 8-neighbourhood. Terminates because the allowed
  // set strictly shrinks along A < B < C < D.
  function deps(r0, c0) {
    var out = {};
    var queue = [[r0, c0]];
    while (queue.length) {
      var cell = queue.pop();
      var allowed = PRECEDES[typeAt(cell[0], cell[1])];
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          var nr = cell[0] + dr;
          var nc = cell[1] + dc;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
          if (allowed.indexOf(typeAt(nr, nc)) === -1) continue;
          var key = nr + "," + nc;
          if (out[key]) continue;
          out[key] = true;
          queue.push([nr, nc]);
        }
      }
    }
    return out;
  }

  var style = document.createElement("style");
  style.textContent =
    "#dct-grid .dg-grid{display:grid;grid-template-columns:repeat(" + N + ",minmax(0,1fr));" +
    "gap:3px;max-width:360px;margin:0 auto}" +
    "#dct-grid .dg-cell{aspect-ratio:1;display:flex;align-items:center;justify-content:center;" +
    "font-weight:700;font-size:.8rem;border-radius:2px;cursor:pointer;" +
    "transition:opacity .15s,outline-color .15s;outline:2px solid transparent}" +
    "#dct-grid .dg-dim{opacity:.15}" +
    // Outlines the hovered cell against the *cell* colour, not the page, so it
    // stays visible on all four lattices in both themes.
    "#dct-grid .dg-active{outline-color:var(--heading-color,currentColor);outline-width:3px}" +
    "#dct-grid .dg-legend{display:flex;flex-wrap:wrap;gap:.25rem 1rem;justify-content:center;" +
    "margin-top:1rem;font-size:.85rem}" +
    "#dct-grid .dg-legend span{display:flex;align-items:center;gap:.4rem}" +
    "#dct-grid .dg-swatch{width:.85rem;height:.85rem;border-radius:2px;flex:none}" +
    "#dct-grid .dg-hint{text-align:center;font-size:.85rem;opacity:.7;margin-top:.75rem}";
  root.appendChild(style);

  var grid = document.createElement("div");
  grid.className = "dg-grid";
  // One picture to a screen reader, not 64 of them: the cells are only the
  // pattern, and the legend under it says in words what depends on what.
  grid.setAttribute("role", "img");
  grid.setAttribute(
    "aria-label",
    root.dataset.label ||
      "Eight by eight JPEG blocks split into four interleaved lattices: A and C alternate on odd rows, D and B on even rows."
  );
  var cells = [];

  for (var r = 0; r < N; r++) {
    for (var c = 0; c < N; c++) {
      var t = typeAt(r, c);
      var el = document.createElement("div");
      el.className = "dg-cell";
      el.style.backgroundColor = COLORS[t];
      el.style.color = INK[t];
      el.textContent = t;
      el.dataset.pos = r + "," + c;
      grid.appendChild(el);
      cells.push(el);
    }
  }

  function highlight(pos) {
    if (!pos) {
      cells.forEach(function (el) {
        el.classList.remove("dg-dim", "dg-active");
      });
      return;
    }
    var parts = pos.split(",");
    var set = deps(Number(parts[0]), Number(parts[1]));
    cells.forEach(function (el) {
      var isSelf = el.dataset.pos === pos;
      el.classList.toggle("dg-active", isSelf);
      el.classList.toggle("dg-dim", !isSelf && !set[el.dataset.pos]);
    });
  }

  grid.addEventListener("mouseover", function (e) {
    var el = e.target.closest(".dg-cell");
    if (el) highlight(el.dataset.pos);
  });
  grid.addEventListener("mouseleave", function () {
    highlight(null);
  });

  var hint = document.createElement("p");
  hint.className = "dg-hint";
  hint.textContent =
    root.dataset.hint || "Hover or tap a block to see its reach: everything it depends on, step by step.";

  var legend = document.createElement("div");
  legend.className = "dg-legend";
  LEGEND.forEach(function (entry) {
    var item = document.createElement("span");
    var sw = document.createElement("i");
    sw.className = "dg-swatch";
    sw.style.backgroundColor = COLORS[entry[0]];
    item.appendChild(sw);
    item.appendChild(document.createTextNode(entry[0] + ": " + entry[1]));
    legend.appendChild(item);
  });

  root.appendChild(grid);
  root.appendChild(hint);
  root.appendChild(legend);
})();
