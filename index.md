---
layout: page
title: Data scientist
description: >-
  Théo Taburet is a data scientist at Ezako in Antibes, France: detection models
  for underwater sound, and anomaly detection on microcontrollers. Previously
  image forensics, and a PhD in steganography.
---

<div class="lede wide-page">
<h1>Hi, I'm Théo.</h1>
<div class="lede-body" markdown="1">
<p class="eyebrow">Théo&nbsp;Taburet &middot; data&nbsp;science &middot; Antibes</p>

I'm a data scientist at [Ezako](https://www.ezako.com/) in Antibes. Most of what I
do is detection: right now, picking out specific sounds in hours of underwater
recordings, and spotting when a sensor starts behaving strangely.
</div>
</div>

At Ezako I train **YOLO and RF-DETR** detectors to annotate underwater sound. I also
work on **anomaly detection for MEMS sensors**, with small 1D CNNs that we quantise
so they run on an STM32 microcontroller.

Before that I worked on images for about six years. My PhD in applied mathematics,
at École Centrale de Lille, was about steganography, which means hiding a message in
a photo so that it looks like normal camera noise. Then I did a postdoc at Université
de La Rochelle on the opposite problem: detecting edited receipts and JPEG files that
were compressed twice. I wrote [an interactive explainer]({{ '/posts/natural-steganography-jpeg/' | relative_url }})
of the main result of my thesis.

## What I work with

- **Machine learning**: deep learning, CNNs, object detection (YOLO, RF-DETR), anomaly detection, segmentation
- **Embedded ML**: quantised 1D CNNs on STM32 microcontrollers
- **Signals and images**: underwater sound, MEMS sensors, image processing, image forensics
- **Tools**: Python, PyTorch, OpenCV, FastAPI, Docker, CI/CD

## Side projects

The big one at the moment is [**diapason**](https://diapason.fm). One person plays
music from their phone, the people around them scan a QR code, and all their portable
speakers play the same thing at the same time. It runs in the browser, so nobody has
to install anything. The server is written in Rust and the client in WebAssembly.
Most of the work went into keeping everyone's clock in sync.

The [projects page]({{ '/projects/' | relative_url }}) goes into more detail, and has
a few smaller things too, like a halftone print effect in WebGL and a tool that turns
a burst of photos into a looping video.

## Outside work

I ride my bike a lot, often further than I meant to. I co-founded
[Pignon des Charentes](https://www.instagram.com/pignon_des_charentes/), a group that
organises treasure hunts by bike around La Rochelle, with riddles to solve on the way.
I made [Ravitools](https://theotaburet.github.io/Ravitools/) because on long rides I
kept running low on water with no signal to look up the next tap.

I also take photos, mostly on those rides.

<div class="moods">
<figure class="mood">
{% include smiley.html mood="happy" %}
<figcaption><span class="mood-label">Good at</span>Spotting the outlier in a plot.</figcaption>
</figure>
<figure class="mood">
{% include smiley.html mood="sad" %}
<figcaption><span class="mood-label">Hopeless at</span>Stopping before the 200th kilometre.</figcaption>
</figure>
</div>

## Contact

- Email: [theo.taburet@protonmail.com](mailto:theo.taburet@protonmail.com)
- GitHub: [@theotaburet](https://github.com/theotaburet)
- LinkedIn: [theotaburet](https://www.linkedin.com/in/theotaburet)
- CV: [English]({{ '/assets/pdf/CV_TABURET_Theo_English.pdf' | relative_url }}) · [Français]({{ '/assets/pdf/CV_TABURET_Theo_French.pdf' | relative_url }})
