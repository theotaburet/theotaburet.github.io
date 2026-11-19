// Headless check for the two canvas animations, which are otherwise only
// observable by watching the page for a few minutes.
//
//   node tools/animation-check.js
//
// Both scripts are run for real against a stub DOM and a fake clock. Nothing
// reaches inside them: the footer game is judged by what it draws (a
// completed line is drawn with its gaps closed, so those frames are the
// clears) and the field by how far its cells spread from one click.
var fs = require("fs");
var vm = require("vm");
var path = require("path");

var JS_DIR = path.join(__dirname, "..", "assets", "js");
var failures = [];

// The page the well is measured against: everything the sidebar leaves.
function host() {
  return {
    appendChild: function () {},
    querySelector: function () { return null; },
    getBoundingClientRect: function () { return { left: 0, top: 0, width: 1440 }; }
  };
}

// A dither tile: a canvas that only remembers what it was drawn in.
function tile() {
  var t = { width: 0, height: 0, fill: "" };
  var dots = 0;
  var g = {
    fillStyle: "",
    fillRect: function () {
      dots++;
      t.fill = g.fillStyle + "×" + dots;
    },
    // heat.js keeps one of these for its patterns and for reading colours.
    clearRect: function () {},
    getImageData: function () { return { data: [0, 0, 0, 0] }; },
    createPattern: function (img) { return { fill: img.fill }; }
  };
  t.getContext = function () { return g; };
  return t;
}

function stub(extra, view) {
  var frames = [];
  var handlers = {};
  var sent = []; // events the script fired at the rest of the page
  var win = {
    innerWidth: (view && view.w) || 1440,
    innerHeight: (view && view.h) || 900,
    devicePixelRatio: 1,
    scrollY: 0,
    matchMedia: function () {
      return { matches: false, addEventListener: function () {} };
    },
    requestAnimationFrame: function (fn) {
      frames.push(fn);
      return frames.length;
    },
    cancelAnimationFrame: function () {},
    addEventListener: function (type, fn) {
      (handlers[type] = handlers[type] || []).push(fn);
    },
    dispatchEvent: function (e) {
      sent.push(e);
      (handlers[e.type] || []).forEach(function (fn) { fn(e); });
      return true;
    },
    clearTimeout: function () {},
    setTimeout: function () {}
  };
  var doc = {
    hidden: false,
    body: { appendChild: function () {} },
    documentElement: {
      scrollHeight: 4000,
      getAttribute: function () { return null; },
      classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } }
    },
    // The first canvas asked for is the page's; heat.js then draws each band
    // of its dither once into a small one of its own (see tile()).
    createElement: function (tag) {
      if (tag === "canvas" && extra.made) return tile();
      if (tag === "canvas") extra.made = true;
      return extra.canvas;
    },
    getElementById: function () { return host(); },
    // The well hangs on the content column and measures itself against
    // #main-wrapper, so both lookups have to answer. The sidebar and the top
    // bar are not what is being judged here: they are simply not there.
    querySelector: function (sel) { return /^(#sidebar|\.topbar-switches|\.cv-print-photo)/.test(sel) ? null : host(); },
    // What a query finds: `all` names it by selector, when a test gives one.
    querySelectorAll: function (sel) { return extra.all ? extra.all(sel) : []; },
    // A range over a node's contents covers its text, which a stub node gives
    // as `text`; without one, the node's own boxes.
    createRange: function () {
      return {
        selectNodeContents: function (n) { this.n = n; },
        getClientRects: function () { return this.n.text || this.n.getClientRects(); }
      };
    },
    addEventListener: function () {}
  };
  var box = {
    window: win,
    document: doc,
    console: console,
    CustomEvent: function (type, init) {
      this.type = type;
      this.detail = init && init.detail;
    },
    MutationObserver: function () { return { observe: function () {} }; },
    // The stylesheet's tokens answer with their own names, so a test can say
    // which token a colour came from without repeating its value.
    getComputedStyle: function () { return { getPropertyValue: function (name) { return name; } }; },
    Path2D: function () { this.rects = []; this.rect = function (x, y, w, h) { this.rects.push([x, y, w, h]); }; },
    // The field's slow redraw while only the clouds move: one more frame.
    setTimeout: function (fn) { frames.push(function () { fn(); }); return 1; }
  };
  box.globalThis = box;
  vm.createContext(box);
  return { box: box, frames: frames, handlers: handlers, sent: sent };
}

