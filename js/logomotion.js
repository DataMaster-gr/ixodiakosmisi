// Scroll-driven logo intro (test page). The logo is cut into five flat layers that add up to the exact logo:
// the headphones drop in from above, the centre wave pulses, the side waves and sparks flicker on, the name arrives, everything settles.
{
  const sec = document.querySelector('.lgm');
  if (sec && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const stage = sec.querySelector('.lgm-stage'), L = k => sec.querySelector('.lgm-' + k);
    const head = L('head'), wave = L('wave'), left = L('left'), right = L('right'), name = L('text'), glow = L('glow'), txt = L('copy'), hint = L('hint');
    const sparks = [...sec.querySelectorAll('.lgm-sparks i')];
    const hd = document.querySelector('header'); const navh = () => { if (hd) sec.style.setProperty('--navh', hd.offsetHeight + 'px'); }; navh(); addEventListener('resize', navh);
    sec.classList.add('js');
    const clamp = v => Math.max(0, Math.min(1, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
    const outCubic = t => 1 - Math.pow(1 - t, 3), outBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2), inOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    // on/off flicker tied to scroll position: mostly off at the start of its window, mostly on at the end, steady after it
    const flick = (p, a, b, seed) => { const t = seg(p, a, b); if (t <= 0) return 0; if (t >= 1) return 1; const n = Math.sin((t * 9 + seed) * 6.283) * .5 + .5; return n < t * 1.15 ? 1 : 0.12; };
    // while the motion plays the logo sits bigger in the middle of the stage; it moves up to its final place at the end
    const box = sec.querySelector('.lgm-logo'); let dy = 0, big = 1;
    const measure = () => { box.style.transform = ''; const s = stage.getBoundingClientRect(), b = box.getBoundingClientRect(); dy = (s.top + s.height * 0.46) - (b.top + b.height / 2); big = Math.max(1, Math.min(1.45, s.width * 0.94 / b.width, s.height * 0.62 / b.height)); };
    measure(); new ResizeObserver(measure).observe(stage);
    let p = 0, vis = true, raf = 0;
    const draw = now => {
      const t = now / 1000;
      const k = 1 - inOut(seg(p, 0.76, 0.9)); box.style.transform = 'translateY(' + (dy * k).toFixed(1) + 'px) scale(' + (1 + (big - 1) * k).toFixed(3) + ')';
      // 1. headphones come down from above and land with a small bounce
      const d = seg(p, 0, 0.36), land = outBack(d);
      head.style.transform = 'translateY(' + ((land - 1) * 135).toFixed(2) + '%) rotate(' + ((1 - outCubic(d)) * -7).toFixed(2) + 'deg) scale(' + (1.12 - 0.12 * outCubic(d)).toFixed(3) + ')';
      head.style.opacity = seg(p, 0, 0.08);
      // 2. centre wave draws in and pulses, calming down as the logo settles
      const w = seg(p, 0.33, 0.47), calm = 1 - seg(p, 0.6, 0.86);
      wave.style.opacity = w; wave.style.clipPath = 'inset(0 ' + ((1 - inOut(w)) * 50).toFixed(1) + '% 0 ' + ((1 - inOut(w)) * 50).toFixed(1) + '%)';
      wave.style.transform = 'scaleY(' + (1 + calm * (0.55 * Math.sin(p * 70) + 0.25 * Math.sin(t * 7))).toFixed(3) + ')';
      // 3. side waves shoot out of the ear cups and flicker like lights being switched on
      const sl = seg(p, 0.46, 0.66), sr = seg(p, 0.5, 0.7);
      left.style.clipPath = 'inset(0 0 0 ' + ((1 - outCubic(sl)) * 30).toFixed(1) + '%)'; right.style.clipPath = 'inset(0 ' + ((1 - outCubic(sr)) * 30).toFixed(1) + '% 0 0)';
      left.style.opacity = flick(p, 0.46, 0.8, 0.13); right.style.opacity = flick(p, 0.5, 0.82, 0.57);
      sparks.forEach((s, i) => { const a = 0.4 + (i % 7) * 0.05, on = flick(p, a, a + 0.22, i * 0.37), gone = 1 - seg(p, 0.8, 0.9); s.style.opacity = (on * gone * (0.65 + 0.35 * Math.sin(t * (5 + i % 4) + i))).toFixed(2); s.style.transform = 'scale(' + (0.6 + on * (0.6 + 0.4 * Math.sin(p * 40 + i))).toFixed(2) + ')'; });
      // 4. the name arrives, then one soft flash as everything locks into the real logo
      const n = seg(p, 0.6, 0.78);
      name.style.opacity = n; name.style.transform = 'translateY(' + ((1 - outCubic(n)) * 14).toFixed(1) + '%)';
      const f = seg(p, 0.8, 0.9); glow.style.opacity = (Math.sin(f * Math.PI) * 0.9).toFixed(2);
      // 5. headline and buttons
      const c = seg(p, 0.86, 0.98); txt.style.opacity = c; txt.style.transform = 'translateY(' + ((1 - c) * 18).toFixed(1) + 'px)'; txt.style.pointerEvents = c > 0.6 ? 'auto' : 'none';
      hint.style.opacity = 1 - seg(p, 0, 0.06);
    };
    const read = () => { const r = sec.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).top) || 0; p = clamp(clamp((top - r.top) / Math.max(1, r.height - stage.offsetHeight)) / 0.9); };
    const loop = now => { read(); draw(now); if (vis) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); }).observe(sec);
    read(); draw(0);
  }
}
