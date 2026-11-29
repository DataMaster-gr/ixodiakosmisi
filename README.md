# ΗΧΟΔΙΑΚΟΣΜΗΣΗ events — website

**Δοκιμαστική προβολή (GitHub Pages):** https://datamaster-gr.github.io/ixodiakosmisi/

Ενημερώνεται αυτόματα με κάθε push στο `main`.

Στατικό site (HTML/CSS/JS, χωρίς framework). Τα αρχεία στη ρίζα του repo είναι το έτοιμο site και ανεβαίνουν όπως είναι σε οποιοδήποτε static hosting.

## Αλλαγές στο περιεχόμενο

Όλα τα κείμενα και η δομή των σελίδων βρίσκονται στο `build.py`. Μετά από κάθε αλλαγή:

```
python3 build.py .
```

Η εντολή ξαναγράφει όλες τις σελίδες `.html`, το `sitemap.xml` και το `robots.txt`. Τα `css/`, `js/` και `img/` επεξεργάζονται απευθείας.

## Φωτογραφίες hero στις σελίδες υπηρεσιών

Κάθε σελίδα υπηρεσίας δείχνει στο hero τη φωτογραφία `img/<όνομα-σελίδας>.jpg`. Για αλλαγή, αντικαθιστάς το αρχείο με το ίδιο όνομα, χωρίς άλλη αλλαγή:

| Σελίδα | Φωτογραφία |
|---|---|
| dj-ixitiki-kalypsi.html | img/dj-ixitiki-kalypsi.jpg |
| diakosmisi.html | img/diakosmisi.jpg |
| fotismos.html | img/fotismos.jpg |
| pyrotexnimata.html | img/pyrotexnimata.jpg |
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

## Εκκρεμότητες πριν τη δημοσίευση

- Οι πορτοκαλί σημειώσεις στις σελίδες δείχνουν τι περιμένει επιβεβαίωση από τον πελάτη.
- Το `BASE` στο `build.py` υποθέτει το domain `https://www.ixodiakosmisi.gr`.
- Η φόρμα επικοινωνίας θέλει endpoint (`data-endpoint` στο `#contact-form`).


## Δοκιμαστική σελίδα: κίνηση λογότυπου με το scroll

https://datamaster-gr.github.io/ixodiakosmisi/index-logo.html

Δοκιμή μόνο (noindex, εκτός sitemap). Η κανονική αρχική `index.html` δεν αλλάζει. Για αφαίρεση: σβήνουμε το μπλοκ «HOME, TEST VARIATION» στο `build.py`, τα `js/logomotion.js`, `img/hero-motion/` και `index-logo.html`.
