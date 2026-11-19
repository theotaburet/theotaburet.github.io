---
icon: fas fa-diagram-project
order: 4
description: >-
  Projects by Théo Taburet: diapason, a group radio synced across phones;
  Ravitools, for cycling GPX files; natural steganography; a CMYK halftone
  press; Boomerang.
image:
  path: /assets/img/og/projects.jpg
  alt: diapason, Ravitools, natural steganography and Boomerang, in a two-by-two grid
---

<div class="lede wide-page">
<h1>Projects.</h1>
<div class="lede-body" markdown="1">
<p class="eyebrow">Théo&nbsp;Taburet &middot; side&nbsp;projects&nbsp;and&nbsp;research</p>

Things I've made, mostly in my spare time, plus the research from my PhD. Most of
them started because I wanted the tool myself. Several run right here in the page,
so you can try them.
</div>
</div>

<div class="project-cards">
<div class="project-card" data-cursor="fork">
<a class="project-card__media" href="#diapason" tabindex="-1" aria-hidden="true"><img src="/assets/img/projects/diapason.jpg" alt="" loading="lazy"></a>
<h2><a href="#diapason">diapason</a></h2>
<p>Play music from your phone on everyone's speakers at once, in sync.</p>
</div>
<div class="project-card" data-cursor="wheel">
<a class="project-card__media" href="#ravitools" tabindex="-1" aria-hidden="true"><img src="/assets/img/projects/ravitools.jpg" alt="" loading="lazy"></a>
<h2><a href="#ravitools">Ravitools</a></h2>
<p>Adds water, food and campsites to a GPX route, for long rides with no signal.</p>
</div>
<div class="project-card" data-cursor="grain">
<a class="project-card__media" href="#stego" tabindex="-1" aria-hidden="true"><img src="/assets/img/projects/steganography.jpg" alt="" loading="lazy"></a>
<h2><a href="#stego">Natural steganography</a></h2>
<p>Hiding data in a JPEG as if it were the camera's own noise. My PhD.</p>
</div>
<div class="project-card">
<a class="project-card__media" href="#halftone" tabindex="-1" aria-hidden="true"><canvas data-halftone="/assets/img/projects/halftone.jpg" data-depth="/assets/img/projects/halftone-depth.png"></canvas></a>
<h2><a href="#halftone">CMYK halftone</a></h2>
<p>A photo redrawn as moving CMYK or risograph dots, in WebGL. Works on your own photos.</p>
</div>
<div class="project-card">
<a class="project-card__media" href="#boomerang" tabindex="-1" aria-hidden="true"><video src="/assets/img/projects/boomerang.mp4" poster="/assets/img/projects/boomerang.jpg" autoplay muted loop playsinline></video></a>
<h2><a href="#boomerang">Boomerang</a></h2>
<p>Turns a burst of photos into a back-and-forth looping video, in the browser.</p>
</div>
</div>
<script>matchMedia("(prefers-reduced-motion: reduce)").matches && document.querySelector(".project-card video").removeAttribute("autoplay");</script>


## diapason {#diapason}

<div class="deploys" data-cursor="fork">
<span><a href="https://diapason.fm">diapason.fm</a> <em class="env">production</em></span>
<span><a href="https://diapason.studio">diapason.studio</a> <em class="env">staging</em></span>
</div>

One person picks the music and everyone around plays it on their own portable
speaker at the same time. Each phone streams the audio and sends it to its speaker
over Bluetooth or a cable. The more people join, the louder it gets.

Sending the audio is the easy part. Getting every phone to play the same sample at
the same moment is harder: each phone has its own clock and mobile networks have
unpredictable delays. If the phones drift even a little apart, you hear an echo
instead of one sound, so most of my time went into the synchronisation.

To start, you create a station and get a six-character code and a QR code. The
source can be a link, a playlist, your microphone, or whatever your computer is
already playing. The others scan the code, connect their speaker, and that's it.
Someone who joins late starts in sync with the rest.

There's no app to install and no account, it all runs in the browser. Playback keeps
going when a phone locks its screen or switches from Wi-Fi to 4G. You can also let
listeners vote on the next song.

I originally made it for group bike rides.

<p class="stack"><span>Rust</span><span>axum</span><span>WebAssembly</span><span>TypeScript</span><span>Astro</span><span>Opus</span><span>Web Audio</span><span>PWA</span></p>

