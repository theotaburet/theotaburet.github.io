---
layout: page
lang: fr-FR
title: Projets
permalink: /fr/projets/
description: >-
  Projets de Théo Taburet : diapason, radio de groupe synchronisée sur les
  téléphones ; Ravitools, pour les traces GPX ; stéganographie naturelle ;
  trame CMJN ; Boomerang.
image:
  path: /assets/img/og/projects.jpg
  alt: diapason, Ravitools, la stéganographie naturelle et Boomerang, en grille de deux sur deux
---

<div class="lede wide-page">
<h1>Projets.</h1>
<div class="lede-body" markdown="1">
<p class="eyebrow">Théo&nbsp;Taburet &middot; projets&nbsp;perso&nbsp;et&nbsp;recherche</p>

Des choses que j'ai faites, surtout sur mon temps libre, plus les travaux de ma
thèse. La plupart sont parties d'un outil dont j'avais besoin moi-même. Plusieurs
tournent directement dans la page, vous pouvez les essayer.
</div>
</div>

<div class="project-cards">
<div class="project-card" data-cursor="fork">
<a class="project-card__media" href="#diapason" tabindex="-1" aria-hidden="true"><img src="/assets/img/projects/diapason.jpg" alt="" loading="lazy"></a>
<h2><a href="#diapason">diapason</a></h2>
<p>Lancer de la musique depuis son téléphone sur les enceintes de tout le monde, en même temps.</p>
</div>
<div class="project-card" data-cursor="wheel">
<a class="project-card__media" href="#ravitools" tabindex="-1" aria-hidden="true"><img src="/assets/img/projects/ravitools.jpg" alt="" loading="lazy"></a>
<h2><a href="#ravitools">Ravitools</a></h2>
<p>Ajoute l'eau, le ravitaillement et les campings à une trace GPX, pour rouler sans réseau.</p>
</div>
<div class="project-card" data-cursor="grain">
<a class="project-card__media" href="#stego" tabindex="-1" aria-hidden="true"><img src="/assets/img/projects/steganography.jpg" alt="" loading="lazy"></a>
<h2><a href="#stego">Stéganographie naturelle</a></h2>
<p>Cacher des données dans un JPEG comme si c'était le bruit de l'appareil. Ma thèse.</p>
</div>
<div class="project-card">
<a class="project-card__media" href="#halftone" tabindex="-1" aria-hidden="true"><canvas data-halftone="/assets/img/projects/halftone.jpg" data-depth="/assets/img/projects/halftone-depth.png"></canvas></a>
<h2><a href="#halftone">Trame CMJN</a></h2>
<p>Une photo redessinée en points CMJN ou risographie qui bougent, en WebGL. Marche avec vos photos.</p>
</div>
<div class="project-card">
<a class="project-card__media" href="#boomerang" tabindex="-1" aria-hidden="true"><video src="/assets/img/projects/boomerang.mp4" poster="/assets/img/projects/boomerang.jpg" autoplay muted loop playsinline></video></a>
<h2><a href="#boomerang">Boomerang</a></h2>
<p>Transforme une rafale de photos en vidéo aller-retour qui boucle, dans le navigateur.</p>
</div>
</div>
<script>matchMedia("(prefers-reduced-motion: reduce)").matches && document.querySelector(".project-card video").removeAttribute("autoplay");</script>


## diapason {#diapason}

<div class="deploys" data-cursor="fork">
<span><a href="https://diapason.fm">diapason.fm</a> <em class="env">production</em></span>
<span><a href="https://diapason.studio">diapason.studio</a> <em class="env">préproduction</em></span>
</div>

Une personne choisit la musique et tout le monde autour la joue sur sa propre
enceinte portable, en même temps. Chaque téléphone reçoit le son et l'envoie à son
enceinte en Bluetooth ou par câble. Plus il y a de monde, plus ça joue fort.

Envoyer le son, c'est la partie facile. Faire jouer le même échantillon au même
moment sur tous les téléphones, c'est plus dur : chaque téléphone a sa propre
horloge et les réseaux mobiles ont des délais imprévisibles. Dès que les téléphones
se décalent un peu, on entend un écho au lieu d'un seul son, donc la plus grosse
partie du travail a été la synchronisation.

