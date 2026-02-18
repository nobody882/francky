# Site vitrine — Percussionniste

Site **HTML / CSS / JavaScript** responsive (mobile + PC) avec :
- **Accueil**, **Biographie**, **Galerie**, **Actualités**, **Contact**
- Galerie filtrable + lightbox
- Actualités filtrables (depuis JSON)
- Contact : formulaire avec validation + anti‑spam (captcha simple + honeypot) + bouton WhatsApp
- Contenu modifiable facilement (sans code complexe)

## Lancer le site (recommandé)

Certaines fonctions (chargement des fichiers `data/*.json`) marchent mieux via un petit serveur local.

### Option A — Python (simple)

Dans PowerShell, dans le dossier du projet :

```powershell
cd C:\Users\USER\Downloads\percussionniste
python -m http.server 8000
```

Puis ouvrir : `http://localhost:8000`

### Option B — Si vous ouvrez en double‑clic

Vous pouvez ouvrir `index.html` en double‑clic, mais selon le navigateur, `fetch` peut bloquer le JSON.  
Dans ce cas, le site utilise un **fallback** (contenu exemple) pour éviter une page vide.

## Modifier les informations (nom, téléphone, WhatsApp…)

Éditez :
- `assets/js/site-config.js`

Champs importants :
- `artistName`
- `phoneE164`
- `email`
- `whatsapp.numberE164NoPlus` (sans le `+`)
- `social.facebook / instagram / youtube`
- `locationApprox`

## Mettre à jour les actualités / activités

Éditez :
- `data/activities.json`

Types possibles :
- `evenement`, `atelier`, `conference`, `temoignage`, `annonce`

## Mettre à jour la galerie (photos / vidéos / audio)

Éditez :
- `data/gallery.json`

### Photos

Ajoutez vos images dans :
- `assets/img/`

Puis mettez `thumb` et `src` dans `data/gallery.json`.

### Vidéos / audio

Ajoutez vos fichiers dans :
- `assets/media/`

Puis mettez `src` dans `data/gallery.json`, par exemple :
- `"src": "assets/media/ma-video.mp4"`
- `"src": "assets/media/mon-audio.mp3"`

Tant que `src` est vide, le site affiche un message “à configurer” (pas de bug).

## Photos “pro” sur la page d’accueil (3 instruments)

Placez 3 photos (idéalement **JPG/WebP**, format paysage) dans :
- `assets/img/photos/djembe.jpg`
- `assets/img/photos/talking-drum.jpg`
- `assets/img/photos/bougarabou.jpg`

Le site affiche ces photos. Si un fichier manque, il bascule automatiquement sur un visuel de secours (SVG) pour éviter une image cassée.