## Ravitools {#ravitools}

<div class="deploys" data-cursor="wheel">
<span><a href="https://theotaburet.github.io/Ravitools/">Try it</a> <em class="env">demo</em></span>
<span><a href="https://github.com/theotaburet/Ravitools">Source</a> <em class="env">GitHub</em></span>
</div>

Ravitools adds points of interest (water, food, campsites) to a GPX file so you
have them offline. On long rides you often lose signal in exactly the places where
you'd want to look up the next tap.

You load a route and Ravitools queries OpenStreetMap for drinking water, food shops,
restaurants, campsites and shelters, toilets and bike shops along it. The search
follows the track instead of using a bounding box, and each place is kept or dropped
based on its actual distance to the route. You set that distance, so it can be small
in town and larger in empty areas. Duplicates are merged when they're the same stop
on the road.

The elevation profile is coloured by gradient, and it highlights stretches with no
water or no shop over a length you choose. You can export the result as GPX, KML,
KMZ, GeoJSON or OsmAnd GPX, and load it on a GPS or phone before you leave.

The demo runs entirely in your browser. Your route isn't uploaded anywhere, the
browser queries OpenStreetMap directly. The full version also looks each place up on
the web, which needs a server, so the demo skips that step.

<p class="stack"><span>TypeScript</span><span>React</span><span>Leaflet</span><span>GPX</span><span>OpenStreetMap</span></p>

## Natural steganography in the JPEG domain {#stego}

*PhD research, 2017–2020*

A steganography scheme that models the sensor noise of a camera, so that the hidden
message looks statistically like ordinary photonic noise. The main result is a
closed-form covariance matrix of the stego signal in the DCT domain. At JPEG quality
100 it carries about two bits per non-zero AC coefficient, and a detector is still
wrong more than 40% of the time (P<sub>E</sub> ≥ 40%). Random guessing would be
wrong 50% of the time.

<p class="stack"><span>Python</span><span>MATLAB</span><span>DCT</span><span>Steganalysis</span></p>

The scheme splits the 8×8 blocks of a JPEG into four interleaved lattices and
embeds into them one after the other, so each lattice can be conditioned on the ones
already written. Each cell below is a block. Hover or tap one to see everything it
depends on, step by step.

<div id="dct-grid" data-quiet></div>
<script src="{{ '/assets/js/block-dependency-grid.js' | relative_url }}"></script>

I wrote a longer article, [Hiding a message in the noise of a camera]({{ '/posts/natural-steganography-jpeg/' | relative_url }}),
that goes through the whole scheme with interactive figures, from the sensor to the
JPEG file. The papers are on the [publications]({{ '/publications/' | relative_url }}) page.

## CMYK halftone {#halftone}

