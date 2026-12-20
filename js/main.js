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

  // contact form: prefill package, handle submit
  const form = document.getElementById('contact-form');
  if (form) {
    try {
      const p = new URLSearchParams(location.search).get('paketo');
      if (p) { const t = form.querySelector('#msg'); t.value = 'Ενδιαφέρομαι για το πακέτο «' + p + '». '; }
    } catch (e) {}
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const endpoint = form.dataset.endpoint;
      const done = msg => { let ok = form.querySelector('.ok'); if (!ok) { ok = document.createElement('p'); ok.className = 'ok'; form.appendChild(ok); } ok.textContent = msg; };
      if (!endpoint) { done('Προεπισκόπηση: η φόρμα θα συνδεθεί με το email της επιχείρησης στην τελική έκδοση. Μέχρι τότε καλέστε στο 6945 303 729.'); return; }
      fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(r => { if (!r.ok) throw 0; form.reset(); done('Ευχαριστούμε! Λάβαμε το μήνυμά σας και θα σας καλέσουμε σύντομα.'); })
        .catch(() => done('Κάτι δεν πήγε καλά. Καλέστε μας στο 6945 303 729 ή στείλτε email στο events@ixodiakosmisi.gr.'));
    });
  }
  // online booking form (kratisi.html): one «Αποστολή» button. Delivery to the business is the server's job:
  // set data-endpoint on #booking-form (POST, FormData + a ready plain-text 'summary' field). The visitor never picks a channel.
  const bk = document.getElementById('booking-form');
  if (bk) {
    const q = n => bk.elements[n];
    try { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); q('event_date').min = d.toISOString().slice(0, 10);
      const p = new URLSearchParams(location.search).get('paketo'); if (p) [...q('package').options].forEach(o => { if (o.text === p) o.selected = true; }); } catch (e) {}
    const other = document.getElementById('b-other'), on = document.getElementById('b-other-on');
    on.addEventListener('change', () => { other.hidden = !on.checked; });
    bk.addEventListener('submit', e => {
      e.preventDefault();
      if (!bk.reportValidity()) return;
      const v = n => (q(n).value || '').trim(), dt = v('event_date').split('-').reverse().join('/');
      const sv = [...bk.querySelectorAll('[name=services]:checked')].map(x => x.value === 'Άλλο' && v('services_other') ? 'Άλλο: ' + v('services_other') : x.value);
      const rows = [['Είδος εκδήλωσης', v('event_type')], ['Ονοματεπώνυμο', v('client_name')], ['Τηλέφωνο', v('phone')], ['Email', v('email')], ['Ημερομηνία', dt], ['Χώρος', v('venue')], ['Διεύθυνση χώρου', v('venue_address')], ['Περιοχή', v('location')],
        ['Καλεσμένοι', v('guests')], ['Ηλικίες', v('ages')], ['Στήσιμο από', v('setup_time')], ['Ώρα έναρξης', v('start_time')], ['Ώρα λήξης', v('end_time')], ['Πακέτο', v('package')], ['Υπηρεσίες', sv.join(', ')], ['Μουσικές προτιμήσεις', v('music')], ['Σημειώσεις', v('notes')]];
      const text = 'ΑΙΤΗΜΑ ΚΡΑΤΗΣΗΣ\n\n' + rows.filter(r => r[1]).map(r => r[0] + ': ' + r[1]).join('\n');
      const done = msg => { let ok = bk.querySelector('.ok'); if (!ok) { ok = document.createElement('p'); ok.className = 'ok'; bk.appendChild(ok); } ok.textContent = msg; };
      const endpoint = bk.dataset.endpoint, btn = bk.querySelector('button[type=submit]');
      if (!endpoint) { done('Η online αποστολή ενεργοποιείται σύντομα. Μέχρι τότε καλέστε μας στο 6945 303 729 για να κλείσουμε την ημερομηνία σας.'); return; }
      const fd = new FormData(bk); fd.append('summary', text);
      btn.disabled = true; btn.textContent = 'Αποστολή…';
      fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
        .then(r => { if (!r.ok) throw 0; bk.reset(); other.hidden = true; done('Ευχαριστούμε! Λάβαμε το αίτημα κράτησης και θα σας καλέσουμε σύντομα για επιβεβαίωση.'); })
        .catch(() => done('Κάτι δεν πήγε καλά με την αποστολή. Δοκιμάστε ξανά ή καλέστε μας στο 6945 303 729.'))
        .finally(() => { btn.disabled = false; btn.textContent = 'Αποστολή'; });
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
    // data-first on .hero = a longer first slide (ms), e.g. while the logo intro plays (index-intro.html)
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
  // spectrum divider (variation B): coloured bar clusters + flowing waves. Palette is easy to change below.
  const SPEC_HUES = [160, 190, 222, 268, 318, 345, 22, 48]; // green, cyan, blue, violet, magenta, red, orange, yellow
  const hueAt = x => { const p = x * (SPEC_HUES.length - 1), i = Math.floor(p), f = p - i; const a = SPEC_HUES[i], b = SPEC_HUES[Math.min(i + 1, SPEC_HUES.length - 1)]; let d = b - a; if (d < -180) d += 360; return (a + d * f + 360) % 360; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.spec canvas').forEach(cv => {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, vis = true, raf = 0;
    const bumps = [{c: .14, w: .075, f: 1.3, p: 0}, {c: .38, w: .07, f: 1.7, p: 1.4}, {c: .62, w: .08, f: 1.1, p: 2.6}, {c: .86, w: .07, f: 1.5, p: 4.1}];
    let seeds = [];
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); const n = Math.floor(W / (W < 600 ? 7 : 9)); seeds = Array.from({length: n}, (_, i) => ({f: 2 + ((i * 7919) % 97) / 18, p: ((i * 104729) % 360) / 57})); };
    const env = (x, t) => bumps.reduce((s, b) => s + (0.72 + 0.28 * Math.sin(t * b.f + b.p)) * Math.exp(-((x - b.c) ** 2) / (2 * b.w * b.w)), 0);
    const draw = t => {
      ctx.clearRect(0, 0, W, H); const mid = H / 2, n = seeds.length, step = W / n, bw = Math.max(2, step * .55);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const x = (i + .5) / n, e = Math.min(1.1, env(x, t)), j = 0.6 + 0.4 * Math.sin(t * seeds[i].f + seeds[i].p);
        const h = Math.max(4, H * .48 * e * j), hue = hueAt(x), X = i * step + (step - bw) / 2;
        const g = ctx.createLinearGradient(0, mid - h, 0, mid + h);
        g.addColorStop(0, `hsla(${hue},95%,60%,0)`); g.addColorStop(.42, `hsla(${hue},95%,62%,.85)`); g.addColorStop(.5, `hsla(${hue},90%,85%,1)`); g.addColorStop(.58, `hsla(${hue},95%,62%,.85)`); g.addColorStop(1, `hsla(${hue},95%,60%,0)`);
        ctx.fillStyle = g; ctx.fillRect(X, mid - h, bw, h * 2);
        if (e > .25) { ctx.fillStyle = `hsla(${hue},95%,60%,${.12 * e})`; ctx.fillRect(X - bw * .6, mid - h * .8, bw * 2.2, h * 1.6); }
      }
      const lg = ctx.createLinearGradient(0, 0, W, 0); SPEC_HUES.forEach((h, k) => lg.addColorStop(k / (SPEC_HUES.length - 1), `hsla(${h},90%,75%,.55)`));
      ctx.strokeStyle = lg; ctx.lineWidth = 1;
      for (let k = 0; k < 9; k++) {
        ctx.beginPath();
        for (let px = 0; px <= W; px += 4) { const x = px / W, a = H * .2 * (0.35 + Math.min(1, env(x, t * .8))); const y = mid + a * Math.sin(x * 11 + t * 1.6 + k * .33) * (0.75 + .25 * Math.sin(t + k)); px ? ctx.lineTo(px, y) : ctx.moveTo(px, y); }
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    };
    const loop = ms => { draw(ms / 1000); if (vis && !still) raf = requestAnimationFrame(loop); };
    size(); draw(1.2);
    new ResizeObserver(() => { size(); draw(performance.now() / 1000); }).observe(cv);
    if (!still) new IntersectionObserver(es => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); }).observe(cv);
  });
  // LED equalizer divider (variation C): segmented columns, cyan→blue→violet→magenta, with reflection and peak ghosts
  const LED_HUES = [188, 205, 222, 250, 275, 300, 292, 278];
  const ledHue = x => { const p = x * (LED_HUES.length - 1), i = Math.floor(p), f = p - i; return LED_HUES[i] + ((LED_HUES[Math.min(i + 1, LED_HUES.length - 1)] - LED_HUES[i]) * f); };
  document.querySelectorAll('.leds canvas').forEach(cv => {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, cols = [], vis = true, raf = 0, last = 0;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); const n = Math.max(10, Math.floor(W / (W < 600 ? 22 : 34))); cols = Array.from({length: n}, (_, i) => ({f: 1.1 + ((i * 7919) % 89) / 40, p: ((i * 104729) % 360) / 57, v: .3, pk: .3})); };
    const draw = (t, dt) => {
      ctx.clearRect(0, 0, W, H);
      const n = cols.length, gap = W < 600 ? 4 : 6, cw = (W - gap * (n - 1)) / n, seg = W < 600 ? 4 : 5, sg = W < 600 ? 3 : 4, stp = seg + sg;
      const base = Math.round(H * .64), up = base - 4, maxSeg = Math.floor(up / stp), refl = Math.floor((H - base) / stp);
      for (let i = 0; i < n; i++) {
        const c = cols[i], x = i / (n - 1);
        const wave = .5 + .5 * Math.sin(x * 6.5 - t * 1.9), beat = .5 + .5 * Math.sin(t * c.f * 2.2 + c.p);
        const target = Math.min(1, .12 + .55 * wave * (.5 + .5 * beat) + .33 * beat * beat);
        c.v += (target - c.v) * Math.min(1, dt * 9);
        c.pk = Math.max(c.v, c.pk - dt * .35);
        const lit = Math.max(1, Math.round(c.v * maxSeg)), peak = Math.round(c.pk * maxSeg) + 3, hue = ledHue(x), X = i * (cw + gap);
        for (let s = 0; s < maxSeg; s++) {
          const y = up - (s + 1) * stp + sg;
          if (s < lit) { const l = 52 + 18 * (s / maxSeg); ctx.fillStyle = `hsl(${hue},92%,${l}%)`; }
          else if (s < peak) ctx.fillStyle = `hsla(${hue},80%,70%,.09)`;
          else continue;
          ctx.fillRect(X, y, cw, seg);
        }
        ctx.fillStyle = `hsl(${hue},95%,62%)`; ctx.fillRect(X - gap / 2, base - 3, cw + gap, 3);
        const rl = Math.min(refl, Math.round(lit * .7));
        for (let s = 0; s < rl; s++) { ctx.fillStyle = `hsla(${hue},90%,68%,${.38 * (1 - s / Math.max(refl, 1))})`; ctx.fillRect(X, base + 3 + s * stp + sg, cw, seg); }
      }
    };
    const loop = ms => { const t = ms / 1000, dt = Math.min(.05, t - (last || t)); last = t; draw(t, dt); if (vis && !still) raf = requestAnimationFrame(loop); };
    size(); for (let k = 0; k < 40; k++) draw(1 + k * .03, .03);
    new ResizeObserver(() => { size(); draw(performance.now() / 1000, .5); }).observe(cv);
    if (!still) new IntersectionObserver(es => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); last = 0; if (vis) raf = requestAnimationFrame(loop); }).observe(cv);
  });
  // heartbeat divider (variation D): an electric heart-pulse signal. A fixed (invisible) cardiogram runs across the whole
  // width and a short bright neon section of it is "written" along the line, like a monitor trace: the head travels
  // along the path at a steady speed, so it climbs and drops through every spike instead of revealing it at once.
  // After a pass the line stays dark for a moment, then it repeats. The same pulse runs behind the headphones of the logo intro
  // (canvas.ecg-pulse, index-logo3.html), set up by data- attributes: beats = R-peak x positions (fraction of the width) : height,
  // spf = beat width (fraction of the width), amp = height (fraction of the canvas), y = baseline, x0/x1 = where the line starts and
  // ends, gap = dark pause in seconds, lw=auto = line widths scaled to the canvas width.
  // look=flat (the divider of the new brand, .pdiv): peaks in the style of the logo's cardiogram (a small bump, or a sharp spike
  // up and down) run across the whole width, with random heights, directions and spacing, and a new random line for every pass.
  // The line itself is not shown (Kostas: no track ahead of the light); the lit section is a plain ivory stroke, with no pen
  // point and no glow, as in the flat logo. data-speed = seconds the lit section takes to pass a point.
  const BEAT = [[0, 0], [.03, -.1], [.06, 1], [.1, -.66], [.145, .3], [.17, .04], [.2, .24], [.235, -.05], [.26, 0], [1, 0]];
  document.querySelectorAll('.ecg canvas, canvas.ecg-pulse, .pdiv canvas').forEach(cv => {
    const ctx = cv.getContext('2d'), o = cv.dataset, num = (k, v) => o[k] != null ? +o[k] : v, flat = o.look === 'flat', brand = o.look === 'brand', lm = o.loop;
    let W = 0, H = 0, d = 1, pts = [], acc = [], total = 0, L = 600, lw = 1, vis = true, raf = 0, gen = null, ps = 0;
    const size = () => {
      const r = cv.getBoundingClientRect(); d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
      cv.width = W * d; cv.height = H * d;
      // only whole heartbeats, centred, with a flat lead-in and lead-out (no beat cut in half at either edge)
      lw = o.lw === 'auto' ? Math.max(.45, Math.min(1.1, W / 1250)) : 1;
      const mid = H * num('y', .5), A = H * num('amp', .42), lx = W * num('x0', 0), rx = W * num('x1', 1);
      let sp, beats;
      if (o.beats) { sp = W * num('spf', .2); beats = o.beats.split(',').map(b => { const [x, k] = b.split(':').map(Number); return [x * W - .06 * sp, k || 1]; }); }
      else {
        sp = W < 600 ? 190 : 340; const cw = .26 * sp, n = Math.max(1, Math.floor((W - cw - sp * .3) / sp) + 1), x0 = (W - (n - 1) * sp - cw) / 2;
        beats = Array.from({length: n}, (_, i) => [x0 + i * sp, [1, .9, .96, .86][i % 4]]);
      }
      if (flat) { gen = () => {
        const k = Math.min(1, H / 84), R = (a, b) => a + Math.random() * (b - a);
        let x = lx + R(16, 44) * k; pts = [[lx, mid]];
        while (x < rx - 70 * k) {
          if (Math.random() < .3) { const a = R(6, 11) * k * (Math.random() < .25 ? -1 : 1); pts.push([x, mid], [x + 10 * k, mid - a], [x + 19 * k, mid]); x += 19 * k; }
          else { const a = R(.4, 1.12) * k * (Math.random() < .18 ? -1 : 1); pts.push([x, mid], [x + 11 * k, mid - 30 * a], [x + 27 * k, mid + 32 * a * R(.6, 1.05)], [x + 39 * k, mid]); x += 39 * k; }
          x += (Math.random() < .14 ? R(60, 110) : R(12, 44)) * k;
        }
        pts.push([rx, mid]); lw = Math.max(.75, k);
        acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        total = acc[acc.length - 1]; L = Math.max(240, W * .3);
      }; gen(); return; }
      {
      pts = [[lx, mid]];
      beats.forEach(([bx, k]) => BEAT.forEach(([u, v]) => { if (u <= .26) pts.push([bx + u * sp, mid - v * A * k]); }));
      pts.push([rx, mid]);
      }
      acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      total = acc[acc.length - 1]; L = (total - (rx - lx)) / beats.length + sp * 1.05;   // the lit section: about one heartbeat of path
    };
    const at = s => { let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const f = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1); return [i, pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; };
    const sub = (s0, s1) => { const [i0, ax, ay] = at(s0), [i1, bx, by] = at(s1), o = [[ax, ay]]; for (let i = i0; i < i1; i++) o.push(pts[i]); o.push([bx, by]); return o; };
    // brand look: the glow is not drawn as wide strokes (their edges showed as rings, Kostas 2026-12-15) but as one turquoise
    // stroke on a hidden canvas, laid over the line twice through a blur filter (a soft and a wide halo)
    const gcv = brand ? document.createElement('canvas') : null, gx = gcv && gcv.getContext('2d'), canBlur = gx && 'filter' in ctx; let gfade = null;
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
    // data-loop="scroll": the whole cardiogram is always on and slides to the left without end, fading out at both edges
    const scroll = (t, speed) => {
      const lx = pts[0][0], rx = pts[pts.length - 1][0], Wp = rx - lx, sh = (t * speed * Wp / total) % Wp;
      const qs = [0, 1].map(m => pts.map(([x, y]) => [x - sh + m * Wp, y]));
      ctx.save(); ctx.beginPath(); ctx.rect(lx, 0, Wp, H); ctx.clip();
      if (brand) { glowIn(); gx.save(); gx.beginPath(); gx.rect(lx, 0, Wp, H); gx.clip(); qs.forEach(q => gpoly(q, 6, 1)); gx.restore(); glowOut(); }
      ctx.lineCap = 'round'; LAYERS.forEach(([w, c]) => qs.forEach(q => poly(q, w, c, 1)));
      ctx.restore();
      const g = ctx.createLinearGradient(lx, 0, rx, 0); [[0, 0], [.1, 1], [.9, 1], [1, 0]].forEach(([o, v]) => g.addColorStop(o, 'rgba(0,0,0,' + v + ')'));
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    };
    // look=brand: the realistic pulse of index-logo3 in the colours of the new brand (turquoise glow, ivory core), Kostas 2026-12-15
    const LAYERS = flat ? [[2, '#F1FBF9']] : brand ? [[3.4, 'rgba(160,236,226,.9)'], [2, '#F1FBF9']] : [[24, 'rgba(50,130,255,.1)'], [13, 'rgba(60,145,255,.22)'], [7, 'rgba(80,160,255,.5)'], [3.6, 'rgba(150,200,255,.9)'], [2, '#f6faff']];
    const draw = t => {
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
      // flat look with motion off: the whole line, still, fading out towards both ends
      const base = a => { const g = ctx.createLinearGradient(pts[0][0], 0, pts[pts.length - 1][0], 0); g.addColorStop(0, 'rgba(241,251,249,0)'); g.addColorStop(.12, '#F1FBF9'); g.addColorStop(.88, '#F1FBF9'); g.addColorStop(1, 'rgba(241,251,249,0)'); ctx.lineCap = 'round'; poly(pts, 2, g, a); ctx.globalAlpha = 1; };
      if (still) { if (flat) return base(.9); ctx.lineCap = 'round'; LAYERS.forEach(([w, c]) => poly(pts, w, c, 1)); return; }
      const speed = L / num('speed', .5), P = (total + L) / speed + num('gap', 1), ph = ((t % P) + P) % P;
      // flat look: when a pass and its pause are over (or the clock restarted), draw a new random line and start again
      if (flat && (t < ps || t - ps >= P)) { gen(); ps = t; }
      if (lm === 'scroll') return scroll(t, speed);
      const head = flat ? (t - ps) * speed : lm ? t * speed : ph * speed;
      if (!lm && head - L > total) return;
      const s1 = lm ? head : Math.min(head, total), tail = head - L, fade = L * .3, K = 16, s0 = Math.max(0, tail);
      if (s1 - s0 < 1) return;
      ctx.globalCompositeOperation = flat ? 'source-over' : 'lighter';
      // bands = [from, to, brightness] along the path; with data-loop the path wraps, so a band past the right end comes back in
      // at the left (wrap: the lit section rolls straight over to the left edge; sweep: the whole line stays on, dimmer the older
      // it is, with a short dark gap ahead of the pen, like a hospital monitor)
      const bands = [];
      if (lm === 'sweep') {
        // data-trail = how much of the path stays lit behind the pen (fraction); it fades to nothing, so nothing shows ahead of the pen
        const tr = o.trail != null, lo = tr ? 0 : .22, hi = .5, E = Math.max(18, total * .035), rest = tr ? Math.max(0, total * num('trail', .7) - L) : total - L - E, N = 24;
        for (let k = 0; k < N; k++) bands.push([tail - rest + rest * k / N, tail - rest + rest * (k + 1) / N, lo + (hi - lo) * ((k + 1) / N) ** (tr ? 1.6 : 1)]);
        for (let k = 0; k < K; k++) bands.push([tail + fade * k / K, tail + fade * (k + 1) / K, hi + (1 - hi) * (k + 1) / (K + 1)]);
      } else for (let k = 0; k < K; k++) bands.push([Math.max(0, tail + fade * k / K), Math.min(s1, tail + fade * (k + 1) / K), (k + 1) / (K + 1)]);
      bands.push([Math.max(lm === 'sweep' ? -Infinity : 0, tail + fade), s1, 1]);
      const pieces = (a, z) => {
        if (z - a <= .5) return [];
        if (!lm) return [sub(Math.max(0, a), Math.min(total, z))];
        const out = []; for (let k = Math.floor(a / total); k * total < z; k++) { const pa = Math.max(a, k * total) - k * total, pz = Math.min(z, (k + 1) * total) - k * total; if (pz - pa > .5) out.push(sub(pa, pz)); }
        return out;
      };
      if (brand) {
        glowIn();
        bands.forEach(([a, z, al]) => pieces(a, z).forEach(q => gpoly(q, 6, al)));
        glowOut();
      }
      LAYERS.forEach(([w, c]) => bands.forEach(([a, z, al], i) => { ctx.lineCap = i === bands.length - 1 ? 'round' : 'butt'; pieces(a, z).forEach(q => poly(q, w, c, al)); }));
      // a bright point at the pen
      const hm = lm ? head % total : head;
      if (!flat && hm < total) { const [, hx, hy] = at(hm), pa = Math.min(1, hm / 40, (total - hm) / 40), R = 14 * lw, g = ctx.createRadialGradient(hx, hy, 0, hx, hy, R); g.addColorStop(0, brand ? 'rgba(241,251,249,.95)' : 'rgba(240,248,255,.95)'); g.addColorStop(.3, brand ? 'rgba(63,208,192,.45)' : 'rgba(120,185,255,.45)'); g.addColorStop(1, brand ? 'rgba(63,208,192,0)' : 'rgba(60,140,255,0)'); ctx.globalAlpha = Math.max(0, pa); ctx.fillStyle = g; ctx.fillRect(hx - R, hy - R, 2 * R, 2 * R); }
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
