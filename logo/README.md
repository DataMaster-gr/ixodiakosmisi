# Λογότυπο ΗΧΟΔΙΑΚΟΣΜΗΣΗ EVENTS — vector (SVG)

Ανασχεδιασμός του αρχικού raster λογότυπου (banner 1536×1024) σε καθαρό vector,
με τη γεωμετρία μετρημένη πάνω στο πρωτότυπο (ακουστικά, κυματομορφές, γράμματα).

| Αρχείο | Χρήση |
|---|---|
| `ixodiakosmisi-logo.svg` | Πλήρες λογότυπο με μωβ φόντο (banner, social cover) |
| `ixodiakosmisi-logo-transparent.svg` | Χωρίς φόντο, για σκούρα φόντα (site hero, βίντεο) |
| `ixodiakosmisi-logo-clean.svg` | Χωρίς φόντο και χωρίς σπινθήρες (πιο καθαρό) |
| `ixodiakosmisi-mark.svg` | Μόνο τα ακουστικά + εσωτερικό κύμα (icon, avatar, favicon) |
| `demo-3d.html` | Demo: τα layers του SVG σε 3D κίνηση (βάθος, tilt) |
| `png/` | Έτοιμα PNG σε υψηλή ανάλυση + εικόνες σύγκρισης με το πρωτότυπο |

## Layers (για animation / 3D)

Κάθε κομμάτι είναι ξεχωριστό `<g id="…">`, ώστε να κινείται/στοιχειοθετείται χωριστά
(CSS, GSAP, Lottie/After Effects μέσω import, Blender μέσω SVG import → extrude):

`background` · `halo` · `haze` · `baseline` · `sparks` · `wave-left` · `wave-right` ·
`headset` (→ `headband`, `half-left`, `half-right`, καθένα με `cup-back`, `cup-body`, `cup-gap`, `cup-cushion`, `slider`) ·
`wave-inner` · `text-events` · `text-name` · `underline`

Τα γράμματα είναι μετατρεμμένα σε καμπύλες (δεν χρειάζεται εγκατεστημένη γραμματοσειρά).
Γραμματοσειρά βάσης: Commissioner (SIL OFL), προσαρμοσμένο πλάτος/θέση ανά γράμμα για να ταιριάζει στο πρωτότυπο.

## Αναπαραγωγή

```
pip install fonttools brotli
python3 source/gen.py -o ixodiakosmisi-logo.svg                 # με φόντο
python3 source/gen.py --no-bg -o ixodiakosmisi-logo-transparent.svg
python3 source/gen.py --no-bg --no-sparks -o ixodiakosmisi-logo-clean.svg
python3 source/gen.py --frame mark --no-bg -o ixodiakosmisi-mark.svg
python3 source/gen.py --frame full -o overlay.svg                # ίδιες συντεταγμένες με το source/original-banner.jpg
```
