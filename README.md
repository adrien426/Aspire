# Scarabolide

Jeu 3D de football en voitures à boost, jouable au téléphone (manette tactile ✕ ○ □ △, L1 L2 R1 R2), au clavier ou à la manette. Univers, voitures, stade, musique et code originaux.

## Jouer en ligne

**▶ https://adrien426.github.io/scarabolide/**

| Branche | Adresse |
| --- | --- |
| `main` | https://adrien426.github.io/scarabolide/ |
| toute autre branche | `https://adrien426.github.io/scarabolide/preview/<branche>/` |
| liste des previews | https://adrien426.github.io/scarabolide/preview/ |

Dans l'adresse d'une preview, le nom de la branche est écrit en minuscules, sans accents, et les caractères spéciaux deviennent des `-`.

Le workflow **Pages** (`.github/workflows/pages.yml`) se lance à chaque push : il copie le jeu sur la branche `gh-pages`, attend la mise en ligne, puis affiche le lien dans le résumé du run (onglet *Actions*). La preview d'une branche supprimée est effacée.

La façon de travailler :

1. Chaque demande est faite sur une nouvelle branche.
2. Le push de la branche crée une preview à tester.
3. Quand la preview est validée, la branche est fusionnée dans `main`, ce qui met à jour le site principal.

Réglage unique : *Settings → Pages → Build and deployment → Source : **Deploy from a branch** → Branch : **gh-pages** / **(root)** → Save*.

## Six jeux

Dans **Régler le match** (ou dans le salon en ligne), la ligne **Jeu** choisit entre :

- **Football** : le grand terrain et ses deux buts.
- **Pouvoirs** : toutes les dix secondes, chaque voiture reçoit un pouvoir à lancer (**L3**, la touche **F** ou le bouton à l'écran) : aimant, givre, miel, gelée, essaim, rempart, rafale ou criquet.
- **Alvéoles** : pas de cages. Le sol adverse est fait d'alvéoles de cire ; le ballon les fissure puis les brise, d'autant plus largement qu'il est chargé. Le point est marqué quand il tombe dans un trou.
- **Chercheur** : après la première touche, le ballon fonce tout seul vers le but adverse, de plus en plus vite. Le toucher le renvoie de l'autre côté.
- **Basket** : un parquet plus petit et deux paniers hexagonaux en alvéole. Coup d'envoi par un entre-deux (le ballon est lancé en l'air). **Tir en saut** : percuter le ballon pendant que la voiture monte le soulève franchement.
- **Hockey** : une patinoire à la taille du football et un palet plat, lourd, qui glisse et rebondit sur les bandes.

Les formats vont du 1 contre 1 au 4 contre 4. Les terrains du basket, du hockey et des alvéoles, leurs marquages, leurs plots de boost, les paniers et le palet sont dessinés pour Scarabolide. Les exercices et le tutoriel se font au football.

## Coupe de la Ruche

Depuis l'accueil, **Coupe** : huit équipes, un quart de finale, une demie et la finale, en matchs de 3 minutes. On choisit le jeu, le format et la difficulté. Les adversaires ont leur nom, leurs joueurs, leurs couleurs et leur niveau, qui monte à chaque tour. Le tableau est gardé sur l'appareil : on peut quitter entre deux matchs et reprendre plus tard. Chaque tour gagné rapporte une prime d'expérience.

## Garage et niveaux

Chaque match rapporte de l'expérience (buts, passes, arrêts, victoire). Les niveaux débloquent, dans **Garage** :

- six traînées de nitro (flamme, miel, givre, pré fleuri, comète, prisme) ;
- six accessoires de toit (antennes, fanion, marguerite, hélice, auréole, couronne) ;
- cinq explosions de but (éclats, pollen, essaim, ondes, artifice).

La carrosserie, la livrée, les couleurs, les jantes et la finition sont libres dès le début. En ligne, les amis voient ta voiture avec ses accessoires.

## En ligne

Depuis l'accueil, **En ligne** : choisir un pseudo, **Créer un salon**, puis **Inviter avec un lien** (le lien porte le code du salon, `?salon=CODE`). Les amis ouvrent le lien, choisissent un pseudo et rejoignent.

- De 2 à 8 joueurs, en 1v1, 2v2, 3v3 ou 4v4. Les places libres sont tenues par des bots, si l'hôte le veut.
- L'hôte choisit le jeu, le format, le niveau des bots et la durée ; ses options spéciales valent pour tout le salon.
- Arrivée en cours de match : le nouveau prend la voiture d'un bot. Si un joueur part, un bot prend sa place.
- Messages rapides comme en solo ; le ralenti est passé quand tous les joueurs le demandent.
- Les matchs entre amis ne comptent pas pour le rang (voir Classé).