function report(name, ok, detail) {
  console.log((ok ? "  ok   " : "  FAIL ") + name + " — " + detail);
  if (!ok) failures.push(name);
}

/* -- the footer well ------------------------------------------------------ */
(function () {
  console.log("footer well (assets/js/site.js)");
  var flashing = false;
  var ctx = {
    globalAlpha: 1,
    fillStyle: "",
    setTransform: function () {},
    save: function () {},
    restore: function () {},
    translate: function () {},
    clearRect: function () { flashing = false; },
    // A cleared line is the only thing drawn at the full 10px pitch; the
    // stack itself leaves a 1px gap.
    fillRect: function (x, y, w, h) { if (h === 10) flashing = true; }
  };
  var canvas = {
    className: "", width: 0, height: 0, style: {},
    setAttribute: function () {},
    addEventListener: function () {},
    getContext: function () { return ctx; },
    // 260px in from the left, part way down a long page: neither offset is a
    // whole number of cells, which is the case the alignment shift is for.
    getBoundingClientRect: function () { return { left: 263, top: 3814 }; }
  };
  var s = stub({ canvas: canvas });
  // What heat.js publishes before site.js runs: the grid, and its inks.
  s.box.window.field = { cell: 10, gap: 1, inks: function () { return ["ink", "pink", "hot"]; } };
  vm.runInContext(fs.readFileSync(path.join(JS_DIR, "site.js"), "utf8"), s.box);

  var now = 0;
  var clears = 0;
  var was = false;
  for (var i = 0; i < 36000 && s.frames.length; i++) { // 10 minutes at 60fps
    var fn = s.frames.shift();
    now += 16.7;
    fn(now);
    if (flashing && !was) clears++;
    was = flashing;
  }
  var perMin = clears / (now / 60000);
  report("lines clear", clears > 20, clears + " in " + (now / 60000).toFixed(0) +
    " min (" + perMin.toFixed(1) + "/min)");
  report("still playing at the end", s.frames.length > 0, "loop alive");
  // Nothing moved the pointer all that time: the ring and the faces' eyes
  // must not still be asking for frames. A loop that does keeps the display
  // pipeline awake at the screen's rate on a page nobody touches.
  var asking = s.frames.filter(function (f) { return f.name === "follow" || f.name === "look"; }).length;
  report("the pointer's ring and the faces sleep when nothing moves", asking === 0, asking + " of their frames still queued");

  // A line going out is the one thing that happens down there, so it says so
  // to the rest of the page rather than just blinking off.
  var sent = s.sent.filter(function (e) {
    return e.type === "field:pulse" && e.detail.shape === "line";
  });
  // A clear stays lit for a moment before it collapses, so the run can end
  // with one still in the air.
  report("a cleared line goes into the page", sent.length >= clears - 1,
    sent.length + " rows sent for " + clears + " clears");
})();

/* -- the background field ------------------------------------------------- */