<div class="halftone-studio">
<canvas class="halftone" data-halftone="/assets/img/projects/halftone.jpg" data-depth="/assets/img/projects/halftone-depth.png" role="img" aria-label="Fans waving yellow flags round the Stade Rochelais bus under red flare smoke, printed in cyan, magenta, yellow and black dots"></canvas>
<form class="halftone-tools" hidden>
<input type="file" accept="image/*" hidden>
<div data-view="root"><button type="button" data-pick><b>Photo</b><span></span></button><button type="button" data-open="inks"><b>Inks</b><span></span></button><button type="button" data-open="screen"><b>Screen</b><span></span></button><button type="button" data-open="motion"><b>Motion</b><span></span></button><button type="button" data-open="wear"><b>Wear</b><span></span></button><button type="button" data-open="sheet"><b>Sheet</b><span></span></button><button type="button" data-open="export"><b>Export</b><span></span></button><p><button type="button" data-reroll>New press</button><button type="reset">Reset</button></p></div>
<div data-view="topic" inert>
<p><button type="button" data-back>Settings</button><b></b><span></span></p>
<div>
<div data-topic="inks"><div class="step" role="radiogroup" aria-label="Ink set"><span>Ink set</span><p><label><input type="radio" name="inks" value="cmyk" checked><span></span>CMYK</label><label><input type="radio" name="inks" value="pink-blue"><span></span>Fluo pink, blue</label><label><input type="radio" name="inks" value="pink-blue-yellow"><span></span>Fluo pink, blue, yellow</label><label><input type="radio" name="inks" value="sunflower-black"><span></span>Sunflower, black</label><label><input type="radio" name="inks" value="teal-orange"><span></span>Teal, orange</label><label><input type="radio" name="inks" value="aqua-red"><span></span>Aqua, red</label><label><input type="radio" name="inks" value="random"><span></span>Random</label></p><p data-drawn hidden>Drawn: <b></b></p><small>Process inks on an off-white sheet, or two or three of a risograph’s drums on cream. Random draws two or three riso inks, and draws again at each click.</small></div></div>
<div data-topic="screen"><div class="step"><label><span>Dots</span><input type="range" name="dots" min="120" max="640" step="20" value="320"><output></output></label><small>Dots across the photo’s short side: the more, the finer.</small><label><span>Disorder</span><input type="range" name="disorder" min="0" max="100" step="10" value="50" data-unit=" %"><output></output></label><small>Noise in the dither, which breaks up its regular patterns.</small><label><span>Blur</span><input type="range" name="soft" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>How far the ink bleeds round each dot.</small></div></div>
<div data-topic="motion"><div class="step"><label><span>Shake</span><input type="range" name="shake" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>The whole sheet jolts twelve times a second. At 0 the print holds still.</small><label><span>Depth</span><input type="range" name="depth" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>How far the plates part with distance: the relief.</small><label><span>Off register</span><input type="range" name="register" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>How far the plates sit and wander apart.</small></div></div>
<div data-topic="wear"><div class="step"><label><span>Scratches</span><input type="range" name="scratches" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>How many scratches mark the plates.</small><label><span>Scratch strength</span><input type="range" name="scratchStrength" min="0" max="100" step="10" value="70" data-unit=" %"><output></output></label><small>How much they show.</small><label><span>Starved ink</span><input type="range" name="starve" min="0" max="100" step="10" value="0" data-unit=" %"><output></output></label><small>Patches where the ink didn’t take.</small></div></div>
<div data-topic="sheet"><div class="step"><div role="radiogroup" aria-label="Format"><span>Format</span><p><label><input type="radio" name="format" value="photo" checked><span></span>Original</label><label><input type="radio" name="format" value="square"><span></span>Square</label><label><input type="radio" name="format" value="landscape"><span></span>Landscape</label><label><input type="radio" name="format" value="portrait"><span></span>Portrait</label></p></div><div role="radiogroup" aria-label="Background"><span>Background</span><p><label><input type="radio" name="ground" value="paper" checked><span style="background: #f2f2f5"></span>Paper</label><label><input type="radio" name="ground" value="white"><span style="background: #fff"></span>White</label><label><input type="radio" name="ground" value="black"><span style="background: #000"></span>Black</label><label><input type="radio" name="ground" value="other"><input type="color" value="#e8d5b0" aria-label="Other">Other</label></p></div><label><span>Padding</span><input type="range" name="padding" min="0" max="25" step="1" value="0" data-unit=" %"><output></output></label><small>Room round the photo, as a share of the sheet’s short side.</small><label><span>Grain</span><input type="range" name="grain" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>The sheet’s grain.</small></div></div>
<div data-topic="export" data-cascade><div class="step" role="radiogroup" aria-label="File"><span>File</span><p><label><input type="radio" name="file" value="gif">GIF</label><label><input type="radio" name="file" value="mp4" checked>MP4</label></p><small>A GIF loops forever but weighs more; an MP4 is lighter and runs as long as you choose.</small></div><div class="step" role="radiogroup" aria-label="Size"><span>Size</span><p><label><input type="radio" name="size" value="1080" checked>1080p</label><label><input type="radio" name="size" value="1440">2K</label><label><input type="radio" name="size" value="2160">4K</label></p><small>The file’s short side, in pixels.</small></div><div class="step" data-video><label><span>Loops</span><input type="range" name="loops" min="1" max="15" step="1" value="3"><output></output></label><p>Length of the video <output data-length></output></p><small>Each loop lasts 2 seconds.</small></div><div class="step"><span>Your file</span><dl><dt>File</dt><dd data-file></dd><dt>Size</dt><dd data-px></dd><dt>Length</dt><dd data-length data-gif="loops forever"></dd></dl><button type="button" data-save>Download</button></div></div>
</div>
<p><button type="button" data-prev>Previous</button><button type="button" data-next data-done="Done">Next</button></p>
</div>
</form>
<p class="halftone-note" hidden><small aria-live="polite" data-busy="Working out what is near and what is far…">Or drop or paste a photo on the print. It stays in your browser.</small></p>
</div>

