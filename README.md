# ΗΧΟΔΙΑΚΟΣΜΗΣΗ events — website

**Δοκιμαστική προβολή (GitHub Pages):** https://datamaster-gr.github.io/ixodiakosmisi/

Ενημερώνεται αυτόματα με κάθε push στο `main`.

Στατικό site (HTML/CSS/JS, χωρίς framework). Τα αρχεία στη ρίζα του repo είναι το έτοιμο site και ανεβαίνουν όπως είναι σε οποιοδήποτε static hosting.

## Σελίδα «Έρχεται σύντομα»

Όσο ισχύει `COMING_SOON = True` στην αρχή του `build.py`, το `index.html` είναι μια απλή σελίδα «έρχεται σύντομα» με τηλέφωνο, Viber, WhatsApp, email και social. Η πλήρης αρχική χτίζεται ως `index2.html` (noindex, εκτός sitemap) και όλα τα links «Αρχική» του site δείχνουν εκεί. Για το launch: `COMING_SOON = False`, `python3 build.py .`, push.

## Αλλαγές στο περιεχόμενο

Όλα τα κείμενα και η δομή των σελίδων βρίσκονται στο `build.py`. Μετά από κάθε αλλαγή:

```
python3 build.py .
```

Η εντολή ξαναγράφει όλες τις σελίδες `.html`, το `sitemap.xml` και το `robots.txt`. Τα `css/`, `js/` και `img/` επεξεργάζονται απευθείας.

## Ταχύτητα (PageSpeed)

- **Γραμματοσειρές**: φιλοξενούνται στο `fonts/` (όχι πια από Google Fonts). Τα `@font-face` είναι στην αρχή του `css/style.css`· οι δύο ελληνικές γίνονται preload σε κάθε σελίδα.
- **Carousel αρχικής**: η 1η εικόνα είναι WebP με preload. Οι εικόνες 2 έως 4 έχουν `data-src`/`data-srcset` και φορτώνουν μετά το φόρτωμα της σελίδας (`js/main.js`).
- **WebP**: αν αλλάξει μια από τις `img/hero-banner*.jpg`, `img/hero-dj*.jpg` ή το `img/logo-mark.webp`, τρέχουμε `python3 img_optimize.py` (θέλει Pillow) για να ξαναβγούν τα αντίστοιχα `.webp`.
- **Cache/συμπίεση**: ορίζονται στο `.htaccess`. Τα CSS/JS έχουν `?v=<hash>`, άρα cache 1 έτους χωρίς ρίσκο.

## Φωτογραφίες hero στις σελίδες υπηρεσιών

Κάθε σελίδα υπηρεσίας δείχνει στο hero τη φωτογραφία `img/<όνομα-σελίδας>.jpg`. Για αλλαγή, αντικαθιστάς το αρχείο με το ίδιο όνομα, χωρίς άλλη αλλαγή:

| Σελίδα | Φωτογραφία |
|---|---|
| dj-ixitiki-kalypsi.html | img/dj-ixitiki-kalypsi.jpg |
| diakosmisi.html | img/diakosmisi.jpg |
| fotismos.html | img/fotismos.jpg |
| pyrotexnimata.html | img/pyrotexnimata.jpg |
| enaeria-pyrotexnimata.html | img/enaeria-pyrotexnimata.jpg |
| photobooth.html | img/photobooth.jpg |
| fotografos.html | img/fotografos.jpg |
| bar.html | img/bar.jpg |
| animater.html | img/animater.jpg |
| mousika-paixnidia-karaoke.html | img/mousika-paixnidia-karaoke.jpg |
| gender-reveal.html | img/gender-reveal.jpg |
| vaftisi.html | img/vaftisi.jpg |
| paidiko-parti.html | img/paidiko-parti.jpg |
| gamos.html | img/gamos.jpg |
| etairikes-ekdiloseis.html | img/etairikes-ekdiloseis.jpg |
| ypiresies.html | img/ypiresies.jpg |
| epoxiaka.html | img/epoxiaka.jpg |

Προς το παρόν όλες είναι αντίγραφα του κεντρικού banner. Προτείνεται οριζόντια φωτογραφία, περίπου 1600 px πλάτος, με το θέμα στα δεξιά ή στο κέντρο, γιατί το κείμενο κάθεται αριστερά πάνω σε σκούρο ντεγκραντέ.

## Εκκρεμότητες και σημειώσεις

Όλες οι εκκρεμότητες και οι σημειώσεις μας βρίσκονται στο [EKKREMOTITES.md](EKKREMOTITES.md). Στις σελίδες του site δεν εμφανίζεται καμία σημείωση προσχεδίου.


## Δοκιμαστική σελίδα: κίνηση λογότυπου με το scroll

https://datamaster-gr.github.io/ixodiakosmisi/index-logo.html

Δοκιμή μόνο (noindex, εκτός sitemap). Η κανονική αρχική `index.html` δεν αλλάζει. Για αφαίρεση: σβήνουμε το μπλοκ «HOME, TEST VARIATION» στο `build.py`, τα `js/logomotion.js`, `img/hero-motion/` και `index-logo.html`.

## Δοκιμαστική σελίδα 2: συναρμολόγηση ακουστικών με το scroll

https://datamaster-gr.github.io/ixodiakosmisi/index-parts.html

Δοκιμή μόνο (noindex, εκτός sitemap). Τα ακουστικά είναι το ίδιο το λογότυπο σε 4x ανάλυση (`img/parts/hp4-source.webp`), χωρισμένο σε στέκα, περίβλημα και μαξιλαράκι ανά πλευρά, με ζωγραφισμένη την κρυφή όψη του περιβλήματος· το ηχείο είναι σχεδιασμένο σε SVG. Μπαίνουν από έξω από το κάδρο και ενώνονται ενώ το πλάνο απομακρύνεται. Τα κομμάτια παράγονται με `python3 img/parts/make-parts.py img/parts/hp4-source.webp img/parts/` (θέλει Pillow και numpy). Για αφαίρεση: μπλοκ «TEST VARIATION 2» στο `build.py`, `js/partsmotion.js`, `img/parts/`, `index-parts.html`.

### Δοκιμή 3D ακουστικών: `index-3d.html`

Δοκιμή μόνο (noindex, εκτός sitemap). Τρισδιάστατα ακουστικά (three.js) που γυρίζουν στο scroll από το πλάι στην όψη του λογότυπου και σβήνουν μέσα σε αυτό. Για αφαίρεση: μπλοκ «TEST VARIATION 3» στο `build.py`, `js/hero3d.js`, `js/three.min.js`, `img/logo-hero.webp`, μπλοκ «3D headset hero» στο `css/style.css`, `index-3d.html`.

## Hosting (Plesk, HappyByte)

Το site ανεβαίνει αυτόματα στο ixodiakosmisi.gr μέσω Git στο Plesk με κάθε push στο `main`. Το `.htaccess` κρύβει τα αρχεία εργασίας (`.md`, `.py`) από το κοινό και ορίζει το `404.html` ως σελίδα σφάλματος.