Pour commencer, on crée une station et on obtient un code à six caractères et un QR
code. La source peut être un lien, une playlist, votre micro, ou ce que votre
ordinateur est déjà en train de jouer. Les autres scannent le code, branchent leur
enceinte, et c'est tout. Quelqu'un qui arrive en retard démarre calé sur les autres.

Pas d'appli à installer ni de compte à créer, tout tourne dans le navigateur. La
lecture continue quand un téléphone verrouille son écran ou passe du Wi-Fi à la 4G.
On peut aussi laisser les auditeurs voter pour le morceau suivant.

Au départ, je l'ai fait pour les sorties vélo en groupe.

<p class="stack"><span>Rust</span><span>axum</span><span>WebAssembly</span><span>TypeScript</span><span>Astro</span><span>Opus</span><span>Web Audio</span><span>PWA</span></p>

## Ravitools {#ravitools}

<div class="deploys" data-cursor="wheel">
<span><a href="https://theotaburet.github.io/Ravitools/">Essayer</a> <em class="env">démo</em></span>
<span><a href="https://github.com/theotaburet/Ravitools">Source</a> <em class="env">GitHub</em></span>
</div>

Ravitools ajoute des points d'intérêt (eau, ravitaillement, campings) à un fichier
GPX pour les avoir hors ligne. Sur les longues sorties, on perd souvent le réseau
justement là où on voudrait chercher le prochain robinet.

On charge une trace et Ravitools interroge OpenStreetMap pour trouver les points
d'eau, commerces, restaurants, campings et abris, toilettes et magasins de vélo le
long du parcours. La recherche suit la trace au lieu d'utiliser un rectangle, et
chaque lieu est gardé ou non selon sa vraie distance à la trace. C'est vous qui
réglez cette distance : petite en ville, plus grande là où il n'y a pas grand-chose.
Les doublons sont fusionnés quand il s'agit du même arrêt sur la route.

Le profil d'altitude est coloré selon la pente, et il met en évidence les tronçons
sans eau ou sans commerce au-delà d'une longueur que vous choisissez. Le résultat
s'exporte en GPX, KML, KMZ, GeoJSON ou GPX OsmAnd, à charger sur un GPS ou un
téléphone avant de partir.

La démo tourne entièrement dans votre navigateur. Votre trace n'est envoyée nulle
part, c'est le navigateur qui interroge directement OpenStreetMap. La version
complète cherche aussi chaque lieu sur le web, ce qui demande un serveur, donc la
démo saute cette étape.

<p class="stack"><span>TypeScript</span><span>React</span><span>Leaflet</span><span>GPX</span><span>OpenStreetMap</span></p>

## Stéganographie naturelle dans le domaine JPEG {#stego}

*Travaux de thèse, 2017–2020*

Un schéma de stéganographie qui modélise le bruit de capteur d'un appareil photo,
pour que le message caché ressemble statistiquement à du bruit photonique ordinaire.
Le résultat principal est une forme close de la matrice de covariance du signal
stégo dans le domaine DCT. À la qualité JPEG 100, le schéma transporte environ deux
bits par coefficient AC non nul, et un détecteur se trompe encore plus de 40 % du
temps (P<sub>E</sub> ≥ 40 %). Au hasard, on se tromperait 50 % du temps.

<p class="stack"><span>Python</span><span>MATLAB</span><span>DCT</span><span>Stéganalyse</span></p>

Le schéma découpe les blocs 8×8 d'un JPEG en quatre réseaux entrelacés et écrit
dedans l'un après l'autre, pour que chaque réseau puisse être conditionné par ceux
déjà écrits. Chaque case ci-dessous est un bloc. Survolez-en ou touchez-en une pour
voir tout ce dont elle dépend, de proche en proche.

<div id="dct-grid" data-quiet data-hint="Survolez ou touchez un bloc pour voir sa portée : tout ce dont il dépend, de proche en proche." data-label="Huit fois huit blocs JPEG répartis en quatre réseaux entrelacés : A et C alternent sur les lignes impaires, D et B sur les lignes paires." data-legend="indépendant|dépend de A|dépend de A, B|dépend de A, B, C"></div>
<script src="{{ '/assets/js/block-dependency-grid.js' | relative_url }}"></script>

