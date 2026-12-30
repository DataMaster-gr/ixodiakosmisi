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

## Φόρμα κράτησης (contact.php)

Η φόρμα του `kratisi.html` στέλνει στο `contact.php`, που ελέγχει τα πεδία και στέλνει αμέσως την κράτηση με email (SMTP). Δεν αποθηκεύεται τίποτα και δεν χρειάζεται cron / scheduled task.

- **Ρυθμίσεις**: βρίσκονται μόνο στον server, στο `ixodiakosmisi-config.php` δίπλα στο `contact.php` (πρότυπο: `config.example.php`). Το αρχείο έχει τον κωδικό του `noreply@`, άρα δεν μπαίνει ποτέ στο repo (`.gitignore`) και το `.htaccess` δεν το ανοίγει από το web. Αν αλλάξει ο κωδικός του `noreply@`, αλλάζει και εκεί.
- **Προστασία**: κρυφό πεδίο για bots, ελάχιστος χρόνος συμπλήρωσης 3 δευτ., έως 5 αιτήματα ανά 10 λεπτά από την ίδια IP.
- **Email**: HTML με λογότυπο (`img/brand/logo-email.png`, μπαίνει μέσα στο μήνυμα) και πίνακα, μαζί με έκδοση απλού κειμένου.
- **Email στον πελάτη**: αν έδωσε email, παίρνει ένα σύντομο «Λάβαμε το αίτημά σας» (είδος, ημερομηνία, περιοχή), που λέει ότι δεν είναι ακόμη επιβεβαίωση. Δεν περιέχει ποτέ ελεύθερο κείμενο της φόρμας και στέλνεται έως 3 φορές την ημέρα στην ίδια διεύθυνση, για να μη γίνεται εργαλείο για spam. Αν δεν φύγει, η κράτηση έχει ήδη σταλεί κανονικά. Τα είδη εκδήλωσης της φόρμας πρέπει να είναι ίδια με το `EVENT_TYPES` του `contact.php`.
- **Νέο πεδίο στη φόρμα**: μπαίνει στο `build.py`, και στα `$rows` και `$sections` του `contact.php`, αλλιώς δεν θα φαίνεται στο email.
- **Αν δεν φτάνουν email**: Plesk > Logs, γραμμές με `[contact.php]`.
- Στο GitHub Pages και στα previews δεν τρέχει PHP, οπότε εκεί η φόρμα δείχνει το τηλέφωνο αντί να στείλει.

## Ταχύτητα (PageSpeed)

- **Γραμματοσειρές**: φιλοξενούνται στο `fonts/` (όχι πια από Google Fonts). Τα `@font-face` είναι στην αρχή του `css/petrol.css`· η Manrope γίνεται preload σε κάθε σελίδα.
- **Μεγέθη φωτογραφιών**: μετά από κάθε νέα ή αλλαγμένη φωτογραφία τρέχουμε `python3 make_sizes.py` (θέλει Pillow) και μετά το build, ώστε κάθε οθόνη να κατεβάζει το σωστό μέγεθος.
- **Carousel αρχικής**: η 1η εικόνα είναι WebP με preload. Οι εικόνες 2 έως 4 έχουν `data-src`/`data-srcset` και φορτώνουν μετά το φόρτωμα της σελίδας (`js/main.js`).
- **WebP**: αν αλλάξει μια από τις `img/hero-banner*.jpg`, `img/hero-dj*.jpg` ή το `img/logo-mark.webp`, τρέχουμε `python3 img_optimize.py` (θέλει Pillow) για να ξαναβγούν τα αντίστοιχα `.webp`.
- **Κεφαλίδες ασφαλείας**: στο `.htaccess`. Το `Content-Security-Policy` επιτρέπει μόνο το site και την Google (Tag Manager, Analytics, Ads). Κάθε νέα εξωτερική υπηρεσία (χάρτης, βίντεο, chat, Meta Pixel) πρέπει πρώτα να προστεθεί εκεί, αλλιώς ο browser την μπλοκάρει.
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


## Αρχική με intro

Η αρχική (`index2.html`) ανοίγει με το intro «Καλώς ήλθατε»: με δύο scroll το λογότυπο σχηματίζεται από το καρδιογράφημα και πηγαίνει στη θέση του (js/intro2.js, μπλοκ `.i2` στο css/petrol.css). Παίζει μία φορά ανά επίσκεψη· με `?intro` στο τέλος του link παίζει ξανά. Οι δοκιμαστικές αρχικές αφαιρέθηκαν στις 2026-12-15 και 2026-12-30.

## Hosting (Plesk, HappyByte)

Το site ανεβαίνει αυτόματα στο ixodiakosmisi.gr μέσω Git στο Plesk με κάθε push στο `main`. Το `.htaccess` κρύβει τα αρχεία εργασίας (`.md`, `.py`) από το κοινό και ορίζει το `404.html` ως σελίδα σφάλματος.
