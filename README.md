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

## Εκκρεμότητες πριν τη δημοσίευση

- Οι πορτοκαλί σημειώσεις στις σελίδες δείχνουν τι περιμένει επιβεβαίωση από τον πελάτη.
- Το `BASE` στο `build.py` υποθέτει το domain `https://www.ixodiakosmisi.gr`.
- Η φόρμα επικοινωνίας θέλει endpoint (`data-endpoint` στο `#contact-form`).