J'ai écrit un article plus long, [en anglais]({{ '/posts/natural-steganography-jpeg/' | relative_url }}),
qui présente tout le schéma avec des figures interactives, du capteur au fichier
JPEG. Les articles scientifiques sont sur la page [publications]({{ '/fr/publications/' | relative_url }}).

## Trame CMJN {#halftone}

<div class="halftone-studio">
<canvas class="halftone" data-halftone="/assets/img/projects/halftone.jpg" data-depth="/assets/img/projects/halftone-depth.png" role="img" aria-label="Des supporters agitent des drapeaux jaunes autour du bus du Stade Rochelais, sous la fumée rouge des fumigènes, imprimés en points cyan, magenta, jaune et noir"></canvas>
<form class="halftone-tools" hidden>
<input type="file" accept="image/*" hidden>
<div data-view="root"><button type="button" data-pick><b>Photo</b><span></span></button><button type="button" data-open="inks"><b>Encres</b><span></span></button><button type="button" data-open="screen"><b>Trame</b><span></span></button><button type="button" data-open="motion"><b>Mouvement</b><span></span></button><button type="button" data-open="wear"><b>Usure</b><span></span></button><button type="button" data-open="sheet"><b>Feuille</b><span></span></button><button type="button" data-open="export"><b>Exporter</b><span></span></button><p><button type="button" data-reroll>Nouvelle presse</button><button type="reset">Réinitialiser</button></p></div>
<div data-view="topic" inert>
<p><button type="button" data-back>Réglages</button><b></b><span></span></p>
<div>
<div data-topic="inks"><div class="step" role="radiogroup" aria-label="Jeu d’encres"><span>Jeu d’encres</span><p><label><input type="radio" name="inks" value="cmyk" checked><span></span>CMJN</label><label><input type="radio" name="inks" value="pink-blue"><span></span>Rose fluo, bleu</label><label><input type="radio" name="inks" value="pink-blue-yellow"><span></span>Rose fluo, bleu, jaune</label><label><input type="radio" name="inks" value="sunflower-black"><span></span>Tournesol, noir</label><label><input type="radio" name="inks" value="teal-orange"><span></span>Sarcelle, orange</label><label><input type="radio" name="inks" value="aqua-red"><span></span>Aqua, rouge</label><label><input type="radio" name="inks" value="random"><span></span>Au hasard</label></p><p data-drawn hidden>Tirage : <b></b></p><small>Les encres de quadrichromie sur un papier blanc cassé, ou deux ou trois tambours de risographie sur papier crème. Au hasard tire deux ou trois encres de risographie, et retire à chaque clic.</small></div></div>
<div data-topic="screen"><div class="step"><label><span>Points</span><input type="range" name="dots" min="120" max="640" step="20" value="320"><output></output></label><small>Points sur le petit côté de la photo : plus il y en a, plus ils sont fins.</small><label><span>Désordre</span><input type="range" name="disorder" min="0" max="100" step="10" value="50" data-unit=" %"><output></output></label><small>Un bruit dans le tramage, qui casse ses motifs réguliers.</small><label><span>Flou</span><input type="range" name="soft" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>L’encre qui bave autour de chaque point.</small></div></div>
<div data-topic="motion"><div class="step"><label><span>Tremblement</span><input type="range" name="shake" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>La feuille entière secouée douze fois par seconde. À 0, l’image ne bouge plus.</small><label><span>Profondeur</span><input type="range" name="depth" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>Les plaques s’écartent selon la distance : c’est le relief.</small><label><span>Hors repère</span><input type="range" name="register" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>Le décalage des plaques entre elles, et leur dérive.</small></div></div>
<div data-topic="wear"><div class="step"><label><span>Rayures</span><input type="range" name="scratches" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>Combien de rayures marquent les plaques.</small><label><span>Force des rayures</span><input type="range" name="scratchStrength" min="0" max="100" step="10" value="70" data-unit=" %"><output></output></label><small>À quel point elles se voient.</small><label><span>Encre manquante</span><input type="range" name="starve" min="0" max="100" step="10" value="0" data-unit=" %"><output></output></label><small>Des zones où l’encre n’a pas pris.</small></div></div>
<div data-topic="sheet"><div class="step"><div role="radiogroup" aria-label="Format"><span>Format</span><p><label><input type="radio" name="format" value="photo" checked><span></span>Original</label><label><input type="radio" name="format" value="square"><span></span>Carré</label><label><input type="radio" name="format" value="landscape"><span></span>Paysage</label><label><input type="radio" name="format" value="portrait"><span></span>Portrait</label></p></div><div role="radiogroup" aria-label="Fond"><span>Fond</span><p><label><input type="radio" name="ground" value="paper" checked><span style="background: #f2f2f5"></span>Papier</label><label><input type="radio" name="ground" value="white"><span style="background: #fff"></span>Blanc</label><label><input type="radio" name="ground" value="black"><span style="background: #000"></span>Noir</label><label><input type="radio" name="ground" value="other"><input type="color" value="#e8d5b0" aria-label="Autre">Autre</label></p></div><label><span>Marge</span><input type="range" name="padding" min="0" max="25" step="1" value="0" data-unit=" %"><output></output></label><small>L’espace autour de la photo, en part du petit côté de la feuille.</small><label><span>Grain</span><input type="range" name="grain" min="0" max="2" step="0.25" value="1" data-unit="×"><output></output></label><small>Le grain de la feuille.</small></div></div>
<div data-topic="export" data-cascade><div class="step" role="radiogroup" aria-label="Fichier"><span>Fichier</span><p><label><input type="radio" name="file" value="gif">GIF</label><label><input type="radio" name="file" value="mp4" checked>MP4</label></p><small>Un GIF tourne sans fin mais pèse plus lourd ; un MP4 est plus léger et dure ce qu’on veut.</small></div><div class="step" role="radiogroup" aria-label="Taille"><span>Taille</span><p><label><input type="radio" name="size" value="1080" checked>1080p</label><label><input type="radio" name="size" value="1440">2K</label><label><input type="radio" name="size" value="2160">4K</label></p><small>Le petit côté du fichier, en pixels.</small></div><div class="step" data-video><label><span>Boucles</span><input type="range" name="loops" min="1" max="15" step="1" value="3"><output></output></label><p>Durée de la vidéo <output data-length></output></p><small>Chaque boucle dure 2 secondes.</small></div><div class="step"><span>Votre fichier</span><dl><dt>Fichier</dt><dd data-file></dd><dt>Taille</dt><dd data-px></dd><dt>Durée</dt><dd data-length data-gif="en boucle sans fin"></dd></dl><button type="button" data-save>Télécharger</button></div></div>
</div>
<p><button type="button" data-prev>Précédent</button><button type="button" data-next data-done="Terminé">Suivant</button></p>
</div>
</form>
<p class="halftone-note" hidden><small aria-live="polite" data-busy="Calcul de ce qui est près et de ce qui est loin…">Ou glissez ou collez une photo sur l'impression. Elle reste dans votre navigateur.</small></p>
</div>

