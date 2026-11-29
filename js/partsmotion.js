// Exploded-view intro (test page index-parts.html). The logo headphones start taken apart and seen up close:
// band, outer caps, rings and ear cushions are the real pieces of the logo artwork; the speaker drivers are drawn. The parts fly in from outside the stage.
// Scrolling pushes every part into place while the view zooms out; then the waves and the name come in and the picture settles
// into the real banner, never larger than its own size.
{
  const sec = document.querySelector('.lgm.xp');
  if (sec && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const stage = sec.querySelector('.lgm-stage'), frame = sec.querySelector('.lgm-frame'), rig = sec.querySelector('.xp-rig'), bg = sec.querySelector('.xp-bg'), L = k => sec.querySelector('.lgm-' + k);
    const wc = L('wc'), wl = L('wl'), wr = L('wr'), name = L('tx'), fin = L('final'), glow = L('glow'), scrim = L('scrim'), txt = L('copy'), hint = L('hint');
    const sparks = [...sec.querySelectorAll('.lgm-sparks i')];
    const parts = [...rig.querySelectorAll('.xp-p')].map(el => ({ el, lab: el.querySelector('.xp-lab'), inner: el.classList.contains('xp-in'), dx: +el.dataset.dx, dy: +el.dataset.dy, a: +el.dataset.a, b: +el.dataset.b, ea: +el.dataset.ea, eb: +el.dataset.eb, s: +el.dataset.s }));
    const hd = document.querySelector('header'); const navh = () => { if (hd) sec.style.setProperty('--navh', hd.offsetHeight + 'px'); }; navh(); addEventListener('resize', navh);
    sec.classList.add('js');
    const clamp = v => Math.max(0, Math.min(1, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
    const outCubic = t => 1 - Math.pow(1 - t, 3), inOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, outBack = t => 1 + 1.9 * Math.pow(t - 1, 3) + 0.9 * Math.pow(t - 1, 2);
    const flick = (p, a, b, seed) => { const t = seg(p, a, b); if (t <= 0) return 0; if (t >= 1) return 1; const n = Math.sin((t * 9 + seed) * 6.283) * .5 + .5; return n < t * 1.15 ? 1 : 0.12; };
    let lift = 0, u = 1, Z0 = 2, spread = 1, cy0 = 0, offX = 2000, offY = 1500;
    const fit = () => {
      const sw = stage.clientWidth, sh = stage.clientHeight;
      // the picture is shown whole and never above its own size (1400px); on a narrow phone the sides are cropped so the logo stays readable
      const w = Math.min(1400, Math.max(Math.min(sw, sh * 1.5), sw < 700 ? sw / 0.66 : 0)), h = w * 933 / 1400, top = Math.max(0, (sh - h) * 0.3), ch = txt.offsetHeight;
      frame.style.width = w + 'px'; frame.style.left = ((sw - w) / 2) + 'px'; frame.style.top = top + 'px';
      lift = Math.max(0, Math.min(top + h * 0.6 - (sh - ch - 14), top + h * 0.07));
      scrim.style.height = Math.min(sh, ch + 110) + 'px';
      u = w * 0.35143 / 492;                                   // screen px per unit of the headphones artwork
      Z0 = Math.max(1.12, Math.min(1.65, sw * 0.96 / (832 * u))); spread = Math.max(0.3, Math.min(1, (sw * 0.96 / (u * Z0) - 492) / 340));   // close-up that fits the screen and never blows the artwork up enough to pixelate
      offX = sw / (u * Z0) + 200; offY = sh / (u * Z0) + 200;   // far enough (in artwork units) to start outside the visible stage
      cy0 = sh / 2 - (top + h * 0.11147 + 296 * u * 0.55);     // how far the headphones are from the middle of the stage
    };
    fit(); new ResizeObserver(fit).observe(stage);
    let p = 0, vis = true, raf = 0;
    const draw = now => {
      const t = now / 1000;
      // zoom out from the close-up while the parts come together
      const k = 1 - inOut(seg(p, 0.3, 0.62)), z = 1 + (Z0 - 1) * k;
      rig.style.transform = 'translateY(' + (cy0 * k).toFixed(1) + 'px) scale(' + z.toFixed(4) + ')'; rig.style.setProperty('--ls', (1 / z).toFixed(3));
      const hideIn = 1 - seg(p, 0.54, 0.6), bob = 1 - seg(p, 0.34, 0.6);
      parts.forEach((q, i) => {
        // each part first flies in from outside the stage (left parts from the left, right parts from the right, the band from above), then joins
        const en = outCubic(seg(p, q.ea, q.eb)), e = q.dy ? outBack(seg(p, q.a, q.b)) : inOut(seg(p, q.a, q.b));
        const x = (q.dx * (1 - e) * spread + q.s * offX * (1 - en)) * u, y = (q.dy * (1 - e) - (q.dy ? offY * (1 - en) : 0)) * u + Math.sin(t * 1.3 + i * 1.7) * 2.2 * u * bob * (1 - seg(p, q.a, q.b));
        q.el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
        if (q.inner) q.el.style.opacity = hideIn;
        if (q.lab) q.lab.style.opacity = (1 - seg(p, q.b - 0.12, q.b - 0.03)) * seg(p, q.eb - 0.04, q.eb + 0.02);
      });
      rig.style.visibility = p >= 0.96 ? 'hidden' : '';
      // the party scene stays dim behind the parts and lights up as the headphones come together
      bg.style.opacity = (0.16 + 0.84 * inOut(seg(p, 0.46, 0.66))).toFixed(3);
      // centre wave, side waves and sparks
      const w = seg(p, 0.62, 0.69), calm = 1 - seg(p, 0.72, 0.88), out = 1 - seg(p, 0.92, 0.96);
      wc.style.opacity = w * out; wc.style.clipPath = 'inset(0 ' + ((1 - inOut(w)) * 50).toFixed(1) + '% 0 ' + ((1 - inOut(w)) * 50).toFixed(1) + '%)';
      wc.style.transform = 'scaleY(' + (1 + calm * (0.5 * Math.sin(p * 70) + 0.22 * Math.sin(t * 7))).toFixed(3) + ')';
      const sl = seg(p, 0.64, 0.76), sr = seg(p, 0.66, 0.78);
      wl.style.clipPath = 'inset(0 0 0 ' + ((1 - outCubic(sl)) * 100).toFixed(1) + '%)'; wr.style.clipPath = 'inset(0 ' + ((1 - outCubic(sr)) * 100).toFixed(1) + '% 0 0)';
      wl.style.transform = 'scaleY(' + (1 + calm * 0.16 * Math.sin(p * 60 + 1)).toFixed(3) + ')'; wr.style.transform = 'scaleY(' + (1 + calm * 0.16 * Math.sin(p * 60 + 2.4)).toFixed(3) + ')';
      wl.style.opacity = flick(p, 0.64, 0.82, 0.13) * out; wr.style.opacity = flick(p, 0.66, 0.84, 0.57) * out;
      sparks.forEach((s, i) => { const a = 0.62 + (i % 7) * 0.025, on = flick(p, a, a + 0.14, i * 0.37), gone = 1 - seg(p, 0.84, 0.9); s.style.opacity = (on * gone * (0.65 + 0.35 * Math.sin(t * (5 + i % 4) + i))).toFixed(2); s.style.transform = 'scale(' + (0.6 + on * (0.6 + 0.4 * Math.sin(p * 40 + i))).toFixed(2) + ')'; });
      // the name fades in, the stage lights come up, everything locks into the real banner
      const n = seg(p, 0.7, 0.84);
      name.style.opacity = n * out; name.style.transform = 'translateY(' + ((1 - outCubic(n)) * 22).toFixed(1) + '%)';
      const f = seg(p, 0.82, 0.93); glow.style.opacity = (Math.sin(f * Math.PI) * 0.7).toFixed(2);
      fin.style.opacity = inOut(seg(p, 0.82, 0.92));
      const c = seg(p, 0.92, 0.995); txt.style.opacity = c; scrim.style.opacity = c; txt.style.transform = 'translateY(' + ((1 - c) * 18).toFixed(1) + 'px)'; txt.style.pointerEvents = c > 0.6 ? 'auto' : 'none';
      frame.style.transform = 'translateY(' + (-lift * inOut(seg(p, 0.88, 0.98))).toFixed(1) + 'px)';
      hint.style.opacity = 1 - seg(p, 0, 0.05);
    };
    const read = () => { const r = sec.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).top) || 0; p = clamp(clamp((top - r.top) / Math.max(1, r.height - stage.offsetHeight)) / 0.92); };
    const loop = now => { read(); draw(now); if (vis) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); }).observe(sec);
    read(); draw(0);
  }
}
