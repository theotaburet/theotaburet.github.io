---
layout: page
lang: fr-FR
title: Data scientist
permalink: /fr/
description: >-
  Théo Taburet est data scientist chez Ezako à Antibes : détection de sons
  sous-marins et détection d'anomalies sur microcontrôleurs. Avant cela,
  investigation d'images et thèse en stéganographie.
---

<div class="lede wide-page">
<h1>Bonjour, moi c'est Théo.</h1>
<div class="lede-body" markdown="1">
<p class="eyebrow">Théo&nbsp;Taburet &middot; data&nbsp;science &middot; Antibes</p>

Je suis data scientist chez [Ezako](https://www.ezako.com/), à Antibes. Je fais
surtout de la détection : en ce moment, retrouver des sons précis dans des heures
d'enregistrements sous-marins, et repérer quand un capteur se met à faire n'importe
quoi.
</div>
</div>

Chez Ezako, j'entraîne des détecteurs **YOLO et RF-DETR** pour annoter des sons
sous-marins. Je travaille aussi sur la **détection d'anomalies pour des capteurs
MEMS**, avec de petits CNN 1D qu'on quantifie pour qu'ils tournent sur un
microcontrôleur STM32.

Avant ça, j'ai travaillé environ six ans sur l'image. Ma thèse de mathématiques
appliquées, à l'École Centrale de Lille, portait sur la stéganographie, c'est-à-dire
cacher un message dans une photo pour qu'il ressemble au bruit normal de l'appareil.
Ensuite, en post-doc à l'Université de La Rochelle, j'ai travaillé sur le problème
inverse : détecter des tickets de caisse retouchés et des JPEG compressés deux fois.
J'ai écrit [un article interactif]({{ '/posts/natural-steganography-jpeg/' | relative_url }})
(en anglais) sur le résultat principal de ma thèse.

## Avec quoi je travaille

- **Machine learning** : deep learning, CNN, détection d'objets (YOLO, RF-DETR), détection d'anomalies, segmentation
- **IA embarquée** : CNN 1D quantifiés sur microcontrôleurs STM32
- **Signal et image** : sons sous-marins, capteurs MEMS, traitement d'image, analyse forensique d'images
- **Outils** : Python, PyTorch, OpenCV, FastAPI, Docker, CI/CD

## Projets perso

Le principal en ce moment, c'est [**diapason**](https://diapason.fm). Une personne
lance de la musique depuis son téléphone, les gens autour scannent un QR code, et
toutes leurs enceintes portables jouent la même chose en même temps. Ça tourne dans le
navigateur, donc personne n'a rien à installer. Le serveur est en Rust et le client en
WebAssembly. L'essentiel du travail, c'était de garder les horloges de tout le monde
synchronisées.

La [page projets]({{ '/fr/projets/' | relative_url }}) donne plus de détails, avec
aussi quelques projets plus petits, comme un effet d'impression tramée en WebGL et un
outil qui transforme une rafale de photos en vidéo qui boucle.

## En dehors du travail

Je fais beaucoup de vélo, souvent plus loin que prévu. J'ai cofondé
[Pignon des Charentes](https://www.instagram.com/pignon_des_charentes/), une asso qui
organise des chasses au trésor à vélo dans La Rochelle, avec des énigmes à résoudre en
route. J'ai fait [Ravitools](https://theotaburet.github.io/Ravitools/) parce que sur
les longues sorties, je tombais souvent à court d'eau sans réseau pour trouver le
prochain robinet.

Je fais aussi des photos, surtout pendant ces sorties.

<div class="moods">
<figure class="mood">
{% include smiley.html mood="happy" %}
<figcaption><span class="mood-label">Fort pour</span>Repérer le point aberrant sur une courbe.</figcaption>
</figure>
<figure class="mood">
{% include smiley.html mood="sad" %}
<figcaption><span class="mood-label">Nul pour</span>M'arrêter avant le 200e kilomètre.</figcaption>
</figure>
</div>

## Contact

- E-mail : [theo.taburet@protonmail.com](mailto:theo.taburet@protonmail.com)
- GitHub : [@theotaburet](https://github.com/theotaburet)
- LinkedIn : [theotaburet](https://www.linkedin.com/in/theotaburet)
- CV : [Français]({{ '/assets/pdf/CV_TABURET_Theo_French.pdf' | relative_url }}) · [English]({{ '/assets/pdf/CV_TABURET_Theo_English.pdf' | relative_url }})
