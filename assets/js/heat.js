// Site-wide background: a heat field on the graph paper.
//
// Every cell of the grid holds a temperature between 0 and 1 and is painted
// in the colour of the band that temperature falls in. So whatever adds heat
// is drawn in the same four lattice colours, and whatever cools runs back down
// through them in order, D B C A, before it goes out.
//
// Three things add heat. The header carries a slow field of clouds that thins
// out raggedly below it. The pointer leaves a short trail; near a link or a
// heading it grows an arrow pointing the rest of the way, and near one of the
// faces on the About page it is drawn in and colours the face. A press charges for
// as long as it is held and lets go as a ring: a tap is a ripple, two seconds
// is the whole screen.
(function () {
  // One ink, as on a cyanotype or a one-drum riso print: a band is how many
  // dots of it a cell holds, out of 9, laid in a 3×3 ordered dither. A, C, B
  // and D are the bands coolest first. Past D (the middle of the pointer, the
  // first frames of a blast) the ink goes solid and deeper.
  //
  // The site's second drum, pink, prints the clouds and where the field
  // answers something the pointer is on: the arrow to a link, a face filling
  // in, the shapes the rest of the page asks for (field:pulse). The trail and
  // a blast stay blue, and so does any cell they heat over a pink one. The
  // clouds alone go through all nine steps of the dither, 1 dot to 9, so they
  // can fade out near the copy without dropping straight to A (owner,
  // 2026-11-19).
  //
  // Every colour comes from the stylesheet, per theme: --field-ink and
  // --ink-deep, --pink and --pink-text, and --paper-line for the grid.
  var DOTS = [3, 5, 7, 9]; // A, C, B, D
  var BAYER = [0, 7, 3, 6, 5, 2, 4, 1, 8]; // the 3×3 dither matrix, row by row
  // With nothing but the clouds moving, the field redraws this many times a
  // second instead of sixty. The GPU paints them, so this costs little, and
  // each square changes when its own cloud does instead of all of them at
  // once five times a second, which read as a stutter (owner, 2026-11-19).
  // Anything the visitor does (pointer, press, blast) runs at the screen's
  // rate until it has cooled. On a touch screen (likely a phone, maybe a
  // cheap one) they hold still.
  var WEATHER_FPS = window.matchMedia("(pointer: coarse)").matches ? 0 : 30;
  // Where each colour starts, coolest first. Under the first a cell is paper.
  var STEPS = [0.3, 0.46, 0.62, 0.78, 0.9];
  var CELL = 10; // grid pitch, CSS px
  var GAP = 1; // leaves a hairline of paper showing between cells
  // The only copy of the grid: site.js lays the footer well on it, and paints
  // its blocks in the field's inks, plain: the field ink, the pink, and the
  // pink's text shade.
  window.field = { cell: CELL, gap: GAP, inks: function () { return screens().solid; } };
  var BRUSH = 4.2; // the pointer's blob: sigma of a gaussian, in cells
  var IDLE = 1500; // ms a resting pointer keeps its blob
  var FULL = 2200; // ms of holding that make a full charge
  var COOL = 0.878; // what a cell keeps of its heat over one 60Hz frame
  var RING = 1500; // ms a ring lives
  var INTRO = 1600; // ms the header takes to scatter in
  var BAND = 0.3; // how far under the header the clouds stay whole, in screens
  var FADE = 0.35; // and how much further they take to thin out to nothing
  // The rest of the clouds' tuning, by eye. CLOUD is how much heat they add:
  // 1 as built, less prints them in fewer dots. Round each block of copy they
  // leave paper CLEAR px to the sides and CLEAR_Y above and below, and MARGIN
  // px further; then they come back over SPAN px, palest dots first, losing
  // up to TAKE of their heat. A blast keeps out of where the copy takes more
  // than WALL of a cloud.
  var CLOUD = 1;
  var CLEAR = 14;
  var CLEAR_Y = 10;
  var MARGIN = 16;
  var SPAN = 120;
  var TAKE = 0.9;
  var WALL = 0.8;
  var EMBER = 0.82; // what a ring leaves behind it: D, held, then let go
  var BLOCK = 6; // px, the squares the headline is decoded in
  var READ = 1150; // ms the decode takes to cross the headline
  var LEAD = 0.16; // share of the headline that is noise ahead of the front
  var SKIP = "a, button, input, textarea, select, summary, label, .footer-blocks, [data-quiet]";
  // A figure read by hovering it: the field keeps out from under it.
  var QUIET = "[data-quiet]";
  // What the pointer points at when it comes near: links in the copy and the
  // project cards, not the lightbox link the theme wraps round every picture;
  // and the headings.
  var AIM = ".content a:not(.img-link), .project-card";
  var HEAD = ".content h2, .content h3";
  var NEAR = 140; // px from a target's edge where the trail turns into an arrow
  var SHAFT = 0.5; // the arrow's heat: C, with the spot running down it past D
  var MOOD = { happy: 0.7, sad: 0.38 }; // each face's colour: B, and A
  var LEVELS = [0.38, 0.54, 0.7, 0.84]; // the middle of each band, A C B D, for a face's twinkle

  var canvas = document.createElement("canvas");
  canvas.id = "field";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  // The field is painted by the GPU. Each frame the cells of the page under
  // the screen go up as a small texture (their heat, their tint, whether a
  // cloud may be there) and one shader paints every pixel from it: the
  // graph paper, the dither, and the clouds, which are worked out there and
  // nowhere else. Without WebGL there is no field and the stylesheet draws
  // the graph paper itself (html.no-field).
  var gl = null;
  var u = {}; // the shader's uniforms, by name
  var cells = null; // the texture's bytes, four a cell
  var texRows = 0;
  // A 2D context of its own, for reading the stylesheet's colours as numbers.
  var pad = document.createElement("canvas").getContext("2d");
  var width = 0;
  var height = 0;
  var cols = 0;
  var rows = 0;
  var heat = null; // per cell of the PAGE: an ember stays in its square when the page scrolls
  var hold = null; // ms a cell is kept from cooling
  var tint = null; // 1 where a cell's heat is printed in the pink
  var veil = null; // how much of a cloud the copy takes from a cell, 0 to 255
  var gone = null; // ms a cell keeps its cloud out, blown away by a front
  var live = false; // any heat left anywhere
  var raf = 0;
  var now = 0; // the last frame's clock; events in between read it slightly stale
  var began = -1;
  var seed = Math.random() * 1000;
  var waves = [];
  var shake = 0;
  var jx = 0; // the jolt, in whole cells, so the field never leaves its grid
  var jy = 0;
  var pageH = 0; // the page height the arrays were sized for
  var press = null; // {x, y, t0} while the button is down
  var px = -1; // the pointer, and where its trail has got to
  var py = -1;
  var fx = -1;
  var fy = -1;
  var idle = IDLE;
  var over = false; // the pointer is on something SKIP names
  var foot = 0; // page y where the header ends; 0 on a page without one
  // A heading is as wide as the column and its words are not, so it is aimed
  // at by a range round its contents, which has the same line boxes a link does.
  var aims = [].slice.call(document.querySelectorAll(AIM)).concat(
    [].map.call(document.querySelectorAll(HEAD), function (h) {
      var words = document.createRange();
      words.selectNodeContents(h);
      return words;
    })
  );
  var faces = [].slice.call(document.querySelectorAll(".smiley"));

  var lede = document.querySelector(".lede");
  var title = document.querySelector(".lede h1");
  var keepOut = document.querySelectorAll(".content > *");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var paused = document.documentElement.classList.contains("motion-paused");
  // Reduced motion, or the pause button in the sidebar (site.js): either way
  // the field holds still. A getter, so every check below hears about both.
  var still = {
    get matches() {
      return reduce.matches || paused;
    }
  };
  var scheme = window.matchMedia("(prefers-color-scheme: dark)");

  // Chirpy writes data-bs-theme on <html> only once the visitor picks a mode;
  // before that the system preference is what applies.
  function dark() {
    var set = document.documentElement.getAttribute("data-bs-theme");
    return set ? set === "dark" : scheme.matches;
  }

  function build() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    // One canvas pixel per CSS pixel, whatever the screen: everything drawn
    // is whole squares on a 10px grid, which the CSS scales up unblurred
    // (image-rendering: pixelated). A Retina screen has a quarter of the
    // pixels to fill, a 3× phone a ninth.
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    cols = Math.ceil(width / CELL) + 1;
    pageH = Math.max(height, document.documentElement.scrollHeight);
    rows = Math.ceil(pageH / CELL) + 2;
    heat = new Float32Array(cols * rows);
    hold = new Float32Array(cols * rows);
    tint = new Uint8Array(cols * rows);
    gone = new Float32Array(cols * rows);
    veil = new Uint8Array(cols * rows);
    // The texture holds the rows draw() can reach, from the first one the
    // screen cuts to the one just past its bottom edge.
    texRows = Math.ceil(height / CELL) + 2;
    cells = new Uint8ClampedArray(cols * texRows * 4);
    gl.viewport(0, 0, width, height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, texRows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    live = false;
    measure();
  }

  // The usual one-line shader hash: the same cell always gets the same number,
  // which is what keeps a ragged edge from boiling.
  function hash(c, r) {
    var n = Math.sin(c * 127.1 + r * 311.7 + seed * 0.13) * 43758.5453;
    return n - Math.floor(n);
  }

  // A gaussian of heat at a point of the screen, laid on the page under it.
  // Everything round on this page is one of these: the pointer, the charge,
  // the flash. A click's (blast) leaves the text alone, as the clouds do.
  function stamp(x, y, amount, sigma, blast) {
    var cx = x / CELL;
    var cy = (y + window.scrollY) / CELL;
    var reach = Math.ceil(sigma * 2.6);
    var inv = 1 / (2 * sigma * sigma);
    var r0 = Math.max(0, Math.floor(cy - reach));
    var r1 = Math.min(rows - 1, Math.ceil(cy + reach));
    var c0 = Math.max(0, Math.floor(cx - reach));
    var c1 = Math.min(cols - 1, Math.ceil(cx + reach));
    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        var dx = c + 0.5 - cx;
        var dy = r + 0.5 - cy;
        var g = amount * Math.exp(-(dx * dx + dy * dy) * inv);
        if (g < 0.02 || (blast && shielded(c, r))) continue;
        var i = r * cols + c;
        heat[i] = Math.min(1, heat[i] + g);
        tint[i] = 0;
      }
    }
    live = true;
  }

  // Stamped along the path rather than at its end, so a fast flick is a
  // stroke and not two dots. Half the size once it is over the text.
  function follow(dt) {
    if (fx < 0) {
      fx = px;
      fy = py;
    }
    var dx = px - fx;
    var dy = py - fy;
    var n = Math.max(1, Math.min(48, Math.round(Math.sqrt(dx * dx + dy * dy) / (CELL * 0.8))));
    var size = py + window.scrollY > foot ? BRUSH / 2 : BRUSH;
    for (var k = 1; k <= n; k++) {
      stamp(fx + (dx * k) / n, fy + (dy * k) / n, (0.16 * dt) / 16.7, size);
    }
    fx = px;
    fy = py;
  }

  // Near a face the pointer is drawn into it: the blob slides toward the middle
  // and shrinks while the face fills in from there, in its own colour, the
  // whole of it once the pointer is on it. Like a hover it lasts as long as
  // the pointer stays; a click heats it past its colour and it cools back.
  // Says whether there was a face near, because then this is the trail.
  function pull(dt) {
    var near = 0;
    var face = null;
    for (var k = 0; k < faces.length && px >= 0; k++) {
      var b = faces[k].getBoundingClientRect();
      if (!b.width) continue;
      var x = b.left + b.width / 2;
      var y = b.top + b.height / 2;
      var p = 1 - Math.sqrt((px - x) * (px - x) + (py - y) * (py - y)) / (b.width * 1.9);
      if (p > near) {
        near = p;
        face = { el: faces[k], x: x, y: y, w: b.width, v: MOOD[faces[k].getAttribute("data-mood")] || EMBER };
      }
    }
    var e = near * near * (3 - 2 * near); // eased: slow to take hold, slow to finish
    var r = near > 0.16 ? Math.round(((face.w * 0.46) / CELL) * e) : -1; // in squares
    // Once the colour is under the eyes and the mouth, the ink has to be the
    // dark one: the dark theme's pale ink vanishes on these bands.
    for (k = 0; k < faces.length; k++) faces[k].classList.toggle("lit", !!face && faces[k] === face.el && r >= 4);
    if (!face) return false;
    if (idle < IDLE && e < 0.82) {
      var size = py + window.scrollY > foot ? BRUSH / 2 : BRUSH;
      stamp(px + (face.x - px) * e, py + (face.y - py) * e, (0.16 * dt) / 16.7, size * (1 - 0.5 * e));
    }
    // Round the middle square of the face, which site.js keeps on the
    // lattice: one flat colour, with a square in eight or so twinkling in
    // any of the four, a different few every 140ms. Set rather than added
    // to, or a twinkle would stay lit; but not over anything hotter than an
    // ember, so a click still heats the face, and its embers stay a moment.
    var cx = Math.floor(face.x / CELL);
    var cy = Math.floor((face.y + window.scrollY) / CELL);
    var tick = Math.floor(now / 140);
    for (var j = -r; j <= r; j++) {
      for (var i = -r; i <= r; i++) {
        var c = cx + i;
        var row = cy + j;
        if (i * i + j * j > r * r + r || c < 0 || row < 0 || c >= cols || row >= rows) continue;
        var n = row * cols + c;
        if (heat[n] >= EMBER) continue;
        heat[n] = hash(c + tick * 2.1, row - tick * 1.3) < 0.16 ? LEVELS[(hash(c * 1.7, row + tick) * 4) | 0] : face.v;
        tint[n] = 1;
      }
    }
    live = true;
    return true;
  }


  // Near a link and not on it, the trail grows an arrow from the pointer to
  // the nearest edge of it, with a hot spot running down the shaft to the tip.
  // It is set straight into the cells, not stamped: a line one square wide,
  // the same at any frame rate, that cools like the rest the moment it is no
  // longer drawn. On the link itself the pointer's ring has already opened.
  // Says whether it drew, because while it does the arrow is the trail.
  function point() {
    if (over) return false;
    var best = NEAR;
    var tx = 0;
    var ty = 0;
    for (var k = 0; k < aims.length; k++) {
      // Line by line: a link that wraps is two boxes, and the gap between
      // them is not the link.
      var boxes = aims[k].getClientRects();
      for (var j = 0; j < boxes.length; j++) {
        var b = boxes[j];
        var nx = Math.max(b.left, Math.min(px, b.right));
        var ny = Math.max(b.top, Math.min(py, b.bottom));
        var d = Math.sqrt((nx - px) * (nx - px) + (ny - py) * (ny - py));
        if (d < best) {
          best = d;
          tx = nx;
          ty = ny;
        }
      }
    }
    if (best < CELL || best >= NEAR) return false;
    var ux = (tx - px) / best;
    var uy = (ty - py) / best;
    var hx = tx - ux * CELL; // the tip, a square short of the link
    var hy = ty - uy * CELL;
    // Never shorter than reads as an arrow: close in, the tail reaches back
    // past the pointer instead.
    var len = Math.max(best - CELL, CELL * 6);
    var run = (now % 900) / 900; // the hot spot, 0 at the tail and 1 at the tip
    function lay(x0, y0, dx, dy, n, f0, f1) {
      for (var i = 0; i <= n; i++) {
        var s = i / n;
        var f = f0 + (f1 - f0) * s;
        var glow = Math.exp(-(f - run) * (f - run) * 9);
        mark(
          Math.floor((x0 + dx * s) / CELL),
          Math.floor((y0 + dy * s + window.scrollY) / CELL),
          SHAFT + 0.45 * glow,
          0,
          true
        );
      }
    }
    var steps = Math.ceil((len / CELL) * 2);
    lay(hx - ux * len, hy - uy * len, ux * len, uy * len, steps, 0, 1);
    // The barbs, swept back from the tip and lit as the tip is.
    var barb = CELL * 3.5;
    for (var side = -1; side <= 1; side += 2) {
      var bx = -ux * 0.8 + side * uy * 0.6; // -u turned by about 37 degrees
      var by = -uy * 0.8 - side * ux * 0.6;
      lay(hx, hy, bx * barb, by * barb, 7, 1, 1);
    }
    live = true;
    return true;
  }

  // Time is stamped by the first frame that sees the ring, not by the event
  // that asked for it: the loop sleeps when the page is quiet, and an event
  // that arrives then would be reading a clock that stopped a minute ago.
  function ring(x, y, power) {
    waves.push({ x: x, y: y + window.scrollY, power: power, t0: -1, R: 0 });
  }

  // Rings are not objects moving through the field, they are heat like
  // everything else: each frame the ring writes itself where it has got to and
  // the cooling erases where it was. Under the header it leaves embers, held
  // for a moment each and let go one by one, so the page keeps the shape of
  // the blast after the blast has left. How many depends on how strong the
  // ring still is: a tap leaves a dither that is gone a hand's width out, a
  // full charge leaves the screen solid. They are laid over everything the
  // ring crossed since the last frame and not just where it stands now, or a
  // slow frame leaves dark hoops where the ring was never seen.
  function ripple() {
    var speed = (Math.sqrt(width * width + height * height) * 1.7) / 1000; // px a ms
    for (var k = waves.length - 1; k >= 0; k--) {
      var w = waves[k];
      if (w.t0 < 0) w.t0 = now;
      var t = (now - w.t0) / RING;
      if (t >= 1) {
        waves.splice(k, 1);
        continue;
      }
      var R = (now - w.t0) * speed;
      var thick = CELL * 5.5 * w.power;
      var amp = (1 - t) * 1.2 * w.power;
      var inv = 1 / (2 * thick * thick);
      var odds = amp * amp * 1.2 - 0.1; // a tap: one cell in ten. Half a second: most of them
      // Only the rows the ring can reach: the page is several screens tall.
      var r0 = Math.max(0, Math.floor((w.y - R - 3 * thick) / CELL));
      var r1 = Math.min(rows - 1, Math.ceil((w.y + R + 3 * thick) / CELL));
      for (var r = r0; r <= r1; r++) {
        var dy = (r + 0.5) * CELL - w.y;
        for (var c = 0; c < cols; c++) {
          var dx = (c + 0.5) * CELL - w.x;
          var d = Math.sqrt(dx * dx + dy * dy);
          var i = r * cols + c;
          var swept = d > w.R - thick && d < R + thick;
          // What the front runs over is blown out of the clouds for a while.
          if (swept && amp > 0.2) gone[i] = 300 + hash(c + 2.2, r + 7.7) * 1200;
          var off = d - R;
          var near = off < 3 * thick && off > -3 * thick;
          // The blast goes round the text, not through it.
          if (!(swept || near) || shielded(c, r)) continue;
          if (
            swept &&
            hold[i] <= 0 &&
            (r + 0.5) * CELL > foot &&
            hash(c + 0.5, r + 0.5) < odds
          ) {
            hold[i] = 350 + hash(c, r) * 1650;
            if (heat[i] < EMBER) heat[i] = EMBER;
            tint[i] = 0;
          }
          if (!near) continue;
          var g = amp * Math.exp(-off * off * inv);
          if (g > heat[i]) {
            heat[i] = g > 1 ? 1 : g;
            tint[i] = 0;
          }
        }
      }
      w.R = R;
      live = true;
    }
  }

  function cool(dt) {
    var keep = Math.pow(COOL, dt / 16.7);
    live = false;
    for (var i = 0; i < heat.length; i++) {
      if (gone[i] > 0) {
        gone[i] -= dt;
        live = true;
      }
      if (hold[i] > 0) {
        // Held at D, not at whatever it was: an ember caught in the flash
        // would otherwise keep the flash up for two seconds.
        hold[i] -= dt;
        if (heat[i] > EMBER) heat[i] = Math.max(EMBER, heat[i] * keep);
        live = true;
      } else if (heat[i] > 0) {
        heat[i] *= keep;
        if (heat[i] < 0.003) heat[i] = tint[i] = 0;
        else live = true;
      }
    }
  }

  // The ground jumps by whole squares and the paper stays put, so a blast
  // never knocks a cell off its grid. The page in front of it stays put too:
  // text that jumps is a fault, the ground under it jumping is a blast.
  function tremble(dt) {
    if (shake > 0.01) {
      shake *= Math.pow(0.9, dt / 16.7);
      jx = Math.round((Math.random() - 0.5) * shake * 3);
      jy = Math.round((Math.random() - 0.5) * shake * 3);
    } else {
      shake = jx = jy = 0;
    }
  }

  // The header is an opaque band and the text starts right under it, so the
  // clouds live where the first paragraphs are. Round every block of copy
  // they fade out, and they are whole again a dozen squares away: the gutter,
  // the gaps. A click's blast steps aside too; the pointer is over in a
  // second and goes wherever it lands, text or not.
  // How much of a cloud the copy takes from each cell of the page, worked
  // out for the whole page at once and kept until the layout changes (build,
  // a resize, the column reflowing). Clouds and blasts read it, so a blast
  // that runs on past the bottom of the screen leaves nothing under the text
  // further down, and scrolling measures nothing. A little noise on each
  // square keeps the fade from drawing rings round the copy.
  function measure() {
    var sy = window.scrollY;
    var box = lede && lede.getBoundingClientRect();
    foot = box && box.height ? box.bottom + sy : 0;
    if (!veil) return;
    veil.fill(0);
    var reach = MARGIN + SPAN;
    for (var k = 0; k < keepOut.length; k++) {
      var b = keepOut[k].getBoundingClientRect();
      if (!b.height) continue;
      var x0 = b.left - CLEAR, x1 = b.right + CLEAR, y0 = b.top + sy - CLEAR_Y, y1 = b.bottom + sy + CLEAR_Y;
      var c0 = Math.max(0, Math.floor((x0 - reach) / CELL)), c1 = Math.min(cols - 1, Math.floor((x1 + reach) / CELL));
      var r0 = Math.max(0, Math.floor((y0 - reach) / CELL)), r1 = Math.min(rows - 1, Math.floor((y1 + reach) / CELL));
      for (var r = r0; r <= r1; r++) {
        var y = r * CELL + CELL / 2;
        var dy = Math.max(y0 - y, 0, y - y1);
        for (var c = c0; c <= c1; c++) {
          var x = c * CELL + CELL / 2;
          var dx = Math.max(x0 - x, 0, x - x1);
          var d = Math.sqrt(dx * dx + dy * dy);
          var f = d < MARGIN ? 1 : 1 - (d - MARGIN) / SPAN + (hash(c + 3.7, r + 1.9) - 0.5) * 0.1;
          var v = Math.round(Math.max(0, Math.min(1, f)) * 255);
          var i = r * cols + c;
          if (v > veil[i]) veil[i] = v;
        }
      }
    }
  }

  function shielded(c, r) {
    return veil[r * cols + c] >= WALL * 255;
  }

  function overhead() {
    return foot > 0 && foot + height * (BAND + FADE * 1.5) > window.scrollY;
  }

  // The stylesheet's colours, per theme: as CSS for the footer's blocks
  // (site.js), and as numbers for the shader.
  var inks = null;
  var inksFor = "";

  function screens() {
    var mode = dark() ? "dark" : "light";
    if (inksFor === mode) return inks;
    var css = getComputedStyle(document.documentElement);
    function token(name) {
      return css.getPropertyValue(name).trim();
    }
    var ink = token("--field-ink"), deep = token("--ink-deep"), pink = token("--pink"), hot = token("--pink-text");
    inks = {
      solid: [ink, pink, hot],
      gl: { ink: rgba(ink), deep: rgba(deep), pink: rgba(pink), hot: rgba(hot), line: rgba(token("--paper-line")) }
    };
    inksFor = mode;
    return inks;
  }

  // Any colour the stylesheet can name, as GL blends it: 0 to 1 a channel,
  // premultiplied by its alpha (the paper's rules are 7% of the ink).
  function rgba(colour) {
    pad.clearRect(0, 0, 1, 1);
    pad.fillStyle = colour;
    pad.fillRect(0, 0, 1, 1);
    var d = pad.getImageData(0, 0, 1, 1).data;
    var a = d[3] / 255;
    return [(d[0] / 255) * a, (d[1] / 255) * a, (d[2] / 255) * a, a];
  }

  // The shader. Written out from the constants above, so the grid, the bands
  // and the dither are defined once. The hash is not the JS one: sin() of
  // large numbers is unreliable on GPUs, and the clouds only need the same
  // number for the same square.
  function source() {
    function f(x) {
      return x.toFixed(4);
    }
    var size = CELL - GAP;
    var pitch = size / 3;
    var bayer = BAYER.map(function (v, k) {
      return k < 8 ? "if (k < " + f(k + 0.5) + ") return " + f(v) + ";" : "return " + f(v) + ";";
    });
    return [
      "precision highp float;",
      "uniform sampler2D uCells;",
      "uniform vec2 uTex, uView;", // the texture in cells, the screen in px
      "uniform vec4 uScroll;", // px scrolled, the texture's first row, the jolt in cells
      "uniform float uFoot, uS, uIntro, uWeather, uSeed, uAlpha;",
      "uniform vec4 uLine, uInk, uDeep, uPink, uHot;",
      "float hash(float c, float r) {",
      "  vec3 p = fract(vec3(c + uSeed, r - uSeed, c + uSeed) * 0.1031);",
      "  p += dot(p, p.yzx + 33.33);",
      "  return fract((p.x + p.y) * p.z);",
      "}",
      // The header's weather, 0 to 1: a few sines bent through each other,
      // slow enough that a band drifts a few cells in a second.
      "float cloud(float nx, float ny, float s) {",
      "  float wx = nx + sin(ny * 4.6 + s * 0.45 + uSeed) * 0.06;",
      "  float wy = ny + cos(nx * 5.3 - s * 0.35) * 0.06;",
      "  float v = sin(wx * 5.9 + uSeed * 1.3 + s * 0.28) * cos(wy * 4.4 - uSeed * 0.7 + s * 0.2)",
      "    + sin((wx * 1.5 + wy * 1.8) * 3.9 - uSeed + s * 0.15)",
      "    + sin(wy * 8.6 + wx * 2.8 + uSeed * 2.1) * 0.5;",
      "  return 0.5 + 0.2 * v;",
      "}",
      // Much lower frequency. Under the header the clouds only survive on the
      // high ground of this, so they go out in patches instead of as loose cells.
      "float patches(float nx, float ny, float s) {",
      "  return 0.5 + 0.5 * sin(nx * 2.2 + s * 0.11 + uSeed * 0.7) * cos(ny * 1.9 - s * 0.08 + uSeed * 0.3);",
      "}",
      "float bayer(float k) { " + bayer.join(" ") + " }",
      "void main() {",
      // This pixel on the page, and where it falls in its square. The paper's
      // rules scroll with the page and stay put when the ground jolts.
      "  float x = floor(gl_FragCoord.x);",
      "  float y = uView.y - 1.0 - floor(gl_FragCoord.y) + uScroll.x;",
      "  vec2 at = vec2(mod(x, " + f(CELL) + "), mod(y, " + f(CELL) + "));",
      "  vec4 paper = at.x < 1.0 || at.y < 1.0 ? uLine : vec4(0.0);",
      "  gl_FragColor = paper;",
      "  float c = floor(x / " + f(CELL) + ") - uScroll.z;",
      "  float r = floor(y / " + f(CELL) + ") - uScroll.w;",
      "  vec2 t = vec2(c, r - uScroll.y);",
      "  if (at.x >= " + f(size) + " || at.y >= " + f(size) + " || t.x < 0.0 || t.y < 0.0 || t.x >= uTex.x || t.y >= uTex.y) return;",
      "  vec4 cell = texture2D(uCells, (t + 0.5) / uTex);",
      "  float v = cell.r;",
      // The clouds, where a passing front leaves room for them and as much as
      // the copy leaves of them, scattering in square by square over the intro.
      "  float w = 0.0;",
      "  if (uWeather > 0.5 && cell.b > 0.002) {",
      "    float deep = ((r * " + f(CELL) + " - uFoot) / uView.y - " + f(BAND) + ") / " + f(FADE) + ";",
      "    if (deep < 1.2 && hash(c * 1.7 + 11.3, r * 1.3 + 5.1) < uIntro) {",
      // How far past the header this square is, with the line it is measured
      // from pushed up and down in blocks so the edge is ragged.
      "      float rag = hash(floor(c / 2.0) + 3.3, floor(r / 4.0)) * 0.6 + 0.2 * sin(c * 0.4 + uSeed);",
      "      float nx = c * " + f(CELL) + " / uView.x;",
      "      float ny = r * " + f(CELL) + " / uView.y;",
      "      if (patches(nx, ny, uS) > deep + rag * 0.5) w = (cloud(nx, ny, uS) + (hash(c, r) - 0.5) * 0.12) * " + f(CLOUD) + " - (1.0 - cell.b) * " + f(TAKE) + ";",
      "    }",
      "  }",
      "  v += max(w, 0.0);",
      "  bool sky = w > cell.r;", // more cloud than anything else: pink, in nine steps
      "  if (v < " + f(STEPS[0]) + ") return;",
      "  float band = v < " + f(STEPS[1]) + " ? 0.0 : v < " + f(STEPS[2]) + " ? 1.0 : v < " + f(STEPS[3]) + " ? 2.0 : v < " + f(STEPS[4]) + " ? 3.0 : 4.0;",
      "  if (band < 2.5) {",
      "    float n = sky ? floor((v - " + f(STEPS[0]) + ") / " + f(STEPS[3] - STEPS[0]) + " * 9.0) + 1.0",
      "      : band < 0.5 ? " + f(DOTS[0]) + " : band < 1.5 ? " + f(DOTS[1]) + " : " + f(DOTS[2]) + ";",
      "    vec2 d = floor(at / " + f(pitch) + ");",
      "    vec2 inDot = at - d * " + f(pitch) + ";",
      "    if (inDot.x >= " + f(pitch - 1) + " || inDot.y >= " + f(pitch - 1) + " || bayer(d.y * 3.0 + d.x) >= n) return;",
      "  }",
      "  vec4 ink = cell.g > 0.5 || sky ? (band > 3.5 ? uHot : uPink) : (band > 3.5 ? uDeep : uInk);",
      // Dark mode needs the squares to sit slightly back or they glare.
      "  gl_FragColor = ink * uAlpha + paper * (1.0 - uAlpha);",
      "}"
    ].join("\n");
  }

  // One triangle over the whole screen, and the texture the cells go up in.
  // False where the field cannot be drawn.
  function setup() {
    gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return false;
    var high = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    if (!high || !high.precision) return false; // a page is thousands of px tall: mediump cannot count that far
    var prog = gl.createProgram();
    [
      [gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }"],
      [gl.FRAGMENT_SHADER, source()]
    ].forEach(function (s) {
      var sh = gl.createShader(s[0]);
      gl.shaderSource(sh, s[1]);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    });
    gl.bindAttribLocation(prog, 0, "p");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    ["uTex", "uView", "uScroll", "uFoot", "uS", "uIntro", "uWeather", "uSeed", "uAlpha", "uLine", "uInk", "uDeep", "uPink", "uHot"].forEach(
      function (name) {
        u[name] = gl.getUniformLocation(prog, name);
      }
    );
    return true;
  }

  function draw() {
    var sy = Math.round(window.scrollY);
    var first = Math.floor(sy / CELL);
    // The page's cells under the screen, a byte each for heat, tint, and
    // how much of a cloud may be there. Rows past the end of the arrays are
    // paper the clouds may cross.
    for (var t = 0; t < texRows; t++) {
      var r = first + t;
      for (var c = 0; c < cols; c++) {
        var o = (t * cols + c) * 4;
        var i = r * cols + c;
        var page = r < rows;
        cells[o] = page ? heat[i] * 255 : 0;
        cells[o + 1] = page && tint[i] ? 255 : 0;
        cells[o + 2] = !page ? 255 : gone[i] > 0 ? 0 : 255 - veil[i];
      }
    }
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, texRows, gl.RGBA, gl.UNSIGNED_BYTE, cells);
    var screen = screens().gl;
    gl.uniform2f(u.uTex, cols, texRows);
    gl.uniform2f(u.uView, width, height);
    gl.uniform4f(u.uScroll, sy, first, jx, jy);
    gl.uniform1f(u.uFoot, foot);
    gl.uniform1f(u.uS, now / 1000);
    gl.uniform1f(u.uIntro, began < 0 ? 1 : (now - began) / INTRO);
    gl.uniform1f(u.uWeather, overhead() ? 1 : 0);
    gl.uniform1f(u.uSeed, seed);
    gl.uniform1f(u.uAlpha, dark() ? 0.85 : 1);
    gl.uniform4fv(u.uLine, screen.line);
    gl.uniform4fv(u.uInk, screen.ink);
    gl.uniform4fv(u.uDeep, screen.deep);
    gl.uniform4fv(u.uPink, screen.pink);
    gl.uniform4fv(u.uHot, screen.hot);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // The headline comes out of noise left to right, the way a payload does.
  // The text is the real <h1> the whole time: what moves is a mask over it,
  // solid behind the front and a flicker of blocks just ahead of it.
  var mask = null;
  var reading = -1; // ms into the decode, -1 when there is none

  function decode(dt) {
    var box = title.getBoundingClientRect();
    if (!box.height) {
      reading = -1;
      return;
    }
    if (!mask) {
      mask = document.createElement("canvas");
      title.style.webkitMaskSize = title.style.maskSize = "100% 100%";
      title.style.webkitMaskRepeat = title.style.maskRepeat = "no-repeat";
    }
    reading += dt;
    var p = (reading / READ) * (1 + LEAD);
    if (p >= 1 + LEAD) {
      title.style.webkitMaskImage = title.style.maskImage = "";
      reading = -1;
      return;
    }
    mask.width = Math.ceil(box.width);
    mask.height = Math.ceil(box.height);
    var m = mask.getContext("2d");
    var n = Math.ceil(mask.width / BLOCK);
    var deep = Math.ceil(mask.height / BLOCK);
    var tick = Math.floor(reading / 60); // the noise is redrawn at 16Hz, not 60: it should chatter, not fizz
    for (var c = 0; c < n; c++) {
      var ahead = c / n - (p - LEAD);
      if (ahead <= 0) {
        m.fillRect(c * BLOCK, 0, BLOCK, mask.height);
      } else if (ahead < LEAD) {
        var odds = 0.25 + 0.75 * (1 - ahead / LEAD);
        for (var r = 0; r < deep; r++) {
          if (hash(c + tick * 3.1, r + tick * 1.7) < odds) m.fillRect(c * BLOCK, r * BLOCK, BLOCK, BLOCK);
        }
      }
    }
    title.style.webkitMaskImage = title.style.maskImage = "url(" + mask.toDataURL() + ")";
  }

  function frame(t) {
    // At most sixty a second, on a 120Hz screen too: the cells are 10px, so
    // the extra frames cost twice as much and show nothing.
    if (began >= 0 && t - now < 15) {
      raf = window.requestAnimationFrame(frame);
      return;
    }
    raf = 0;
    var dt = Math.min(t - now, 50); // a loop coming back from sleep is one long frame, not a jump
    now = t;
    if (began < 0) began = t;
    if (document.documentElement.scrollHeight > pageH) build();
    // Cooling walks every cell of the page. With nothing hot, held or blown
    // out of the clouds it has nothing to do, which is every frame the
    // clouds drift on their own.
    if (live) cool(dt);
    if (idle < IDLE) idle += dt;
    // The blob steps aside while the trail is an arrow or a face. Starting
    // afresh after, or the first stamp is a stroke from where it stopped.
    if (pull(dt)) fx = -1;
    else if (idle < IDLE) {
      if (point()) fx = -1;
      else follow(dt);
    }
    if (press) {
      if (press.t0 < 0) press.t0 = t;
      var ch = Math.min((t - press.t0) / FULL, 1);
      stamp(press.x, press.y, ((0.45 + ch * 0.5) * dt) / 16.7, 8.5 + ch * 34, true);
      shake = Math.max(shake, 0.12 + ch * 0.35);
    }
    ripple();
    tremble(dt);
    draw();
    if (reading >= 0) decode(dt);
    if (live || press || waves.length || shake || reading >= 0) wake();
    else if (overhead()) drift();
  }

  // Only the clouds are moving: the next frame in a thirtieth of a second.
  // The timer goes off a little early and the frame waits for the screen, so
  // the frames land on every other refresh at 60Hz (every fourth at 120Hz)
  // instead of wandering between two counts, which shows as judder.
  var timer = 0;
  function drift() {
    if (!WEATHER_FPS) return;
    if (!timer && !still.matches)
      timer = setTimeout(function () {
        timer = 0;
        wake();
      }, 1000 / WEATHER_FPS - 4);
  }

  function wake() {
    if (!raf && !still.matches) raf = window.requestAnimationFrame(frame);
  }

  // Letting go is the click. How long it was held is the only thing that sets
  // how big it is: the ring, the flash under it and the shake all come off the
  // same number.
  function release() {
    if (!press) return;
    var ch = press.t0 < 0 ? 0 : Math.min((now - press.t0) / FULL, 1);
    ring(press.x, press.y, 0.35 + ch * 2.1);
    stamp(press.x, press.y, 1, 10.5 + ch * 77, true);
    shake = 0.45 + ch * 1.9;
    press = null;
    if (title) {
      var box = title.getBoundingClientRect();
      if (box.bottom > 0 && box.top < height) reading = 0;
    }
    wake();
  }

  function aimed(e) {
    return e.target && e.target.closest && e.target.closest(SKIP);
  }

  if (!setup()) {
    canvas.remove();
    document.documentElement.classList.add("no-field");
    return;
  }
  // A GPU reset takes the field with it; asking for it back gets a new one.
  canvas.addEventListener("webglcontextlost", function (e) {
    e.preventDefault();
  });
  canvas.addEventListener("webglcontextrestored", function () {
    if (!setup()) return;
    build();
    draw();
  });
  build();
  // The copy reflows after the first paint (web fonts, pictures, details
  // opening): measure again whenever the column changes size.
  var column = document.querySelector(".content");
  if (column && typeof ResizeObserver !== "undefined") new ResizeObserver(measure).observe(column);

  if (reduce.matches) {
    // Reduced motion gets the header's weather as a still, and nothing else.
    draw();
  } else {
    if (title && !paused) {
      // Masked before the first frame, or the headline shows whole for an
      // instant and then vanishes to be decoded.
      reading = 0;
      decode(0);
    }
    if (paused) draw();
    else wake();

    // The pause button. Stopping keeps whatever is lit where it is, and lets
    // the headline finish rather than leaving it half decoded.
    window.addEventListener("motion:pause", function (e) {
      paused = e.detail;
      if (!paused) return wake();
      press = null;
      if (title && reading >= 0) {
        reading = -1;
        title.style.webkitMaskImage = title.style.maskImage = "";
      }
      draw();
    });

    // The canvas is pointer-events:none, so the window is what hears about it.
    window.addEventListener("pointerdown", function (e) {
      // Only the background answers. A click on a link, a card or the footer
      // game is aimed at that thing.
      // Primary button only: a right click opens a menu that swallows the
      // pointerup, and the charge would never be let go.
      if (e.button || aimed(e) || paused) return;
      press = { x: e.clientX, y: e.clientY, t0: -1 };
      wake();
    });
    window.addEventListener("pointerup", release);
    // A touch that turns into a scroll is cancelled, not lifted, and a ring
    // for every scroll would be the page misbehaving.
    function drop() {
      press = null;
    }
    window.addEventListener("pointercancel", drop);
    window.addEventListener("blur", drop); // so is a press the window lost sight of
    window.addEventListener("dblclick", function (e) {
      if (aimed(e) || paused) return;
      ring(e.clientX, e.clientY, 2.8);
      stamp(e.clientX, e.clientY, 1, 90, true);
      shake = 2.4;
      wake();
    });
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return; // a finger has no resting place to draw
      if (e.target && e.target.closest && e.target.closest(QUIET)) {
        idle = IDLE; // as if it had left the page
        fx = -1;
        px = -1;
        return;
      }
      px = e.clientX;
      py = e.clientY;
      over = !!aimed(e);
      idle = 0;
      wake();
    });
    document.addEventListener("pointerleave", function () {
      idle = IDLE;
      fx = -1;
      px = -1; // and no face is being looked at
    });
  }

  // What the rest of the page can ask the field to draw: the pointer resting
  // on a project, or a line going out of the well at the foot of the page. Each shape is lit, most of them at D, held a
  // moment so it reads as a shape, and cools.
  function mark(c, r, v, ms, pink) {
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    var i = r * cols + c;
    if (heat[i] < v) {
      heat[i] = v;
      tint[i] = pink ? 1 : 0;
    }
    if (ms) hold[i] = ms;
  }

  var SHAPES = {
    ring: function (cx, cy, d) {
      var r = d.r || 4;
      var steps = Math.max(8, Math.round(2 * Math.PI * r));
      for (var i = 0; i < steps; i++) {
        var a = (i / steps) * 2 * Math.PI;
        mark(cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), EMBER, 350, true);
      }
    },
    line: function (cx, cy, d) {
      var half = Math.round((d.w || 100) / CELL / 2);
      for (var x = -half; x <= half; x++) mark(cx + x, cy, EMBER, 350, true);
    },
    grain: function (cx, cy, d) {
      var r = d.r || 5;
      var n = d.n || 12;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 2 * Math.PI;
        var t = Math.sqrt(Math.random()) * r;
        mark(cx + Math.round(Math.cos(a) * t), cy + Math.round(Math.sin(a) * t), EMBER, 350, true);
      }
    }
  };

  window.addEventListener("field:pulse", function (e) {
    if (still.matches) return;
    var d = e.detail || {};
    (SHAPES[d.shape] || SHAPES.ring)(Math.round(d.x / CELL), Math.round((d.y + window.scrollY) / CELL), d);
    live = true;
    wake();
  });

  window.addEventListener(
    "scroll",
    function () {
      if (still.matches) draw();
      else wake();
    },
    { passive: true }
  );

  window.addEventListener("resize", function () {
    build();
    if (still.matches) draw();
    else wake();
  });
})();