Il n'y a pas de serveur de jeu. Le service public de [PeerJS](https://peerjs.com) sert à se trouver avec le code, puis les appareils communiquent directement (WebRTC). L'appareil de l'hôte fait tourner le match ; chaque invité prédit l'action pour que ses commandes répondent tout de suite.

Limites :

- L'hôte doit garder le jeu à l'écran : un téléphone met en pause les pages cachées.
- Sur certains réseaux (données mobiles, Wi-Fi d'entreprise), la connexion passe par le relais gratuit de PeerJS, plus lent, ou échoue.
- Les joueurs d'un salon peuvent voir l'adresse IP des autres : inviter des gens qu'on connaît.

## Classé

Depuis l'accueil, **Classé** : sept files (Duel 1 contre 1, Double 2 contre 2, Trio 3 contre 3, Basket 2 contre 2, Hockey, Pouvoirs et Alvéoles 3 contre 3), chacune avec son propre rang, de Bronze à Légende de la Ruche.

- Les dix premiers matchs d'une file sont des placements : le rang y bouge vite. Ensuite, promotions et rétrogradations.
- Matchs de 5 minutes aux règles standard, prolongation au but en or.
- Le jeu cherche d'abord de vrais joueurs (case « Chercher de vrais joueurs »). Il n'y a pas de serveur : quelques files au nom connu sont ouvertes sur le service de PeerJS ; le premier arrivé attend, les suivants le rejoignent, les équipes sont équilibrées et les places libres tenues par des bots. Si personne ne vient au bout de 25 secondes, le match se joue contre des bots du niveau du joueur (ils s'arrêtent au niveau expert).
- Quitter un match classé, ou fermer le jeu en plein match, compte comme une défaite. Si l'adversaire qui héberge le match s'en va, on gagne ; une coupure de réseau n'est comptée pour personne.

Limites : le rang est gardé sur chaque appareil, il n'y a pas de classement mondial et il n'est pas infalsifiable (il faudrait un serveur à nous). Avec un vrai joueur, la connexion est directe : chacun peut voir l'adresse IP de l'autre.

**Jouer** reste le match amical : il ne change pas le rang.

## Apprendre à jouer

Neuf étapes guidées, une commande à la fois, avec le bouton à presser qui clignote (environ 2 minutes, chaque étape peut être passée). Pour un nouveau joueur, le bouton est sur l'accueil ; il reste ensuite en tête de la liste Entraînement.

## Dimensions et physique

L'arène du football et du hockey, le ballon, les vitesses, les sauts, les pirouettes et le boost reprennent les valeurs mesurées et publiées par la communauté pour le jeu de référence du genre ([RocketSim](https://github.com/ZealanL/RocketSim), [wiki RLBot](https://github.com/RLBot/RLBot/wiki/Useful-Game-Values)), à raison de 32 unités d'origine par mètre : terrain de 256 × 320 m, buts de 56 × 20 m, vitesse maximale de 72 m/s. La disposition des plots de boost, les voitures, le stade et le code sont propres à Scarabolide.

Les gestes du genre fonctionnent : demi-tour salto et « speed flip » (on annule la pirouette en poussant le stick à l’opposé), flick, wave dash, recharge de pirouette sur le ballon, aérien rapide. La physique avance à 120 Hz et l’image est calculée entre deux pas, sans saccade sur les écrans à 90 ou 120 images par seconde.

## Réglages

Les valeurs par défaut sont celles, courantes, des joueurs confirmés du genre (champ de vision 110, distance 270, hauteur 110, angle −4, sans tremblement). Sur un écran plus large que 16:9, comme celui d'un téléphone en paysage, le champ est un peu resserré pour que buts et voitures restent bien visibles. Dans **Réglages** :

- caméra, sensibilités, zones mortes, taille et opacité des boutons tactiles ;
- boutons réassignables pour la manette et le tactile (saut, boost, glisse, caméra, tonneaux, gaz, frein, regard arrière) ; choisir un bouton déjà pris échange les deux ;
- taille du score et de la jauge, noms au-dessus des voitures, messages rapides ;
- volumes séparés : général, moteur et boost, public, musique des menus.

L'écran Match propose des options spéciales (boost, gravité, ballon, démolitions, vitesse, limite de buts) ; un match ainsi modifié ne compte pas dans le palmarès.

## Caméra

- **Caméra ballon** (△) : derrière la voiture, dans l'axe du ballon. Pour un ballon haut, elle descend sous la voiture et regarde en l'air.
- **Caméra voiture** : au sol elle suit le nez et bascule avec les parois ; en l'air elle suit la trajectoire, sans tourner avec les tonneaux ni les flips.
- Les parois vitrées se laissent traverser ; la voiture reste toujours à l'écran, au-dessus de la jauge de boost.
- Trois réglages tout prêts (Conseillée, Aérienne, Vue large), et au choix : bouton de caméra à maintenir, stick droit inversé.

## Manette

Au doigt, les commandes sont placées comme sur une vraie manette : L2 et R2 aux coins avec L1 et R1 dessous, croix directionnelle et stick gauche à gauche, △ ○ ✕ □ et stick droit à droite, Share et Options de chaque côté du score (au centre du panneau quand le téléphone est tenu droit).

- La croix envoie des messages rapides : une direction pour le thème, une autre pour la phrase. En entraînement libre, elle renvoie le ballon : ▲ le lance en l’air, ◀ ▶ fait une passe, ▼ le pose sur le toit.
- Share maintenu affiche le tableau des scores (nouveau ballon en entraînement libre).
- Le stick droit regarde autour ; tenu sans bouger, il regarde derrière (R3).
- Des boutons de tonneau en plus, près du pouce, s'activent dans Réglages.
- Les vibrations suivent les frappes, les buts et les démolitions (téléphone Android et manette branchée).

## Sur téléphone

Ouvrir le lien, puis dans le menu du navigateur « Ajouter à l'écran d'accueil » : le jeu se lance ensuite en plein écran, sans barre d'adresse (sur iPhone, c'est la seule façon d'avoir le plein écran). La connexion reste nécessaire.

L'écran reste allumé pendant une partie et le son se coupe quand on quitte l'application. La musique des menus, composée pour le jeu, démarre au premier toucher et se tait pendant les matchs. La qualité d'image se règle seule et baisse si l'image rame ; *Réglages → Afficher les images par seconde* montre ce que donne le téléphone.

## Lancer

Pages statiques, sans compilation. three.js, PeerJS (pour le jeu en ligne) et les polices viennent d'un CDN.

```bash
python3 -m http.server 8080
```

Dans une application Blazor, copier `index.html`, `style.css` et les fichiers `.js` dans `wwwroot/scarabolide` et créer un lien vers `scarabolide/index.html`.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `physics.js` | Arène, ballon, voitures, collisions, prédiction de trajectoire (pas fixe de 120 Hz, sans dépendance au rendu) |
| `modes.js` | Règles des modes Pouvoirs, Alvéoles et Chercheur, sans dépendance au rendu |
| `bots.js` | Adversaires et coéquipiers ; la table `LEVELS` règle la difficulté |
| `cars.js` | Les six voitures : carrosserie, peinture, jantes, animation |
| `world.js` | Stade, ciel, montagnes, public, pelouse, éclairage |
| `fx.js` | Particules, traînées, explosions, post-traitement |
| `modefx.js` | Décors et effets des modes Pouvoirs, Alvéoles et Chercheur |
| `garage.js` | Traînées, accessoires, explosions de but, niveaux et déblocages |
| `input.js` | Tactile, clavier, manette et sons |
| `music.js` | La musique des menus : partition et synthèse |
| `camera.js` | Caméra de jeu, de ralenti et de menu |
| `net.js` | Jeu en ligne : salon, invitation, synchronisation. Augmenter `NET_V` quand les messages ou la physique changent |
| `ranked.js` | Mode classé : rangs, niveau des bots, recherche d'adversaires |
| `cup.js` | La Coupe de la Ruche : équipes, tableau, résultats |
| `game.js` | Match, entraînements, ralentis, menus, boucle principale |
| `tuto.js` | Le tutoriel « Apprendre à jouer » : ses étapes, ses consignes et leurs réussites |
| `manifest.webmanifest`, `icon-*.png` | Installation sur l'écran d'accueil du téléphone, en plein écran |
| `assets.js` | Ballon, encodé dans le fichier |
| `models.js` | But, filet, chalets et pelouse, construits par le code. Pour utiliser d'autres modèles, remplacer les entrées `cage`, `filet`, `chalet`, `vitres` et `turf` de `ASSETS` |

Les réglages de conduite sont dans `TUNE`, les gabarits dans `CHASSIS` (`physics.js`).

## Crédits

- Ballon : d'après « [Perfect Football / Soccer ball](https://sketchfab.com/3d-models/perfect-football-soccer-ball-b6e6a061f91c477db1a6acb6c0637dd6) » de [anDDDres](https://sketchfab.com/anDDDres), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), recentré et compressé.
- Tout le reste (voitures, stade, buts, chalets, pelouse, sons et musique) est construit par le code.
- Moteur : [three.js](https://threejs.org) r128, licence MIT. Polices : Barlow et Barlow Condensed, licence OFL.