// One field, wired to a stub canvas that reports what it draws and nothing
// else: how many cells are lit and how far they reach. `all` answers
// querySelectorAll, for the links, headings and faces the pointer can find.
function field(VW, VH, scroll, file, all) {
  var live = 0;
  var minX = 1e9;
  var maxX = -1e9;
  var minY = 1e9;
  var maxY = -1e9;
  // The four corners of the viewport, and whether a cell has ever landed on
  // one. Covering the screen means the corners: a round front whose bounding
  // box spans the viewport has only reached the middle of each side, so a box
  // test here would agree with the bug instead of catching it.
  var corners = [[0, 0], [VW - 10, 0], [0, VH - 10], [VW - 10, VH - 10]];
  var hit = [false, false, false, false];
  var cells = []; // every cell of the last frame, with its colour, for measuring part of it
  var jolts = 0; // frames the field was drawn shifted
  var offGrid = 0; // ...by something other than whole cells
  function lay(x, y, fill) {
    live++;
    cells.push({ x: x, y: y, fill: fill });
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    for (var c = 0; c < 4; c++) {
      if (Math.abs(x - corners[c][0]) <= 25 && Math.abs(y - corners[c][1]) <= 25) {
        hit[c] = true;
      }
    }
  }
  // heat.js paints the field with a shader, from a texture of the cells
  // under the screen: heat, tint, and whether a cloud may be there. The stub
  // takes the texture and plays the part of the shader that picks each
  // cell's band, recording every lit cell where it lies on the page, in its
  // ink and how many dots of it the band prints ("--pink×7", as a dither
  // tile names itself), so a band can still be told from another. The
  // clouds are not played: the stub page has no header, so there are none.
  var STEPS = [0.3, 0.46, 0.62, 0.78, 0.9];
  var DOTS = [3, 5, 7, 9];
  var uniforms = {};
  var texture = null;
  var gl = new Proxy({
    getShaderPrecisionFormat: function () { return { precision: 23 }; },
    getProgramParameter: function () { return true; },
    getUniformLocation: function (prog, name) { return name; },
    uniform1f: function (name, a) { uniforms[name] = [a]; },
    uniform2f: function (name, a, b) { uniforms[name] = [a, b]; },
    uniform4f: function (name, a, b, c, d) { uniforms[name] = [a, b, c, d]; },
    texSubImage2D: function (t, l, x, y, w, h, f, type, data) { texture = { w: w, h: h, data: data }; },
    drawArrays: function () {
      live = 0; minX = 1e9; maxX = -1e9; minY = 1e9; maxY = -1e9; cells = [];
      var jx = uniforms.uScroll[2], jy = uniforms.uScroll[3];
      if (jx || jy) jolts++;
      if (jx % 1 || jy % 1) offGrid++;
      var d = texture.data;
      for (var t = 0; t < texture.h; t++) {
        for (var c = 0; c < texture.w; c++) {
          var o = (t * texture.w + c) * 4;
          var v = d[o] / 255;
          if (v < STEPS[0]) continue;
          var band = 0;
          while (band < 4 && v >= STEPS[band + 1]) band++;
          var ink = d[o + 1] ? ["--pink", "--pink-text"] : ["--field-ink", "--ink-deep"];
          lay(c * 10, t * 10, band < 3 ? ink[0] + "×" + DOTS[band] : ink[band - 3]);
        }
      }
    }
  }, {
    get: function (o, k) { return k in o ? o[k] : function () { return {}; }; }
  });
  var canvas = {
    id: "", style: {}, width: 0, height: 0,
    setAttribute: function () {},
    addEventListener: function () {},
    getContext: function () { return gl; }
  };
  var s = stub({ canvas: canvas, all: all }, { w: VW, h: VH });
  s.box.window.scrollY = scroll || 0;
  vm.runInContext(fs.readFileSync(path.join(JS_DIR, file || "heat.js"), "utf8"), s.box);

  var now = 0;
  return {
    run: function (ms) {
      var until = now + ms;
      while (now < until && s.frames.length) {
        var fn = s.frames.shift();
        now += 16.7;
        fn(now);
      }
    },
    fire: function (type, e) {
      (s.handlers[type] || []).forEach(function (fn) { fn(e); });
    },
    seen: function () {
      return { live: live, minX: minX, maxX: maxX, minY: minY, maxY: maxY, jolts: jolts, offGrid: offGrid };
    },
    corners: function () {
      return hit.filter(Boolean).length;
    },
    scroll: function (y) { s.box.window.scrollY = y; },
    // How deep the lit cells run inside one horizontal band of the screen.
    // A band the click's front has not reached yet holds only what was drawn
    // into it, so this measures that shape and nothing else.
    band: function (y0, y1) {
      var ys = cells.map(function (c) { return c.y; }).filter(function (y) { return y >= y0 && y <= y1; });
      if (!ys.length) return 0;
      return Math.max.apply(null, ys) - Math.min.apply(null, ys) + 10;
    },
    // Where the cells inside a box are not the given colour, as one string.
    odd: function (x0, y0, x1, y1, fill) {
      return cells.filter(function (c) {
        return c.x >= x0 && c.x < x1 && c.y >= y0 && c.y < y1 && c.fill !== fill;
      }).map(function (c) { return c.x + "," + c.y; }).sort().join(" ");
    },
    // The lit cells inside a box, by colour.
    inside: function (x0, y0, x1, y1) {
      var n = { all: 0 };
      cells.forEach(function (c) {
        if (c.x < x0 || c.x >= x1 || c.y < y0 || c.y >= y1) return;
        n.all++;
        n[c.fill] = (n[c.fill] || 0) + 1;
      });
      return n;
    },
    at: function () { return now; }
  };
}