En 2021, Matt DesLauriers a publié [une photo reconstruite à partir de plaques CMJN tramées](https://x.com/mattdesl/status/1402284658671378432),
et [en réponse à quelqu'un](https://x.com/mattdesl/status/1402318658941108224) il a expliqué comment : séparer
l'image en cyan, magenta, jaune et noir, tramer chaque couche en bitmap, puis dessiner un cercle de l'encre
correspondante sur chaque point, les couches multipliées entre elles. Il n'a pas expliqué l'animation, et c'est
elle qui donne la profondeur. Je l'ai refait dans le navigateur, en comparant avec sa vidéo image par image
jusqu'à ce que le mouvement corresponde.

L'image fixe suit sa méthode, avec un tramage Floyd-Steinberg. Les cercles sont un peu plus grands que leur
cellule, comme l'encre qui s'étale sur le papier, donc chaque plaque est tramée un peu plus claire pour
compenser. Les couleurs sont celles des encres d'imprimerie et pas le RVB de l'écran, sur un papier blanc cassé.

Toute la feuille tremble douze fois par seconde, de moins d'un point, et chaque plaque dérive aussi un peu de
son côté. J'ai mesuré les deux sur la vidéo. Pour la profondeur, j'estime une carte de profondeur avec Depth
Anything, un réseau de neurones qui prédit la distance à partir d'une seule image. Chaque plaque est ensuite
dessinée depuis un point de vue légèrement différent et qui bouge : les objets proches glissent d'un côté, les
lointains de l'autre, et le plan du milieu ne bouge pas. Dans sa vidéo, le décalage suit la proximité à la
puissance 0,3. Chaque nouveau tirage reçoit des valeurs aléatoires de tremblement, de repérage et de rayures
autour de ces réglages.

J'ai eu deux problèmes. Le premier, c'est le moiré. Floyd-Steinberg n'est pas aléatoire : il forme des chaînes
de points, et des damiers autour de 50 % d'encre, et chaque plaque a les siens. Quand on superpose deux motifs
presque réguliers, on obtient des ondes d'interférence lentes, qui bougent avec les plaques. Ajouter du bruit
au seuil cassait les rangées mais pas les chaînes. Donc maintenant le seuil est modulé par un bruit bleu, une
tuile de seuils ordonnés pour que les cellules sous chacun soient réparties le plus régulièrement possible (la
méthode void-and-cluster d'Ulichney), et chaque plaque lit la tuile à un décalage différent. La diffusion
d'erreur garde toujours la tonalité et les contours, les points sont bien répartis, et les plaques n'ont plus
de motif commun qui puisse interférer. Les points sont aussi un peu décalés du centre de leur cellule, parce
que sur une grille commune, le recouvrement de deux plaques dépendrait de leur décalage, qui change avec la
profondeur.

Le deuxième problème était au bord des objets proches. Déplacer chaque point selon la profondeur sous lui
empilait des points d'un côté d'un drapeau et laissait un trou de l'autre, et les trous s'ouvraient et se
refermaient quand les points de vue bougeaient. Maintenant chaque pixel va chercher son encre à la position
qu'indique sa profondeur, donc les points ne peuvent plus s'empiler ni laisser de trous. Seul, ça laisserait
le fond grignoter le bord du drapeau, alors je dilate d'abord un peu la carte de profondeur au-delà du contour
des objets proches, puis je la floute. Le drapeau bouge alors d'un bloc, et la plaque s'étire sur ce qui est
juste derrière.

Les jeux Riso utilisent deux ou trois encres de risographe sur papier crème. La séparation CMJN ne s'applique
pas à elles, donc chaque jeu a la sienne : la quantité de chaque encre qui reproduit le mieux la couleur, par
moindres carrés sur les densités optiques des encres.

<p class="stack"><span>WebGL2</span><span>GLSL</span><span>JavaScript</span></p>

<script src="{{ '/assets/js/cmyk-halftone.js' | relative_url }}"></script>

## Boomerang {#boomerang}

<div class="deploys">
<span><a href="https://theotaburet.github.io/boomerang/">Essayer</a> <em class="env">démo</em></span>
<span><a href="https://github.com/theotaburet/boomerang">Source</a> <em class="env">GitHub</em></span>
</div>

On dépose quelques photos prises en rafale, et Boomerang les joue à l'endroit puis à
l'envers en vidéo qui boucle, pour Instagram, les Reels ou TikTok. Elle peut être
carrée, verticale ou horizontale, avec une bordure de couleur si on veut.

La boucle s'affiche en direct sur un canvas pendant qu'on la règle, et la vidéo n'est
encodée qu'à l'export. Les photos sont décodées, tournées selon leurs données EXIF et
cadrées en parallèle dans des web workers. Ensuite ffmpeg, compilé en WebAssembly,
les encode en H.264 dans un autre worker, dans un format que les applis acceptent.
Au départ c'était un script Python. Maintenant tout se passe sur votre appareil et
rien n'est envoyé.

Le cheval en haut de cette page, c'est *Sallie Gardner au galop*, les onze photos
qu'Eadweard Muybridge a prises en 1878 avec une rangée d'appareils que le cheval
déclenchait en passant. C'est l'une des premières rafales photo de l'histoire, et je
l'ai passée dans Boomerang.

<p class="stack"><span>Astro</span><span>React</span><span>TypeScript</span><span>ffmpeg.wasm</span><span>Web Workers</span></p>
