// Small pieces of page furniture: a custom pointer, the faces on the About
// page, scroll reveals, and the stack of falling blocks in the footer. Kept in
// one file because none of them is big enough to be worth its own request.
(function () {
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var coarse = window.matchMedia("(pointer: coarse)");

  /* -------------------------------------------------------------------------
     Pointer. A dot that tracks exactly and a ring that lags behind it, so the
     cursor has some weight. Difference blending means it stays visible over
     the photographs without needing a colour of its own.

     What it is over changes its shape, so the pointer says what a thing is
     before you click it: a ring that opens on a link, a square viewfinder on
     a picture, a caret on running text.
     ---------------------------------------------------------------------- */
  (function cursor() {
    // In forced colours the dot is painted in the page's own colour, on the
    // page's own colour, with the real pointer hidden: nothing would show.
    if (still.matches || coarse.matches || window.matchMedia("(forced-colors: active)").matches) return;

    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring);
    document.body.appendChild(dot);
    document.documentElement.classList.add("has-cursor");

    var tx = window.innerWidth / 2;
    var ty = window.innerHeight / 2;
    var rx = tx;
    var ry = ty;
    var shown = false;

    // Most specific first, and the first match wins: a project card is an <a>,
    // but what you want to know about it is that it is a picture.
    var KINDS = [
      ["link", "a, button, input, textarea, select, summary, label"],
      ["text", "p, li, h1, h2, h3, h4, blockquote, figcaption, td"]
    ];

    // The two things a kind can ask for beyond a shape, both keyed by the
    // kind's name. Adding a cursor is a block in the stylesheet and, only if
    // it wants one of these, one line here — nothing below knows what a wheel
    // or a fork is.
    var RIGID = { wheel: 26 }; // rolls; the radius in px, matching the CSS
    // Stirs the background: how often, and what to draw. heat.js owns the
    // shapes; this only says which one and how big.
    var PULSE = {
      // A train of rings, each wider than the last and then back to the
      // middle, so the diapason radiates rather than merely glows. Six steps
      // run a little over the life of a cell, which is what keeps a new ring
      // off one that is still lit.
      fork: {
        every: 340,
        detail: function (n) {
          return { shape: "ring", r: 3 + (n % 6) * 2 };
        }
      },
      // The page it belongs to is about hiding a payload in sensor noise.
      grain: {
        every: 200,
        detail: function () {
          return { shape: "grain", r: 6, n: 10 };
        }
      }
    };

    var root = document.documentElement;
    var kind = "";
    var spin = 0; // radians the wheel has rolled so far
    var beat = null; // the timer behind PULSE, running only while hovered
    var wave = 0; // how far into its train the current pulse is

    // Asks the background field to answer, without either script reaching into
    // the other: heat.js listens for this and decides for itself what a pulse
    // looks like.
    function pulse() {
      if (document.hidden) return; // a hidden tab still runs timers
      var p = PULSE[kind];
      if (!p) return;
      var d = p.detail(wave++);
      d.x = tx;
      d.y = ty;
      window.dispatchEvent(new CustomEvent("field:pulse", { detail: d }));
    }

    window.addEventListener("pointermove", function (e) {
      // One radian per radius travelled, which is what rolling is.
      if (RIGID[kind]) spin += (e.clientX - tx) / RIGID[kind];
      tx = e.clientX;
      ty = e.clientY;
      chase();
      if (!shown) {
        shown = true;
        rx = tx;
        ry = ty;
        root.classList.add("cursor-on");
      }
      var found = "";
      if (e.target && e.target.closest) {
        // The page names its own cursor wherever it wants a particular one,
        // so the script carries no list of what this site is about. Scoped
        // under body because <html> is where the answer is written: an
        // unscoped match would find the attribute this handler set on the
        // last move and never let go of it.
        var tag = e.target.closest("body [data-cursor]");
        found = tag ? tag.getAttribute("data-cursor") : "";
        for (var i = 0; i < KINDS.length && !found; i++) {
          if (e.target.closest(KINDS[i][1])) found = KINDS[i][0];
        }
      }
      // Only on a change: this runs on every pointer move, and writing the
      // attribute each time invalidates style for the whole document.
      if (found === kind) return;
      kind = found;
      if (kind) root.setAttribute("data-cursor", kind);
      else root.removeAttribute("data-cursor");

      // A kind that stirs the field gets a timer for exactly as long as the
      // pointer is on it. The field's rule is that it stays still unless
      // asked; a hover is a small ask, and it stops being made the moment you
      // move away.
      if (beat) beat = window.clearInterval(beat);
      if (PULSE[kind]) {
        wave = 0; // every train starts from the middle
        pulse();
        beat = window.setInterval(pulse, PULSE[kind].every);
      }
    });

    document.addEventListener("pointerleave", function () {
      document.documentElement.classList.remove("cursor-on");
      shown = false;
      if (beat) beat = window.clearInterval(beat);
    });

    // Runs only until the ring has caught up with the pointer, then sleeps
    // until the next move: a loop asking for every frame keeps the whole
    // display pipeline awake, 120 times a second, on a page nobody touches.
    var chasing = 0;
    function chase() {
      if (!chasing) chasing = window.requestAnimationFrame(follow);
    }
    function follow() {
      chasing = 0;
      var r = RIGID[kind];
      if (r || (Math.abs(tx - rx) < 0.1 && Math.abs(ty - ry) < 0.1)) {
        // A rim that trails behind its own hub is not a wheel. The lag that
        // gives the ring its weight everywhere else has to go here.
        rx = tx;
        ry = ty;
      } else {
        rx += (tx - rx) * 0.18;
        ry += (ty - ry) * 0.18;
        chase();
      }
      dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
      ring.style.transform =
        "translate3d(" + rx + "px," + ry + "px,0)" +
        (r ? " rotate(" + spin + "rad)" : "");
    }
    follow();
  })();

  /* -------------------------------------------------------------------------
     Faces. The pixel smileys on the About page blink now and then. Under a
     mouse they turn eyes and mouth toward it, a little and smoothly; when it
     reaches them the happy one jumps and gives off hearts, the sad one
     shrinks back, looks away and blushes. Colouring them in is the field's,
     in heat.js. The pause button stops all of it, as reduced motion does.
     ---------------------------------------------------------------------- */
  (function faces() {
    var els = [].slice.call(document.querySelectorAll(".smiley"));
    if (!els.length || still.matches) return;

    var CELL = window.field.cell; // the field's pitch, from heat.js
    // Nine squares by seven.
    var HEART = "M2 1h2v1H2zM5 1h2v1H5zM1 2h7v2H1zM2 4h5v1H2zM3 5h3v1H3zM4 6h1v1H4z";
    var root = document.documentElement;
    function paused() {
      return root.classList.contains("motion-paused");
    }

    // Each on a clock of its own: two faces blinking together are a machine.
    els.forEach(function blink(el) {
      window.setTimeout(function () {
        if (!paused() && !document.hidden) {
          el.classList.add("blink");
          window.setTimeout(function () {
            el.classList.remove("blink");
          }, 110);
        }
        blink(el);
      }, 2200 + Math.random() * 4200);
    });

    if (coarse.matches) return;

    // Onto the lattice, so the ink and the field's squares are the same
    // squares. Where it lands depends on everything above it, which a late
    // image can move, so this is redone while the pointer is about, the only
    // time anyone is looking at the squares. Returns the centre, in the
    // viewport. With `translate`, which leaves `transform` to the stylesheet.
    function snap(f) {
      var b = f.el.getBoundingClientRect();
      var left = b.left - f.dx;
      var top = b.top + window.scrollY - f.dy;
      var dx = -(((left % CELL) + CELL) % CELL);
      var dy = -(((top % CELL) + CELL) % CELL);
      if (dx < -CELL / 2) dx += CELL; // the nearer line, not always the one above
      if (dy < -CELL / 2) dy += CELL;
      if (dx !== f.dx || dy !== f.dy) {
        f.dx = dx;
        f.dy = dy;
        f.el.style.translate = dx + "px " + dy + "px";
      }
      return { x: left + dx + b.width / 2, y: top + dy - window.scrollY + b.height / 2 };
    }

    function hearts(host) {
      for (var i = 0; i < 4; i++) {
        window.setTimeout(function () {
          var h = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          h.setAttribute("class", "smiley-heart");
          h.setAttribute("viewBox", "0 0 9 7");
          h.setAttribute("aria-hidden", "true");
          h.innerHTML = '<path d="' + HEART + '"/>';
          h.style.left = 38 + Math.random() * 52 + "%"; // scattered up and to the right, as on craft.wild.as
          h.addEventListener("animationend", function () {
            h.remove();
          });
          host.appendChild(h);
        }, i * 90);
      }
    }

    var faces = els.map(function (el) {
      var f = { el: el, look: el.querySelector(".look"), dx: 0, dy: 0, lx: 0, ly: 0, shy: false, at: "" };
      if (el.getAttribute("data-mood") === "sad") {
        el.addEventListener("pointerenter", function () {
          if (paused()) return;
          f.shy = true;
          el.classList.add("shy");
        });
        el.addEventListener("pointerleave", function () {
          f.shy = false;
          el.classList.remove("shy");
        });
      } else {
        el.addEventListener("animationend", function () {
          el.classList.remove("jump");
        });
        el.addEventListener("pointerenter", function () {
          if (paused() || el.classList.contains("jump")) return;
          el.classList.add("jump");
          hearts(el.parentNode);
        });
      }
      return f;
    });

    var px = -1;
    var py = 0;
    window.addEventListener("pointermove", function (e) {
      px = e.clientX;
      py = e.clientY;
      glance();
    });
    // The shy one turns away when the pointer comes onto it, without a move.
    faces.forEach(function (f) {
      f.el.addEventListener("pointerenter", glance);
      f.el.addEventListener("pointerleave", glance);
    });

    // Eased a little of the way every frame, so the eyes glide rather than
    // jump. Toward the pointer by less than half a square, more the further
    // off it is; the shy one away from it and down. Like the pointer's ring,
    // it runs only until the eyes have settled, then waits for a move.
    var looking = 0;
    function glance() {
      if (!looking) looking = window.requestAnimationFrame(look);
    }
    function look() {
      looking = 0;
      if (px < 0 || paused()) return;
      faces.forEach(function (f) {
        var c = snap(f);
        var dx = px - c.x;
        var dy = py - c.y;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        var m = f.shy ? -7 : Math.min(1, d / 420) * 5.5;
        f.lx += ((dx / d) * m - f.lx) * 0.15;
        f.ly += ((dy / d) * m + (f.shy ? 2.5 : 0) - f.ly) * 0.15;
        var at = "translate(" + f.lx.toFixed(2) + " " + f.ly.toFixed(2) + ")";
        if (at === f.at) return; // settled: writing it again would restyle the page for nothing
        f.at = at;
        f.look.setAttribute("transform", at);
        glance();
      });
    }
  })();

  /* -------------------------------------------------------------------------
     Scroll reveals. No markup needed: the selectors below are the things worth
     staggering in. Anything already on screen at load reveals immediately.
     ---------------------------------------------------------------------- */
  (function reveal() {
    var SELECTOR =
      ".lede, .photo-wall img, .project-card, .content h2, .content h3, .deploys, .content > p, .content > ul, .content > aside";
    var targets = [].slice.call(document.querySelectorAll(SELECTOR));
    if (!targets.length) return;

    if (still.matches || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-in");
      });
      return;
    }

    targets.forEach(function (el) {
      el.classList.add("to-reveal");
    });

    function showAll() {
      targets.forEach(function (el) {
        el.classList.add("is-in");
      });
    }

    // Hiding content and waiting for an observer is only safe with a way out.
    // A background tab, a prerender, or anything that stops the observer from
    // firing would otherwise leave the whole page blank.
    var failsafe = window.setTimeout(showAll, 1400);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) window.setTimeout(showAll, 1400);
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry, i) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          // Stagger only within a batch, so a long page never queues up a
          // visible wait.
          window.clearTimeout(failsafe);
          window.setTimeout(function () {
            el.classList.add("is-in");
          }, Math.min(i, 6) * 55);
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    targets.forEach(function (el) {
      io.observe(el);
    });
  })();

  /* -------------------------------------------------------------------------
     Screen readers. The theme's # beside every heading is a
     link with no name that only points back at the heading it sits in, so
     it leaves the tab order too; a pointer can still use it.
     ---------------------------------------------------------------------- */
  (function quiet() {
    document.querySelectorAll("a.anchor").forEach(function (a) {
      a.setAttribute("aria-hidden", "true");
      a.tabIndex = -1;
    });
    // The theme describes the portrait as "avatar".
    var portrait = document.querySelector("#avatar img");
    var name = document.querySelector("#sidebar .site-title");
    if (portrait && name) portrait.alt = name.textContent.trim();
  })();

  /* -------------------------------------------------------------------------
     Pause. The background keeps moving for as long as the page is open, and
     anyone who finds that hard to read past needs a way to stop it that is
     not buried in their system settings. It sits beside the theme toggle,
     heat.js listens for motion:pause, and the choice is remembered (the class
     is put back before anything starts, in metadata-hook.html). The well at
     the foot of the page is left playing: it is a game, and it was asked for.
     ---------------------------------------------------------------------- */
  (function pause() {
    var bottom = document.querySelector("#sidebar .sidebar-bottom");
    if (still.matches || !bottom) return; // with reduced motion nothing moves to begin with

    var root = document.documentElement;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "motion-toggle";
    btn.setAttribute(
      "aria-label",
      root.lang.indexOf("fr") === 0 ? "Mettre les animations en pause" : "Pause animations"
    );
    btn.innerHTML = '<i aria-hidden="true"></i>';

    function show() {
      var paused = root.classList.contains("motion-paused");
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      btn.firstChild.className = paused ? "fas fa-play" : "fas fa-pause";
    }

    btn.addEventListener("click", function () {
      var paused = root.classList.toggle("motion-paused");
      try {
        localStorage.setItem("motion", paused ? "paused" : "");
      } catch (e) {} // private windows: still pauses, just not next time
      show();
      window.dispatchEvent(new CustomEvent("motion:pause", { detail: paused }));
    });

    show();
    var toggle = bottom.querySelector(".btn-group");
    if (toggle) toggle.insertAdjacentElement("afterend", btn);
    else bottom.insertBefore(btn, bottom.firstChild);
  })();

  /* -------------------------------------------------------------------------
     Light and dark, at the top of every page. The theme's own switch is a
     menu at the foot of the sidebar, behind the menu button on a phone; this
     is one tap, to whichever of the two is not showing. It goes through that
     menu, so the theme remembers the choice and fade() below cross-fades it.
     "System" is still in the menu.
     ---------------------------------------------------------------------- */
  (function theme() {
    var bar = document.querySelector(".topbar-switches"); // lang-switch.js
    if (!bar || !document.querySelector(".dropdown-item[data-theme-mode]")) return;
    var root = document.documentElement;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "topbar-theme btn btn-link";
    btn.setAttribute("aria-label", root.lang.indexOf("fr") === 0 ? "Mode sombre" : "Dark mode");
    // Drawn in squares like the faces: at this size the icon font's sun has
    // pointed rays all round, and reads as a cog.
    btn.innerHTML =
      '<svg class="moon" viewBox="0 -.5 9 9" aria-hidden="true"><path d="M2 0h2v1H2zM1 1h2v1H1zM0 2h3v2H0zM0 4h4v1H0zM0 5h5v1H0zM7 5h2v1H7zM1 6h7v1H1zM2 7h5v1H2z"/></svg>' +
      '<svg class="sun" viewBox="0 0 9 9" aria-hidden="true"><path d="M4 0h1v1H4zM1 1h1v1H1zM7 1h1v1H7zM3 2h3v1H3zM2 3h5v3H2zM0 4h1v1H0zM8 4h1v1H8zM3 6h3v1H3zM1 7h1v1H1zM7 7h1v1H7zM4 8h1v1H4z"/></svg>';
    // Pressed is dark, however it got there: this button, the menu, or the
    // system changing under a visitor who never picked.
    function show() {
      btn.setAttribute("aria-pressed", String(root.getAttribute("data-bs-theme") === "dark"));
    }
    show();
    new MutationObserver(show).observe(root, { attributes: true, attributeFilter: ["data-bs-theme"] });
    btn.addEventListener("click", function () {
      var want = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      document.querySelector('.dropdown-item[data-theme-mode="' + want + '"]').click();
    });
    bar.insertBefore(btn, bar.firstChild);
  })();

  /* -------------------------------------------------------------------------
     Theme switch. The theme flips every colour at once; this has the browser
     cross-fade the page instead. The click on the menu is caught on its way
     down, before the theme's own handler hears it, and played again inside
     the transition: the theme does exactly what it always did, only faded.
     Without view transitions, or with reduced motion, it stays a flip.
     ---------------------------------------------------------------------- */
  (function fade() {
    if (!document.startViewTransition || still.matches) return;
    var replaying = false;
    document.addEventListener(
      "click",
      function (e) {
        var item = e.target.closest && e.target.closest(".dropdown-item[data-theme-mode]");
        if (!item || replaying) return;
        e.stopImmediatePropagation();
        document.startViewTransition(function () {
          replaying = true;
          item.click();
          replaying = false;
        });
      },
      true
    );
  })();

  /* -------------------------------------------------------------------------
     The colophon. The theme parks it under the article, where it falls
     between the end of the text and the top of the well and belongs to
     neither. It says who the site is, so it goes where the site's name is.
     Moved rather than overridden: the theme ships it inside a template this
     site does not otherwise need a copy of.
     ---------------------------------------------------------------------- */
  (function credit() {
    var tail = document.getElementById("tail-wrapper");
    var note = tail && tail.querySelector("footer");
    var icons = document.querySelector("#sidebar .sidebar-bottom");
    if (!note || !icons) return;
    // The theme's classes lay it out as a wide two-column band; in a 300px
    // column it is two short lines.
    note.className = "sidebar-credit";
    icons.parentNode.insertBefore(note, icons);
    tail.parentNode.remove(); // the empty row it was sitting in
  })();

  /* -------------------------------------------------------------------------
     The printed CV's portrait, dithered in the ink like the field: the photo
     is read at 120 cells across, its greys stretched to its own darkest and
     lightest (so any photo keeps its contrast), and each cell is a dot of
     ink or paper, through a 4×4 ordered dither. Done here, from whatever site.avatar is,
     so a new photo needs no preparation. Only the PDFs show it.
     ---------------------------------------------------------------------- */
  (function portrait() {
    var img = document.querySelector(".cv-print-photo img");
    if (!img) return;
    var N = 120;
    var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    function dither() {
      var c = document.createElement("canvas");
      c.width = c.height = N;
      var g = c.getContext("2d");
      var side = Math.min(img.naturalWidth, img.naturalHeight); // a centred square, as object-fit: cover
      g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, N, N);
      var px = g.getImageData(0, 0, N, N);
      var d = px.data;
      var ink = getComputedStyle(document.documentElement).getPropertyValue("--ink-100").trim();
      g.fillStyle = ink;
      var rgb = g.fillStyle; // the ink as #rrggbb, whatever form the token is written in
      var r = parseInt(rgb.slice(1, 3), 16), gr = parseInt(rgb.slice(3, 5), 16), b = parseInt(rgb.slice(5, 7), 16);
      var lum = new Float32Array(N * N);
      for (var i = 0; i < N * N; i++) lum[i] = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
      var sorted = Array.prototype.slice.call(lum).sort(function (a, z) { return a - z; });
      var lo = sorted[(N * N * 0.02) | 0];
      var hi = sorted[(N * N * 0.98) | 0];
      for (i = 0; i < N * N; i++) {
        var l = Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo || 1)));
        var on = l < (BAYER[((i / N) | 0) % 4 * 4 + (i % N) % 4] + 0.5) / 16;
        d[i * 4] = r;
        d[i * 4 + 1] = gr;
        d[i * 4 + 2] = b;
        d[i * 4 + 3] = on ? 255 : 0;
      }
      g.putImageData(px, 0, 0);
      // The frame, not the image's parent: the theme wraps every picture in a link.
      var frame = img.closest(".cv-print-photo");
      frame.appendChild(c);
      frame.classList.add("dithered");
    }
    if (img.complete && img.naturalWidth) dither();
    else img.addEventListener("load", dither);
  })();

  /* -------------------------------------------------------------------------
     Footer. A Tetris well as wide as the content column, playing itself on
     the same 10px lattice as the background field: the blocks land in the
     squares of the graph paper, not between them.

     A row that wide takes about forty pieces to complete, so several fall at
     once — one at a time would take the better part of a minute per line and
     look, again, like a stack that never clears.
     ---------------------------------------------------------------------- */
  (function blocks() {
    // Last element of the content column, so the well rests on the very bottom
    // edge of the page. It hangs inside .container and not on #main-wrapper,
    // which the theme lays out as a flex row: a canvas dropped in there
    // becomes a second column and squeezes the whole page into a strip.
    var host =
      document.querySelector("#main-wrapper > .container") || document.body;

    // What it is measured against, which is deliberately not what it hangs
    // from. The container is a different width on every page — the wide ones
    // drop its max-width altogether — and a well that changes size from one
    // page to the next reads as a mistake rather than as an edge. The wrapper
    // is the page: everything the sidebar leaves, the same on all of them.
    var bleed = document.getElementById("main-wrapper") || host;

    // A block is plain, in one of four shades: the field's ink and the pink,
    // each full and at half strength. Dithered like the field, the pieces
    // could hardly be told apart (owner, 2026-11-19). A cleared line flashes
    // in the pink's darker text shade. Each is [ink, opacity].
    var SHADES = [[0, 1], [0, 0.45], [1, 1], [1, 0.45]];
    var FLASHED = [2, 1];
    var inks = null; // the field ink, the pink, its text shade (heat.js), fetched once per frame
    // The field's pitch and inset, from heat.js, so the blocks sit in its squares.
    var CELL = window.field.cell;
    var GAP = window.field.gap;
    var ROWS = 18;
    var FALL = 13; // rows per second
    var STAGGER = 130; // ms between one piece entering and the next
    var FLIGHT = 22; // columns per piece in flight, so the rate follows width
    var FLASH = 200; // ms a completed line stays lit before it collapses
    var WIPE = 60; // ms per row when the well tops out and comes down

    // The seven tetrominoes, spelled out as cells. Rotations are computed.
    var SHAPES = [
      [[0, 0], [1, 0], [2, 0], [3, 0]],
      [[0, 0], [1, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [2, 0], [1, 1]],
      [[0, 0], [0, 1], [1, 1], [2, 1]],
      [[2, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [1, 1], [2, 1]]
    ];

    // A quarter turn, pulled back against the origin so every form indexes
    // from (0, 0) and a column stays a column.
    function turn(shape) {
      var h = 0;
      shape.forEach(function (c) {
        if (c[1] > h) h = c[1];
      });
      return shape.map(function (c) {
        return [h - c[1], c[0]];
      });
    }

    // Everything the placement search wants to know about a form, worked out
    // once: its extent, the lowest and highest cell in each of its columns,
    // and how many cells it puts in each of its rows.
    function describe(cells) {
      var w = 0;
      var h = 0;
      cells.forEach(function (c) {
        if (c[0] + 1 > w) w = c[0] + 1;
        if (c[1] + 1 > h) h = c[1] + 1;
      });
      var low = [];
      var high = [];
      var rows = [];
      for (var i = 0; i < w; i++) {
        low.push(-1);
        high.push(h);
      }
      for (var j = 0; j < h; j++) rows.push(0);
      cells.forEach(function (c) {
        if (c[1] > low[c[0]]) low[c[0]] = c[1];
        if (c[1] < high[c[0]]) high[c[0]] = c[1];
        rows[c[1]]++;
      });
      return { cells: cells, w: w, h: h, low: low, high: high, rows: rows };
    }

    var FORMS = SHAPES.map(function (shape) {
      var raw = [shape];
      for (var i = 0; i < 3; i++) raw.push(turn(raw[raw.length - 1]));
      return raw.map(describe);
    });

    var canvas = document.createElement("canvas");
    canvas.className = "footer-blocks";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    var width = 0;
    var cols = 0;
    var ox = 0; // shift that puts the blocks on the paper's own lines
    var oy = 0;
    var board = [];
    var top = []; // first filled row in each column, or ROWS if the column is clear
    var fill = []; // filled cells in each row
    var busy = []; // columns a falling piece has spoken for
    var flying = [];
    var nextAt = 0;
    var wanted = -1; // column the visitor clicked, if any
    var lit = null; // completed rows, lit and about to collapse
    var litAt = 0;
    var wiping = -1; // row being cleared after a top-out, -1 when not wiping
    var wipeAt = 0;
    var last = 0;
    var running = false;

    // The graph paper is drawn from the viewport's left edge and the page's
    // top, neither of which this canvas starts on. Measure the difference and
    // draw everything shifted by it, and the squares line up.
    //
    // It is measured every frame rather than once. This canvas sits below
    // every image on the page, so each lazy one that arrives shifts it, and
    // there is no single moment afterwards that is reliably the last: load
    // fires before the images below the fold have been fetched at all.
    function align() {
      var box = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      // Layout reports where the canvas would like to be; the compositor
      // paints it on a whole device pixel. Line the blocks up with where it
      // actually is, or they sit a fraction of a pixel off the rules.
      var left = Math.round(box.left * dpr) / dpr;
      var top = Math.round(box.top * dpr) / dpr + window.scrollY;
      ox = ((left % CELL) + CELL) % CELL;
      oy = ((top % CELL) + CELL) % CELL;
    }

    function size() {
      canvas.style.marginLeft = "0px";
      var page = bleed.getBoundingClientRect();
      // Floored, and the offset below left fractional: a page 1704.5 wide
      // rounded up is a canvas half a pixel too wide for it, which is a
      // horizontal scrollbar on every page.
      width = Math.max(CELL * 8, Math.floor(page.width));
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(ROWS * CELL * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = ROWS * CELL + "px";
      // Now pull it back out over the container's own margins, so it runs the
      // full width of the page rather than the width of the text. Measured
      // rather than computed from a breakpoint: the container's inset is a
      // max-width and two paddings that each change on their own.
      canvas.style.marginLeft =
        page.left - canvas.getBoundingClientRect().left + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false; // the field's dots stay square at any pixel ratio
      align();
      // The last column has to fit whole once the shift is taken off.
      return Math.max(8, Math.floor((width + ox - (CELL - GAP)) / CELL) + 1);
    }

    function build() {
      var next = size();
      if (next === cols) return false;
      cols = next;
      board = [];
      for (var r = 0; r < ROWS; r++) board.push(new Array(cols).fill(-1));
      flying = [];
      lit = null;
      wiping = -1;
      return true;
    }

    // top[] and fill[] are kept up to date as pieces land, but a collapse
    // moves every row, so it is cheaper to count the whole board again than
    // to patch them.
    function recount() {
      top = new Array(cols).fill(ROWS);
      fill = new Array(ROWS).fill(0);
      busy = new Array(cols).fill(0);
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < cols; c++) {
          if (board[r][c] < 0) continue;
          fill[r]++;
          if (r < top[c]) top[c] = r;
        }
      }
      flying.forEach(function (p) {
        for (var i = 0; i < p.form.w; i++) busy[p.col + i]++;
      });
    }

    // Where this form comes to rest in this column, from the stack heights
    // alone. Copying the board to try a placement would mean a few hundred
    // copies of a 2500 cell array every time a piece enters.
    function landing(form, col) {
      var row = ROWS;
      for (var dx = 0; dx < form.w; dx++) {
        var limit = top[col + dx] - 1 - form.low[dx];
        if (limit < row) row = limit;
      }
      return row;
    }

    // How good the well looks afterwards: a completed line is worth a lot, a
    // hole sealed under an overhang costs a lot, and the rest is a mild
    // preference for low and even.
    function score(form, col, row) {
      var holes = 0;
      var stack = 0;
      for (var dx = 0; dx < form.w; dx++) {
        holes += top[col + dx] - 1 - form.low[dx] - row;
        stack += ROWS - Math.min(top[col + dx], row + form.high[dx]);
      }

      var lines = 0;
      for (var ly = 0; ly < form.h; ly++) {
        var r = row + ly;
        if (r >= 0 && fill[r] + form.rows[ly] === cols) lines++;
      }

      // Bumpiness against the neighbours on either side, not the whole well:
      // only this corner of it is being changed.
      var bumps = 0;
      var prev = null;
      for (var dx2 = -1; dx2 <= form.w; dx2++) {
        var c = col + dx2;
        if (c < 0 || c >= cols) {
          prev = null;
          continue;
        }
        var t = dx2 >= 0 && dx2 < form.w ? Math.min(top[c], row + form.high[dx2]) : top[c];
        if (prev !== null) bumps += Math.abs(t - prev);
        prev = t;
      }

      return lines * 30 - holes * 12 - stack * 0.5 - bumps * 0.6;
    }

    function free(col, w) {
      for (var i = 0; i < w; i++) {
        if (busy[col + i]) return false;
      }
      return true;
    }

    // Try every rotation in every free column and keep the best landing.
    function plan(only) {
      var forms = FORMS[(Math.random() * FORMS.length) | 0];
      var best = null;
      for (var f = 0; f < forms.length; f++) {
        var form = forms[f];
        for (var col = 0; col + form.w <= cols; col++) {
          if (only >= 0 && col !== Math.min(only, cols - form.w)) continue;
          if (!free(col, form.w)) continue;
          var row = landing(form, col);
          if (row < 0) continue; // no room to enter here
          var s = score(form, col, row);
          if (!best || s > best.score) best = { form: form, col: col, row: row, score: s };
        }
      }
      return best;
    }

    function spawn() {
      var pick = wanted >= 0 ? plan(wanted) || plan(-1) : plan(-1);
      wanted = -1;
      if (!pick) {
        // Nowhere left to put anything. Take the well down one row at a time
        // rather than blinking it out, so you can see what happened.
        if (!flying.length) {
          wiping = ROWS - 1;
          wipeAt = 0;
        }
        return;
      }
      for (var i = 0; i < pick.form.w; i++) busy[pick.col + i]++;
      flying.push({
        form: pick.form,
        col: pick.col,
        row: pick.row,
        y: -pick.form.h,
        colour: (Math.random() * SHADES.length) | 0
      });
    }

    function land(p, now) {
      var cells = p.form.cells;
      for (var i = 0; i < cells.length; i++) {
        var x = p.col + cells[i][0];
        var y = p.row + cells[i][1];
        if (y < 0 || y >= ROWS) continue;
        board[y][x] = p.colour;
        fill[y]++;
        if (y < top[x]) top[x] = y;
      }
      for (var j = 0; j < p.form.w; j++) busy[p.col + j]--;

      var done = [];
      for (var r = 0; r < ROWS; r++) {
        if (fill[r] === cols) done.push(r);
      }
      if (done.length) {
        lit = done;
        litAt = now + FLASH;
      }
    }

    function collapse() {
      // The well and the background are on the same lattice, so a line goes
      // out into the page rather than merely vanishing: the row lands behind
      // the well as the row it was, full width, and fades there. A ring here
      // read as something popping at random instead of as the line that went.
      // Off screen it seeds rows that are never drawn, which costs nothing
      // and is why it needs no guard.
      var box = canvas.getBoundingClientRect();
      lit.forEach(function (row) {
        window.dispatchEvent(
          new CustomEvent("field:pulse", {
            detail: {
              shape: "line",
              x: box.left + width / 2,
              y: box.top + row * CELL + CELL / 2,
              w: width
            }
          })
        );
      });

      // All the lines out first, then as many empty rows in at the top.
      // Taking one out and putting one in each time moved every row above
      // it down by one, so with two lines at once the second one taken out
      // was the row above it, and a full line stayed in the well.
      var going = lit;
      board = board.filter(function (row, r) {
        return going.indexOf(r) < 0;
      });
      while (board.length < ROWS) board.unshift(new Array(cols).fill(-1));
      lit = null;
      recount();
      // Everything still in the air was aimed at a row that has just moved.
      flying.forEach(function (p) {
        p.row = landing(p.form, p.col);
      });
    }

    function block(x, y, shade, inset) {
      ctx.fillStyle = inks[shade[0]];
      ctx.globalAlpha = shade[1];
      ctx.fillRect(x * CELL, y * CELL, CELL - inset, CELL - inset);
    }

    function step(now) {
      var dt = Math.min(64, now - last || 16);
      last = now;

      if (wiping >= 0) {
        if (now >= wipeAt) {
          board[wiping].fill(-1);
          wiping--;
          wipeAt = now + WIPE;
          if (wiping < 0) {
            recount();
            nextAt = now + 400;
          }
        }
        draw();
        if (running) window.requestAnimationFrame(step);
        return;
      }

      if (lit) {
        if (now >= litAt) collapse();
      } else {
        if (flying.length < Math.max(1, Math.round(cols / FLIGHT)) && now >= nextAt) {
          spawn();
          nextAt = now + STAGGER;
        }
        for (var i = flying.length - 1; i >= 0; i--) {
          var p = flying[i];
          p.y = Math.min(p.row, p.y + (FALL * dt) / 1000);
          if (p.y >= p.row) {
            flying.splice(i, 1);
            land(p, now);
          }
        }
      }

      draw();
      if (running) window.requestAnimationFrame(step);
    }

    function draw() {
      align();
      ctx.clearRect(0, 0, width, ROWS * CELL);
      ctx.save();
      ctx.translate(-ox, -oy);
      inks = window.field.inks();
      for (var r = 0; r < ROWS; r++) {
        // A completed line closes its joints and prints solid for a moment,
        // one bar. That works in either theme, which a white flash would not.
        var going = lit && lit.indexOf(r) >= 0;
        for (var c = 0; c < cols; c++) {
          if (board[r][c] < 0) continue;
          block(c, r, going ? FLASHED : SHADES[board[r][c]], going ? 0 : GAP);
        }
      }
      // A piece falls a whole square at a time, as in the game, so it is
      // always in the paper's squares. Slid down a pixel at a time, its dots
      // stayed where the paper's are while its edges passed over them, and
      // rows of dots came and went at the edges like a fault (owner, 2026-11-19).
      flying.forEach(function (p) {
        var cells = p.form.cells;
        var y = Math.floor(p.y);
        for (var i = 0; i < cells.length; i++) {
          block(p.col + cells[i][0], y + cells[i][1], SHADES[p.colour], GAP);
        }
      });
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // Start from a well that is already in play. An empty one waiting on an
    // observer that may never fire would just be a gap above the copyright.
    function seed() {
      var h = 2;
      for (var c = 0; c < cols; c++) {
        h = Math.max(0, Math.min(5, h + ((Math.random() * 3) | 0) - 1));
        for (var r = ROWS - h; r < ROWS; r++) {
          board[r][c] = (Math.random() * SHADES.length) | 0;
        }
      }
      recount();
      // Nothing should vanish on the first frame.
      for (var r2 = 0; r2 < ROWS; r2++) {
        if (fill[r2] === cols) {
          board[r2][0] = -1;
          fill[r2]--;
        }
      }
    }

    build();
    seed();
    draw();

    if (still.matches) {
      // nothing further: the seeded well is the whole picture
    } else {
      canvas.addEventListener("pointerdown", function (e) {
        var box = canvas.getBoundingClientRect();
        wanted = Math.max(0, Math.min(cols - 1, ((e.clientX - box.left + ox) / CELL) | 0));
        nextAt = 0; // send one now rather than waiting out the stagger
      });

      // Only run while the footer is actually on screen.
      var onscreen = false;

      function resume() {
        if (running || !onscreen || document.hidden) return;
        running = true;
        last = 0;
        window.requestAnimationFrame(step);
      }

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          onscreen = entries[0].isIntersecting;
          if (onscreen) resume();
          else running = false;
        }).observe(canvas);
      } else {
        onscreen = true;
        resume();
      }

      // The observer fires once. If the tab happened to be in the background
      // at that moment the loop never started, and no later intersection
      // change comes along to start it: coming back has to try again itself.
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) running = false;
        else resume();
      });
    }

    var timer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        if (build()) seed();
        else align();
        draw();
      }, 150);
    });
  })();
})();