/* -- the heat field -------------------------------------------------------- */
(function () {
  console.log("heat field (assets/js/heat.js)");

  // The whole click is one number, how long it was held. Seen a moment after
  // letting go, a tap has to be a patch and a full charge most of the screen;
  // and once everything has cooled the screen has to be paper again, because
  // that is also when the loop is allowed to go to sleep.
  function held(ms) {
    var f = field(1440, 900, 0, "heat.js");
    f.run(100);
    f.fire("pointerdown", { clientX: 720, clientY: 450, button: 0, target: null });
    f.run(ms);
    f.fire("pointerup", {});
    f.run(60);
    var lit = f.seen().live;
    f.run(6000);
    var v = f.seen();
    return { lit: lit, left: v.live, jolts: v.jolts, offGrid: v.offGrid };
  }

  var tap = held(50);
  var full = held(2200);
  var screen = 145 * 92;
  report("a tap is a patch", tap.lit > 100 && tap.lit < screen * 0.2, tap.lit + " of " + screen + " cells");
  report("a full charge is the screen", full.lit > screen * 0.8, full.lit + " of " + screen + " cells");
  report("a blast shakes the ground by whole cells", full.jolts > 0 && full.offGrid === 0, full.jolts + " jolts, " + full.offGrid + " off the grid");
  report("both cool back to paper", tap.left === 0 && full.left === 0, tap.left + " and " + full.left + " cells left");

  // A right click never gets its pointerup; it must not start a charge.
  var f = field(1440, 900, 0, "heat.js");
  f.run(100);
  f.fire("pointerdown", { clientX: 720, clientY: 450, button: 2, target: null });
  f.run(3000);
  report("a right click charges nothing", f.seen().live === 0, f.seen().live + " cells");

  // A blast goes round the copy: a block of text in the middle of the screen
  // stays paper under a full charge let go beside it.
  var COPY = { left: 400, top: 300, right: 1000, bottom: 600, height: 300 };
  var b = field(1440, 900, 0, "heat.js", function (sel) {
    return /content > \*/.test(sel) ? [{ getBoundingClientRect: function () { return COPY; } }] : [];
  });
  b.run(100);
  b.fire("pointerdown", { clientX: 200, clientY: 450, button: 0, target: null });
  b.run(2200);
  b.fire("pointerup", {});
  b.run(60);
  var under = b.inside(COPY.left, COPY.top, COPY.right, COPY.bottom).all;
  report("a blast leaves the copy alone", under === 0 && b.seen().live > screen * 0.5,
    under + " cells under the copy, " + b.seen().live + " lit round it");

  // ...and the copy below the screen too: a blast runs on past the bottom of
  // the screen, and what it leaves there must not be under the text you then
  // scroll down to.
  var BELOW = { left: 400, top: 1200, right: 1000, bottom: 1500, height: 300 };
  var d = field(1440, 900, 0, "heat.js", function (sel) {
    return /content > \*/.test(sel) ? [{ getBoundingClientRect: function () { return BELOW; } }] : [];
  });
  d.run(100);
  d.fire("pointerdown", { clientX: 720, clientY: 450, button: 0, target: null });
  d.run(2200);
  d.fire("pointerup", {});
  d.run(600);
  d.scroll(900);
  d.run(17);
  var hidden = d.inside(BELOW.left, BELOW.top - 900, BELOW.right, BELOW.bottom - 900).all;
  report("nor the copy below the screen", hidden === 0 && d.seen().live > 0,
    hidden + " cells under it once scrolled to, " + d.seen().live + " lit round it");

  // Embers belong to the page, not the window: scroll, and they go with the paper.
  var g = field(1440, 900, 0, "heat.js");
  g.run(100);
  g.fire("field:pulse", { detail: { shape: "line", x: 720, y: 450, w: 100 } });
  g.run(17);
  var before = g.seen().minY;
  g.scroll(300);
  g.run(17);
  report("an ember scrolls with the page", before === 450 && g.seen().minY === 150, before + "px, then " + g.seen().minY + "px after scrolling 300px");

  // What a query finds, by selector: the links the pointer aims at, the
  // headings, the faces.
  function only(re, list) {
    return function (sel) { return re.test(sel) ? list : []; };
  }
  var nowhere = { closest: function () { return null; } };

  // A face fills in as the pointer comes near it, in its own colour: nothing
  // from across the page, a patch in the middle from a little way off, and
  // the face's disc, thirteen squares across, with the pointer on it.
  var B_BAND = "--pink×7"; // band B in heat.js, in the pink a face fills with: 7 dots in 9
  var FACE_BOX = { left: 655, top: 385, right: 785, bottom: 515, width: 130, height: 130 };
  var FACE = {
    getAttribute: function () { return "happy"; },
    getBoundingClientRect: function () { return FACE_BOX; },
    classList: { toggle: function () {} }
  };
  function near(dx, then) {
    var f = field(1440, 900, 0, "heat.js", only(/smiley/, [FACE]));
    f.run(100);
    f.fire("pointermove", { clientX: 720 + dx, clientY: 450, target: nowhere });
    f.run(300);
    if (!then) return f.inside(655, 385, 785, 515);
    var odd = f.odd(655, 385, 785, 515, B_BAND);
    f.run(then);
    return [odd, f.odd(655, 385, 785, 515, B_BAND)];
  }
  var far = near(320);
  var off = near(140);
  var on = near(20);
  // One flat colour, with a few squares twinkling in the others: which ones
  // changes as you watch, as on craft.wild.as. A grain fixed to the squares
  // reads as a stain.
  var twinkle = near(20, 300);
  report("a face stays paper with the pointer across the page", far.all === 0, far.all + " cells lit");
  report("it starts filling in as the pointer comes near", off.all > 0 && off.all < on.all, off.all + " cells, then " + on.all + " on it");
  report("in its own colour", on[B_BAND] > on.all * 0.8 && on.all > 110 && on.all < 150,
    (on[B_BAND] || 0) + " of " + on.all + " cells in band B");
  report("a few squares of it twinkle", twinkle[0] && twinkle[1] && twinkle[0] !== twinkle[1],
    "the odd squares were " + (twinkle[0] || "none") + ", then " + (twinkle[1] || "none"));

  // The arrow. A link 100px above the pointer: the pointer's own blob stays
  // within about 40px of it, so whatever is lit in the gap is the arrow. With
  // no link there, or with the pointer on the link, the gap stays paper.
  var BOX = { left: 700, top: 400, right: 800, bottom: 420, height: 20 };
  var LINK = {
    getClientRects: function () { return [BOX]; },
    getBoundingClientRect: function () { return BOX; }
  };
  function aimed(all, onIt, x) {
    var f = field(1440, 900, 0, "heat.js", all);
    f.run(100);
    f.fire("pointermove", { clientX: x || 750, clientY: 520, target: { closest: function () { return onIt; } } });
    f.run(300);
    return f.band(425, 470);
  }
  var links = only(/project-card/, [LINK]);
  var toward = aimed(links, null);
  report("near a link the pointer grows an arrow to it", toward >= 40, toward + "px of the gap lit");
  report("with no link near, no arrow", aimed(only(/x^/, []), null) === 0, aimed(only(/x^/, []), null) + "px lit");
  report("on the link itself, no arrow", aimed(links, {}) === 0, aimed(links, {}) + "px lit");

  // A heading is as wide as the column and its words are not: the arrow goes
  // to the words. Under them it points; under the empty end of the line,
  // 200px past them, it does not.
  var HEADING = {
    text: [BOX],
    getClientRects: function () { return [{ left: 300, top: 400, right: 1100, bottom: 420, height: 20 }]; }
  };
  var heads = only(/h2/, [HEADING]);
  var up = aimed(heads, null);
  report("near a heading the pointer grows an arrow to it", up >= 40, up + "px of the gap lit");
  report("aimed at its words, not the width of the column", aimed(heads, null, 1000) === 0, aimed(heads, null, 1000) + "px lit past them");

})();

if (failures.length) {
  console.error("\n" + failures.length + " failed: " + failures.join(", "));
  process.exit(1);
}
console.log("\nall good");
