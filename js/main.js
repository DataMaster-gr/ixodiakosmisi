{
  // mobile menu
  const b = document.querySelector('.burger'), n = document.getElementById('nav');
  if (b && n) b.addEventListener('click', () => { const o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); document.body.classList.toggle('nav-open', o); });
  // in the mobile menu «Υπηρεσίες» and «Εκδηλώσεις» fold open one at a time instead of listing everything
  if (b && n) n.querySelectorAll('.dd>button').forEach(t => {
    t.setAttribute('aria-expanded', 'false');
    t.addEventListener('click', () => {
      if (getComputedStyle(b).display === 'none') return;
      const d = t.parentElement, o = !d.classList.contains('open');
      n.querySelectorAll('.dd.open').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
      d.classList.toggle('open', o); t.setAttribute('aria-expanded', o);
    });
  });

  // desktop bar fit check: if any bar item touches the next one (or the call button), squeeze the bar (.nav-tight in petrol.css)
  const w = document.querySelector('.top .wrap');
  if (b && n && w) {
    const H = document.documentElement;
    const fit = () => {
      H.classList.remove('nav-tight');
      if (getComputedStyle(b).display !== 'none') return;
      const r = [...w.querySelectorAll(':scope>.brand,.nav>*,:scope>.btn')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect());
      const wr = w.getBoundingClientRect();
      // items may touch inside the menu (2px gap), but the logo and the call button keep at least 8px of air
      const k = r.length - 1;
      if (r.some((x, i) => i && r[i - 1].right > x.left - (i === 1 || i === k ? 8 : -1)) || (k >= 0 && r[k].right > wr.right + 1)) H.classList.add('nav-tight');
    };
    let q = 0;
    addEventListener('resize', () => { if (!q) q = requestAnimationFrame(() => { q = 0; fit(); }); });
    fit(); if (document.fonts) document.fonts.ready.then(fit);
  }

  // seasonal banner: shows the block matching the current month (Dec-Jan Christmas, Mar-Apr Easter, May-Sep summer)
  const m = new Date().getMonth() + 1;
  const key = (m === 12 || m === 1) ? 'xmas' : (m >= 3 && m <= 4) ? 'easter' : (m >= 5 && m <= 9) ? 'summer' : 'default';
  document.querySelectorAll('[data-season]').forEach(el => { el.hidden = el.dataset.season !== key; });

  // gallery filter
  const chips = document.querySelectorAll('[data-filter]');
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.filter;
    chips.forEach(x => x.setAttribute('aria-pressed', x === c));
    document.querySelectorAll('.gal figure').forEach(fig => { fig.hidden = f !== 'all' && fig.dataset.cat !== f; });
  }));

  // online booking form (kratisi.html): one «Αποστολή» button. It posts to contact.php (data-endpoint), which checks the fields
  // and e-mails the booking. Where PHP does not run (GitHub Pages, previews) the visitor sees the phone number instead.
  const bk = document.getElementById('booking-form');
  if (bk) {
    const q = n => bk.elements[n], endpoint = bk.dataset.endpoint;
    try { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); q('event_date').min = d.toISOString().slice(0, 10);
      const p = new URLSearchParams(location.search).get('paketo'); if (p) [...q('package').options].forEach(o => { if (o.text === p) o.selected = true; }); } catch (e) {}
    const other = document.getElementById('b-other'), on = document.getElementById('b-other-on');
    on.addEventListener('change', () => { other.hidden = !on.checked; });
    const call = (opt = {}) => fetch(endpoint, { ...opt, cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(r => { if (!(r.headers.get('content-type') || '').includes('json')) throw 0; return r.json(); });
    // signed start time from the server: it turns away forms sent faster than a person can fill them, or left open for half a day
    let token = null, at = 0;
    const getToken = () => { if (!token || Date.now() - at > 36e6) { at = Date.now(); token = call().then(d => d.token || '').catch(() => { token = null; return ''; }); } return token; };
    bk.addEventListener('focusin', getToken);
    bk.addEventListener('submit', async e => {
      e.preventDefault();
      if (!bk.reportValidity()) return;
      const done = msg => { let ok = bk.querySelector('.ok'); if (!ok) { ok = document.createElement('p'); ok.className = 'ok'; ok.setAttribute('role', 'status'); bk.appendChild(ok); } ok.textContent = msg; };
      const btn = bk.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Αποστολή…';
      try {
        const fd = new FormData(bk), sv = fd.getAll('services');
        fd.delete('services'); sv.forEach(x => fd.append('services[]', x)); // PHP needs [] to keep more than one
        if (!on.checked) fd.delete('services_other');
        fd.append('token', await getToken());
        const d = await call({ method: 'POST', body: fd });
        if (d.ok) {
          // GA4 event for a sent booking (only with cookie consent); the type of event only, no personal data
          if (window.ixoEvent) ixoEvent('generate_lead', { form: 'kratisi', event_type: q('event_type').value });
          bk.reset(); other.hidden = true; token = null;
        }
        done(d.ok ? d.message : d.error.message);
      } catch (err) { done('Κάτι δεν πήγε καλά με την αποστολή. Δοκιμάστε ξανά ή καλέστε μας στο 6945 303 729.'); }
      btn.disabled = false; btn.textContent = 'Αποστολή';
    });
  }
  // hero carousel
  const sl = document.querySelectorAll('#slides .slide');
  if (sl.length) {
    // slides 2+ carry data-src/data-srcset so they don't compete with the first image; load them after the page has loaded
    let woke = false;
    const wake = () => { if (woke) return; woke = true; document.querySelectorAll('#slides [data-srcset]').forEach(e => { e.srcset = e.dataset.srcset; e.removeAttribute('data-srcset'); }); document.querySelectorAll('#slides img[data-src]').forEach(e => { e.src = e.dataset.src; e.removeAttribute('data-src'); }); };
    if (document.readyState === 'complete') setTimeout(wake, 300); else addEventListener('load', () => setTimeout(wake, 300), { once: true });
    let i = 0, t = null;
    const dots = document.querySelectorAll('.car .dot');
    const go = n => { wake(); i = (n + sl.length) % sl.length; sl.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.setAttribute('aria-current', k === i)); };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const play = () => { if (!still) { clearInterval(t); t = setInterval(() => go(i + 1), 6000); } };
    // data-first on .hero = a longer first slide (ms)
    const first = +document.querySelector('.hero').dataset.first || 0;
    dots.forEach(d => d.addEventListener('click', () => { go(+d.dataset.go); play(); }));
    document.querySelectorAll('[data-car]').forEach(b => b.addEventListener('click', () => { go(i + (b.dataset.car === 'next' ? 1 : -1)); play(); }));
    const h = document.querySelector('.hero');
    h.addEventListener('mouseenter', () => clearInterval(t)); h.addEventListener('mouseleave', play);
    // touch swipe: left = next, right = previous; vertical drags keep scrolling the page
    let x0 = 0, y0 = 0, axis = '';
    h.addEventListener('touchstart', e => { if (e.touches.length !== 1) { axis = 'n'; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; axis = ''; clearInterval(t); }, { passive: true });
    h.addEventListener('touchmove', e => { if (axis) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0; if (Math.abs(dx) > 10 || Math.abs(dy) > 10) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }, { passive: true });
    h.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (axis === 'x' && Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); play(); }, { passive: true });
    h.addEventListener('touchcancel', play, { passive: true });
    if (first && !still) t = setTimeout(() => { go(i + 1); play(); }, first); else play();
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // heartbeat divider (.pdiv, PULSE in build.py): a pen of light writes a cardiogram along an invisible line, climbing and
  // dropping through every spike, with a turquoise glow and an ivory core. data- attributes: beats = R-peak x positions (fraction of the
  // width) : height, spf = beat width (fraction of the width), amp = height (fraction of the canvas), x0/x1 = where the line starts and
  // ends, lw=auto = line widths scaled to the canvas width, speed = seconds the lit section takes to pass a point, trail = how much of
  // the path stays lit behind the pen; it fades to nothing and nothing shows ahead of the pen (client's choice of 2026-12-20).
  const BEAT = [[0, 0], [.03, -.1], [.06, 1], [.1, -.66], [.145, .3], [.17, .04], [.2, .24], [.235, -.05], [.26, 0]];
  document.querySelectorAll('.pdiv canvas').forEach(cv => {
    const ctx = cv.getContext('2d'), o = cv.dataset, num = (k, v) => o[k] != null ? +o[k] : v;
    let W = 0, H = 0, d = 1, pts = [], acc = [], total = 0, L = 600, lw = 1, vis = true, raf = 0;
    const size = () => {
      const r = cv.getBoundingClientRect(); d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
      cv.width = W * d; cv.height = H * d;
      lw = o.lw === 'auto' ? Math.max(.45, Math.min(1.1, W / 1250)) : 1;
      const mid = H * num('y', .5), A = H * num('amp', .42), lx = W * num('x0', 0), rx = W * num('x1', 1);
      const sp = W * num('spf', .2), beats = o.beats.split(',').map(b => { const [x, k] = b.split(':').map(Number); return [x * W - .06 * sp, k || 1]; });
      pts = [[lx, mid]];
      beats.forEach(([bx, k]) => BEAT.forEach(([u, v]) => pts.push([bx + u * sp, mid - v * A * k])));
      pts.push([rx, mid]);
      acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      total = acc[acc.length - 1]; L = (total - (rx - lx)) / beats.length + sp * 1.05;   // the lit section: about one heartbeat of path
    };
    const at = s => { let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const f = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1); return [i, pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; };
    const sub = (s0, s1) => { const [i0, ax, ay] = at(s0), [i1, bx, by] = at(s1), o = [[ax, ay]]; for (let i = i0; i < i1; i++) o.push(pts[i]); o.push([bx, by]); return o; };
    // the glow is not drawn as wide strokes (their edges showed as rings, Kostas 2026-12-15) but as one turquoise
    // stroke on a hidden canvas, laid over the line twice through a blur filter (a soft and a wide halo)
    const gcv = document.createElement('canvas'), gx = gcv.getContext('2d'), canBlur = 'filter' in ctx; let gfade = null;
    const gpoly = (q, w, a) => { gx.globalAlpha = a; gx.lineWidth = w * lw; gx.strokeStyle = '#3FD0C0'; gx.beginPath(); q.forEach(([x, y], i) => i ? gx.lineTo(x, y) : gx.moveTo(x, y)); gx.stroke(); };
    const poly = (q, w, col, a) => { ctx.globalAlpha = a; ctx.lineWidth = w * lw; ctx.strokeStyle = col; ctx.beginPath(); q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
    const glowIn = () => {
      const gw = Math.ceil(cv.width / 4), gh = Math.ceil(cv.height / 4), gd = d / 4;   // glow at quarter size: 16x fewer pixels to blur, and softer
      if (gcv.width !== gw || gcv.height !== gh) { gcv.width = gw; gcv.height = gh; }
      gx.setTransform(gd, 0, 0, gd, 0, 0); gx.clearRect(0, 0, W, H); gx.lineJoin = 'round'; gx.lineCap = 'round';
      if (!canBlur) { gx.shadowColor = 'rgba(63,208,192,.8)'; gx.shadowBlur = 14 * lw * gd; }
    };
    const glowOut = () => {
      const gw = gcv.width, gh = gcv.height, gd = d / 4;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (canBlur) { gx.globalAlpha = 1; gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalCompositeOperation = 'copy'; gx.filter = 'blur(' + (9 * lw * gd).toFixed(2) + 'px)'; gx.drawImage(gcv, 0, 0); gx.filter = 'none'; gx.globalCompositeOperation = 'source-over'; }
      // fade the halo out towards the top and bottom of the canvas, so a tall peak never shows its glow cut off by a straight
      // edge (Kostas 2026-12-15)
      if (!gfade || gfade.h !== gh) { gfade = gx.createLinearGradient(0, 0, 0, gh); gfade.h = gh; [[0, 0], [.3, 1], [.7, 1], [1, 0]].forEach(([o, v]) => gfade.addColorStop(o, 'rgba(0,0,0,' + v + ')')); }
      gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalAlpha = 1; gx.globalCompositeOperation = 'destination-in'; gx.fillStyle = gfade; gx.fillRect(0, 0, gw, gh); gx.globalCompositeOperation = 'source-over';
      ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = 1; ctx.drawImage(gcv, 0, 0, cv.width, cv.height); ctx.globalAlpha = .55; ctx.drawImage(gcv, 0, 0, cv.width, cv.height);
      ctx.restore();
    };
    const LAYERS = [[3.4, 'rgba(160,236,226,.9)'], [2, '#F1FBF9']];
    const draw = t => {
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
      if (still) { ctx.lineCap = 'round'; LAYERS.forEach(([w, c]) => poly(pts, w, c, 1)); return; }
      const head = t * L / num('speed', .5);
      const tail = head - L, fade = L * .3, K = 16;
      if (head < 1) return;
      ctx.globalCompositeOperation = 'lighter';
      // bands = [from, to, brightness] along the path. The path wraps: a band past the right end comes back in at the left with no pause.
      const bands = [], hi = .5, rest = Math.max(0, total * num('trail', .7) - L), N = 24;
      for (let k = 0; k < N; k++) bands.push([tail - rest + rest * k / N, tail - rest + rest * (k + 1) / N, hi * ((k + 1) / N) ** 1.6]);
      for (let k = 0; k < K; k++) bands.push([tail + fade * k / K, tail + fade * (k + 1) / K, hi + (1 - hi) * (k + 1) / (K + 1)]);
      bands.push([tail + fade, head, 1]);
      const pieces = (a, z) => {
        if (z - a <= .5) return [];
        const out = []; for (let k = Math.floor(a / total); k * total < z; k++) { const pa = Math.max(a, k * total) - k * total, pz = Math.min(z, (k + 1) * total) - k * total; if (pz - pa > .5) out.push(sub(pa, pz)); }
        return out;
      };
      glowIn();
      bands.forEach(([a, z, al]) => pieces(a, z).forEach(q => gpoly(q, 6, al)));
      glowOut();
      LAYERS.forEach(([w, c]) => bands.forEach(([a, z, al], i) => { ctx.lineCap = i === bands.length - 1 ? 'round' : 'butt'; pieces(a, z).forEach(q => poly(q, w, c, al)); }));
      // a bright point at the pen
      const hm = head % total;
      { const [, hx, hy] = at(hm), pa = Math.min(1, hm / 40, (total - hm) / 40), R = 14 * lw, g = ctx.createRadialGradient(hx, hy, 0, hx, hy, R); g.addColorStop(0, 'rgba(241,251,249,.95)'); g.addColorStop(.3, 'rgba(63,208,192,.45)'); g.addColorStop(1, 'rgba(63,208,192,0)'); ctx.globalAlpha = Math.max(0, pa); ctx.fillStyle = g; ctx.fillRect(hx - R, hy - R, 2 * R, 2 * R); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    };
    // the clock restarts each time the divider comes into view, so the first pass always starts at the left edge
    let t0 = -1;
    const loop = ms => { if (t0 < 0) t0 = ms; draw((ms - t0) / 1000); if (vis && !still) raf = requestAnimationFrame(loop); };
    size(); draw(0);
    new ResizeObserver(() => { size(); draw(t0 < 0 ? 0 : (performance.now() - t0) / 1000); }).observe(cv);
    if (!still) new IntersectionObserver(es => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis) { t0 = -1; raf = requestAnimationFrame(loop); } }).observe(cv);
  });
  // Touch screens have no hover: the box nearest the middle of the screen gets the hover look (.hot) while you scroll, one at a
  // time, as if a finger followed the scroll (Kostas 2026-12-16). Not with reduced motion; mouse users keep the real hover.
  if (matchMedia('(hover: none)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const boxes = [...document.querySelectorAll('.card, .pk article, .way')], seen = new Set();
    if (boxes.length) {
      let hot = null, raf = 0;
      // one box at a time: the row nearest the middle; in a row of several boxes (tablets)
      // the light steps left to right as the row scrolls past the middle
      const pick = () => {
        raf = 0; const mid = innerHeight * 0.5, band = innerHeight * 0.3; let bd = band, row = null;
        const rs = [...seen].map(b => [b, b.getBoundingClientRect()]);
        rs.forEach(([b, r]) => { const d = Math.abs(r.top + r.height / 2 - mid) - (b === hot ? 40 : 0); if (d < bd) { bd = d; row = r; } });
        // (the lit box keeps a 40px head start, so two neighbours never swap back and forth at the boundary)
        let best = null;
        if (row) {
          const rb = rs.filter(([b, r]) => Math.abs(r.top - row.top) < 8).sort((x, y) => x[1].left - y[1].left);
          const k = Math.min(1, Math.max(0, (mid - row.top + band - row.height / 2) / (2 * band)));
          best = rb[Math.min(rb.length - 1, Math.floor(k * rb.length))][0];
        }
        if (best !== hot) { if (hot) hot.classList.remove('hot'); if (best) best.classList.add('hot'); hot = best; }
      };
      const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); if (!raf) raf = requestAnimationFrame(pick); });
      boxes.forEach(b => io.observe(b));
      addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(pick); }, {passive: true});
    }
  }
  const y = document.getElementById('y'); if (y) y.textContent = new Date().getFullYear();
}