In 2021 Matt DesLauriers posted [a photo rebuilt from dithered CMYK plates](https://x.com/mattdesl/status/1402284658671378432),
and [in a reply](https://x.com/mattdesl/status/1402318658941108224) he explained how: split the image into cyan,
magenta, yellow and black, dither each layer to a bitmap, then draw a circle of that ink on each dot, with the
layers multiplied together. He didn't explain the animation, which is what gives the image its depth. I rebuilt
it in the browser and compared my version with his video frame by frame until the motion matched.

The still image follows his method, with Floyd-Steinberg dithering. The circles are a bit larger than their
cells, the way ink spreads on paper, so each plate is dithered slightly lighter to compensate. The colours are
printing ink colours rather than screen RGB, on off-white paper.

The whole sheet shakes twelve times a second by less than a dot, and each plate also drifts a little on its own.
I measured both from the video. For depth, I estimate a depth map with Depth Anything, a neural network that
predicts distance from a single image. Each plate is then drawn from a slightly different, moving viewpoint, so
near objects shift one way, far ones the other way, and the middle distance stays still. In his video the shift
is proportional to nearness to the power 0.3. Each new print gets random shake, register and scratch values
around those settings.

I ran into two problems. The first was moiré. Floyd-Steinberg isn't random: it forms chains of dots, and
checkerboards around 50% ink, and each plate has its own. When you overlay two almost regular patterns you get
slow interference waves, and they move when the plates move. Adding noise to the threshold broke up the rows
but not the chains. So now the threshold is modulated with blue noise, a tile of thresholds ordered so that
the cells under each one are spread as evenly as possible (Ulichney's void-and-cluster method), and each plate
reads the tile at a different offset. Error diffusion still preserves tone and edges, the dots are evenly
spread, and the plates no longer share a pattern that could interfere. The dots are also slightly offset from
the centre of their cells, because on a shared grid the overlap between two plates would depend on their
offset, which changes with depth.

The second problem was at the edges of close objects. Moving each dot according to the depth under it piled
dots up on one side of a flag and left a hole on the other, and the holes opened and closed as the viewpoints
moved. Now each pixel looks up its ink at the position its depth points to, so dots can't pile up or leave
gaps. On its own, that lets the background eat into the edge of the flag, so I first dilate the depth map a
little past the outline of near objects and blur it. The flag then moves as one piece, and the plate stretches
over what's just behind it.

The Riso ink sets use two or three risograph inks on cream paper. CMYK separation doesn't apply to them, so
each set gets its own: the amount of each ink that best reproduces the colour, by least squares on the inks'
optical densities.

<p class="stack"><span>WebGL2</span><span>GLSL</span><span>JavaScript</span></p>

<script src="{{ '/assets/js/cmyk-halftone.js' | relative_url }}"></script>

## Boomerang {#boomerang}

<div class="deploys">
<span><a href="https://theotaburet.github.io/boomerang/">Try it</a> <em class="env">demo</em></span>
<span><a href="https://github.com/theotaburet/boomerang">Source</a> <em class="env">GitHub</em></span>
</div>

You drop in a few photos taken in burst mode, and Boomerang plays them forwards then
backwards as a looping video for Instagram, Reels or TikTok. It can be square,
portrait or landscape, with a coloured border if you want one.

The loop previews live on a canvas while you adjust it, and the video is only encoded
when you export. The photos are decoded, rotated according to their EXIF data and
fitted to the frame in parallel web workers. Then ffmpeg, compiled to WebAssembly,
encodes them to H.264 in another worker, in a format the apps accept. It started as a
Python script. Now everything happens on your device and nothing gets uploaded.

The horse at the top of this page is *Sallie Gardner at a Gallop*, the eleven photos
Eadweard Muybridge took in 1878 with a row of cameras that the horse triggered as it
ran past. It's one of the first photo bursts ever taken, and I ran it through
Boomerang.

<p class="stack"><span>Astro</span><span>React</span><span>TypeScript</span><span>ffmpeg.wasm</span><span>Web Workers</span></p>
