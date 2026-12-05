// Scroll-driven 3D headset hero (test variation). The section is taller than the screen and its stage is sticky:
// scrolling turns the headset from side view to the logo's front view, then the logo scene builds itself around it
// from live elements (stage lights, sound waves, lettering, and optional props). Nothing here is a bitmap.
{
  const sec = document.querySelector('.h3d');
  if (sec) {
    const $ = s => sec.querySelector(s);
    const stage = $('.h3d-stage'), cv = $('.h3d-cv'), spec = $('.h3d-spec'), bg = $('.h3d-bg'), lock = $('.h3d-lock'), mark = $('.h3d-mark'),
      txt = $('.h3d-text'), hint = $('.h3d-hint'), crowd = $('.h3d-crowd'), love = $('.h3d-love'), panel = $('.h3d-panel');
    const hd = document.querySelector('header'); const navh = () => { if (hd) sec.style.setProperty('--navh', hd.offsetHeight + 'px'); }; navh(); addEventListener('resize', navh);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer = null;
    if (window.THREE && !still) { try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { renderer = null; } }
    if (!renderer) sec.classList.add('static');
    else {
      // ---------- which elements are on (panel on the test page; remembered in the browser; ?look=party&on=ball,mic or ?off=... in the URL) ----------
      const KEYS = ['lights', 'floor', 'waves', 'ball', 'mic', 'deck', 'love', 'crowd'];
      const S = { look: 'stage', lights: 1, floor: 1, waves: 1, ball: 0, mic: 0, deck: 0, love: 0, crowd: 0 };
      try { Object.assign(S, JSON.parse(localStorage.getItem('h3d-scene') || '{}')); } catch (e) {}
      const q = new URLSearchParams(location.search);
      if (q.get('look')) S.look = q.get('look') === 'party' ? 'party' : 'stage';
      (q.get('on') || '').split(',').forEach(k => { if (k === 'all') KEYS.forEach(x => S[x] = 1); else if (k in S) S[k] = 1; });
      (q.get('off') || '').split(',').forEach(k => { if (k in S && k !== 'look') S[k] = 0; });

      const MODEL_W = 3.55, FOV = 28, DIST = 10;
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50); cam.position.z = DIST;
      // studio lighting painted on a canvas (no image files); gives the chrome its white / periwinkle / navy look
      const et = new THREE.CanvasTexture(makeEnvCanvas()); et.mapping = THREE.EquirectangularReflectionMapping; et.encoding = THREE.sRGBEncoding;
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(et).texture; pm.dispose(); et.dispose();
      renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
      // the headset: chrome model measured from the logo (buildHeadphones, at the end of this file)
      const rig = new THREE.Group(), g0 = new THREE.Group(); rig.add(g0); scene.add(rig);
      const hp = buildHeadphones(THREE), HS = MODEL_W / 25;   // the model is 25 units wide, 15 tall, centred at y = 2.55
      hp.scale.setScalar(HS); hp.position.y = -2.55 * HS; g0.add(hp);
      const L = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); };
      L(0xffffff, 0.7, -4, 12, 14); L(0xb9a8ff, 0.3, 8, 6, -10);
      // two coloured stage lights that keep moving, so the highlights on the chrome are alive
      const sl1 = new THREE.PointLight(0x4d7dff, 0, 1, 1.5), sl2 = new THREE.PointLight(0xff4de1, 0, 1, 1.5); scene.add(sl1, sl2);
      // props (each built once, at the end of this file); they slide in from outside the stage
      const ball = buildDiscoBall(THREE), mic = buildMic(THREE), deck = buildDeck(THREE); scene.add(ball, mic, deck);
      const prop = { ball: { o: ball }, mic: { o: mic }, deck: { o: deck } };

      // ---------- crowd silhouettes (generated SVG) ----------
      if (crowd) crowd.innerHTML = crowdSVG();

      // ---------- 2D light canvas ----------
      const bx = bg.getContext('2d');
      const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
      const dust = Array.from({ length: 70 }, () => ({ x: rnd(), y: rnd(), r: 0.6 + rnd() * 2.2, s: 0.3 + rnd(), ph: rnd() * 6.3, h: rnd() }));
      const beam = (x, y, ang, half, len, rgb, a) => {
        const g = bx.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.45, 'rgba(' + rgb + ',' + a * 0.32 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
        bx.fillStyle = g; bx.globalAlpha = 0.28;
        for (let k = 0; k < 6; k++) {          // nested cones = soft edges without a blur filter
          const hf = half * (1 - k * 0.15); bx.beginPath(); bx.moveTo(x, y);
          bx.lineTo(x + Math.cos(ang - hf) * len, y + Math.sin(ang - hf) * len); bx.lineTo(x + Math.cos(ang + hf) * len, y + Math.sin(ang + hf) * len); bx.closePath(); bx.fill();
        }
        bx.globalAlpha = 1;
      };
      const glow = (x, y, r, rgb, a, sy) => {
        bx.save(); bx.translate(x, y); bx.scale(1, sy || 1);
        const g = bx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.18, 'rgba(' + rgb + ',' + a * 0.8 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
        bx.fillStyle = g; bx.beginPath(); bx.arc(0, 0, r, 0, 7); bx.fill(); bx.restore();
      };
      const paintBg = t => {
        const w = bg.width, h = bg.height, u = Math.min(w, h * 1.6);
        bx.globalCompositeOperation = 'source-over'; bx.clearRect(0, 0, w, h);
        const party = S.look === 'party';
        // base wash
        const base = bx.createRadialGradient(w / 2, h * 0.36, 0, w / 2, h * 0.36, Math.max(w, h) * 0.75);
        if (party) { base.addColorStop(0, '#3b1a9c'); base.addColorStop(0.45, '#200f66'); base.addColorStop(1, '#0a0820'); }
        else { base.addColorStop(0, '#0b2a9a'); base.addColorStop(0.4, '#06155c'); base.addColorStop(1, '#02030f'); }
        bx.fillStyle = base; bx.fillRect(0, 0, w, h);
        bx.globalCompositeOperation = 'lighter';
        if (S.lights) {
          if (party) {
            // beams fanning from the two top corners, each sweeping at its own pace
            const cols = ['70,120,255', '225,70,255', '150,90,255', '120,200,255', '255,90,200'];
            for (let s = 0; s < 2; s++) for (let i = 0; i < 5; i++) {
              const ox = s ? w * 0.94 : w * 0.06, oy = h * (0.03 + 0.03 * (i % 2)) , a0 = 0.35 + i * 0.24, sw = 0.16 * Math.sin(t * (0.21 + i * 0.07) + i * 1.7 + s * 2.1);
              const ang = s ? Math.PI - a0 - sw : a0 + sw, k = 0.5 + 0.5 * Math.sin(t * (0.5 + i * 0.13) + i + s);
              beam(ox, oy, ang, 0.07 + 0.025 * (i % 3), u * 0.95, cols[(i + s * 2) % 5], 0.42 + 0.3 * k);
              glow(ox + (s ? -1 : 1) * i * w * 0.035, oy + i * h * 0.012, u * (0.03 + 0.012 * k), cols[(i + s * 2) % 5], 0.75);
            }
          } else {
            // two fixtures on stands left and right, beams up into the haze, slowly breathing and panning
            for (let s = 0; s < 2; s++) {
              const nar = w < 700, ox = w * (nar ? (s ? 0.93 : 0.07) : (s ? 0.86 : 0.14)), oy = h * (nar ? 0.7 : 0.36), pan = 0.13 * Math.sin(t * 0.33 + s * 2.4), k = 0.5 + 0.5 * Math.sin(t * 0.6 + s * 1.3);
              const ang = -Math.PI / 2 + (s ? -0.1 : 0.1) + pan;
              beam(ox, oy, ang, 0.24, h * 0.95, '40,110,255', 0.5 + 0.2 * k); beam(ox, oy, ang, 0.1, h * 0.8, '130,185,255', 0.5 + 0.25 * k);
              glow(ox, oy, u * 0.045, '90,160,255', 0.95); glow(ox, oy, u * 0.13, '40,90,255', 0.3 + 0.12 * k, 0.5);
              // the fixture body
              bx.globalCompositeOperation = 'source-over'; bx.fillStyle = '#030512';
              const fu = Math.max(u, 700) * 0.011;   // moving head: lamp barrel, yoke, base, stand
              bx.save(); bx.translate(ox, oy + fu * 1.1); bx.rotate(ang + Math.PI / 2); bx.fillRect(-fu * 0.9, -fu * 1.2, fu * 1.8, fu * 2.4); bx.restore();
              bx.fillRect(ox - fu * 1.5, oy + fu * 0.6, fu * 0.35, fu * 2.6); bx.fillRect(ox + fu * 1.15, oy + fu * 0.6, fu * 0.35, fu * 2.6);
              bx.fillRect(ox - fu * 1.9, oy + fu * 3, fu * 3.8, fu * 1.1); bx.fillRect(ox - fu * 0.3, oy + fu * 4, fu * 0.6, h);
              bx.globalCompositeOperation = 'lighter';
            }
            // drifting haze
            for (let i = 0; i < 5; i++) glow(w * (0.5 + 0.42 * Math.sin(t * 0.05 + i * 1.9)), h * (0.5 + 0.1 * Math.sin(t * 0.07 + i)), u * 0.42, '20,60,220', 0.07, 0.42);
          }
          // glow behind the headphones and dust in the air
          glow(w / 2, h * 0.3, u * 0.36, party ? '120,70,255' : '30,90,255', 0.16);
          for (const d of dust) {
            const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * d.s + d.ph)), x = ((d.x + t * 0.004 * d.s) % 1) * w, y = ((d.y - t * 0.006 * d.s + 10) % 1) * h * (S.floor && !party ? 0.78 : 1);
            bx.fillStyle = 'rgba(' + (party ? (d.h < 0.5 ? '255,150,255' : '150,180,255') : '150,200,255') + ',' + (0.55 * tw).toFixed(2) + ')';
            bx.beginPath(); bx.arc(x, y, d.r * (party && d.h > 0.8 ? 2.2 : 1) * Math.max(1, u / 1100), 0, 7); bx.fill();
          }
        }
        if (S.floor) {
          // glossy stage floor: dark plane, a bright horizon line and streaks of the lights reflected in it
          const fy = h * 0.8; bx.globalCompositeOperation = 'source-over';
          const fl = bx.createLinearGradient(0, fy, 0, h); fl.addColorStop(0, party ? '#150a45' : '#040b3a'); fl.addColorStop(1, '#01020a'); bx.fillStyle = fl; bx.fillRect(0, fy, w, h - fy);
          bx.globalCompositeOperation = 'lighter';
          const hz = bx.createLinearGradient(0, 0, w, 0), hc = party ? '190,120,255' : '90,150,255';
          hz.addColorStop(0, 'rgba(' + hc + ',0)'); hz.addColorStop(0.5, 'rgba(' + hc + ',0.9)'); hz.addColorStop(1, 'rgba(' + hc + ',0)');
          bx.fillStyle = hz; bx.fillRect(0, fy - 1, w, 2); glow(w / 2, fy, w * 0.5, hc, 0.22, 0.05);
          const spots = party ? [[0.12, '225,70,255'], [0.36, '90,130,255'], [0.64, '150,90,255'], [0.88, '255,90,200']] : [[0.14, '150,90,255'], [0.5, '60,140,255'], [0.86, '150,90,255']];
          spots.forEach(([fx, c], i) => { const k = 0.6 + 0.4 * Math.sin(t * 0.7 + i * 1.9); glow(w * fx, fy + 2, u * 0.035, c, 0.9 * k, 0.35); glow(w * fx, fy + (h - fy) * 0.5, u * 0.05, c, 0.35 * k, (h - fy) / (u * 0.07)); });
        }
      };

      // ---------- layout ----------
      let W = 0, H = 0, ppu = 1, fin = { x: 0, y: 0, s: 1 }, start = { x: 0, y: 0, s: 1 }, p = -1, T = 0;
      const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t;
      const wx = x => (x - W / 2) / ppu, wy = y => -(y - H / 2) / ppu;
      const measure = () => {
        const r = stage.getBoundingClientRect(), lr = mark.getBoundingClientRect(), kr = lock.getBoundingClientRect();
        W = r.width; H = r.height; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
        bg.width = Math.round(W); bg.height = Math.round(H);
        cam.aspect = W / H; cam.updateProjectionMatrix();
        ppu = H / (2 * DIST * Math.tan(FOV * Math.PI / 360));
        // final size: the headset fills .h3d-mark's height (CSS keeps it modest on big screens, unchanged on phones)
        const finW = lr.height / 0.66, hx = lr.left - r.left + lr.width / 2, hy = lr.top - r.top + lr.height / 2;
        fin = { x: wx(hx), y: wy(hy), s: finW / MODEL_W / ppu };
        // start size: no longer in the viewer's face on big screens; phones keep what they had
        const startW = Math.min(W * 0.78, H * 0.62 * 1.67, Math.max(finW * 1.25, 430));
        start = { x: 0, y: 0.03 * H / ppu, s: startW / MODEL_W / ppu };
        sec.classList.toggle('tight', H - (kr.bottom - r.top) < 470);
        // props: size and resting place in pixels -> world units, plus where they wait off-stage
        const small = W < 700, rb = Math.max(30, Math.min(W * 0.055, 84)), ml = Math.max(84, Math.min(W * 0.12, 200)), dw = Math.max(190, Math.min(W * 0.31, 520));
        prop.ball.s = rb / ppu; prop.ball.to = [wx(Math.max(W * 0.1, rb + 12)), wy(small ? rb + 18 : H * 0.2)]; prop.ball.from = [prop.ball.to[0], wy(-rb * 2.5)];
        prop.mic.s = ml / 4 / ppu; prop.mic.to = [wx(W - ml * (small ? 0.42 : 0.75)), wy(H * (small ? 0.17 : 0.5))]; prop.mic.from = [wx(W + ml * 1.2), prop.mic.to[1]];
        prop.deck.s = dw / 6.4 / ppu; prop.deck.to = [wx(W - dw * 0.4), wy(H - dw * (small ? 0.42 : 0.2))]; prop.deck.from = [wx(W + dw * 0.8), wy(H + dw * 0.1)];
      };
      const draw = () => {
        const sceneT = clamp((p - 0.5) / 0.3);
        if (sceneT > 0) paintBg(T);
        // moving stage lights on the chrome
        const li = sceneT * 3; sl1.intensity = li; sl2.intensity = S.look === 'party' ? li : li * 0.35;
        const fw = fin.s * MODEL_W; sl1.distance = sl2.distance = fw * 2.6;   // they orbit the headset and reach only it
        sl1.position.set(rig.position.x + Math.sin(T * 0.5) * fw, rig.position.y + (0.5 + Math.cos(T * 0.37) * 0.4) * fw, fw * 0.9);
        sl2.position.set(rig.position.x + Math.cos(T * 0.41 + 1) * fw, rig.position.y + (0.3 + Math.sin(T * 0.29) * 0.5) * fw, fw * 0.8);
        ball.rotation.y = T * 0.35; mic.rotation.z = 0.95 + Math.sin(T * 0.5) * 0.015;
        deck.userData.spin.forEach((m, i) => m.rotation.y = T * (i ? -0.9 : 0.9));
        deck.userData.pads.forEach((m, i) => m.material.emissiveIntensity = 0.5 + 0.9 * Math.max(0, Math.sin(T * 2.2 + i * 1.7)));
        renderer.render(scene, cam);
      };
      const frame = force => {
        const r = sec.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).top) || 0;
        const travel = r.height - stage.offsetHeight, np = clamp(clamp((top - r.top) / Math.max(1, travel)) / 0.9);
        if (np === p && !force) return; p = np;
        const turn = ease(clamp(p / 0.78)), move = ease(clamp((p - 0.3) / 0.5));
        g0.rotation.y = (1 - turn) * -1.78; g0.rotation.x = (1 - turn) * 0.2; g0.rotation.z = (1 - turn) * -0.06;
        rig.position.set(mix(start.x, fin.x, move), mix(start.y, fin.y, move), 0);
        rig.scale.setScalar(mix(start.s, fin.s, move));
        if (spec) spec.style.opacity = 0.9 * (1 - clamp((p - 0.4) / 0.3));
        // the stage lights come up while the headset is still turning, then the waves and the lettering, then the props
        bg.style.opacity = clamp((p - 0.5) / 0.3);
        lock.style.opacity = clamp((p - 0.78) / 0.1); lock.style.setProperty('--w', S.waves ? ease(clamp((p - 0.76) / 0.18)).toFixed(3) : 0);
        const pr = ease(clamp((p - 0.7) / 0.24));
        for (const k in prop) { const o = prop[k]; o.o.visible = !!S[k] && pr > 0; o.o.scale.setScalar(o.s); o.o.position.set(mix(o.from[0], o.to[0], pr), mix(o.from[1], o.to[1], pr), 0); }
        sec.style.setProperty('--pr', pr.toFixed(3));
        const t = clamp((p - 0.86) / 0.12);
        txt.style.opacity = t; txt.style.transform = 'translateY(' + (1 - t) * 18 + 'px)';
        txt.style.pointerEvents = t > 0.6 ? 'auto' : 'none';
        hint.style.opacity = 1 - clamp(p / 0.08);
        draw();
      };
      let tick = false; const req = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } };
      const relayout = () => { measure(); frame(true); };
      addEventListener('scroll', req, { passive: true });
      new ResizeObserver(relayout).observe(stage);
      relayout();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
      // the lights keep moving while the scene is on screen
      let seen = true, last = 0; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(stage);
      const loop = now => { requestAnimationFrame(loop); if (!seen || p < 0.5 || document.hidden || now - last < 30) return; T += Math.min(0.1, (now - last) / 1000); last = now; draw(); };
      requestAnimationFrame(loop);

      // ---------- on/off panel ----------
      const apply = () => {
        sec.dataset.look = S.look; KEYS.forEach(k => sec.classList.toggle('no-' + k, !S[k]));
        if (panel) panel.querySelectorAll('input').forEach(i => { if (i.type === 'radio') i.checked = i.value === S.look; else i.checked = !!S[i.name]; });
        frame(true);
      };
      if (panel) panel.addEventListener('change', e => {
        const i = e.target; if (i.type === 'radio') S.look = i.value; else S[i.name] = i.checked ? 1 : 0;
        try { localStorage.setItem('h3d-scene', JSON.stringify(S)); } catch (err) {}
        apply();
      });
      apply();
    }
  }
}

// ---------- props ----------
function buildDiscoBall(THREE) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20), new THREE.MeshStandardMaterial({ color: 0xd9d2ff, metalness: 1, roughness: 0.06, flatShading: true }));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x8f8fb0, metalness: 1, roughness: 0.3 })); cap.position.y = 1.03;
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 8, 6), new THREE.MeshStandardMaterial({ color: 0x9a9ac0, metalness: 1, roughness: 0.4 })); wire.position.y = 5.05;
  const spin = new THREE.Group(); spin.add(m); g.add(spin, cap, wire); spin.rotation.z = 0.12;
  return g;
}
function buildMic(THREE) {
  const g = new THREE.Group(), S = (o, m) => new THREE.Mesh(o, m);
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#000'; x.lineWidth = 3;
  for (let i = -64; i < 128; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 7);
  const grille = new THREE.MeshStandardMaterial({ color: 0xb9bccb, metalness: 1, roughness: 0.38, bumpMap: t, bumpScale: 0.03, map: t });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xcfd2e6, metalness: 1, roughness: 0.12 }), body = new THREE.MeshStandardMaterial({ color: 0x14141c, metalness: 0.7, roughness: 0.28 });
  const head = S(new THREE.SphereGeometry(0.56, 40, 28), grille); head.scale.y = 1.08; head.position.y = 1.45;
  const band = S(new THREE.TorusGeometry(0.565, 0.05, 12, 48), chrome); band.rotation.x = Math.PI / 2; band.position.y = 1.4;
  const neck = S(new THREE.CylinderGeometry(0.45, 0.36, 0.3, 40), chrome); neck.position.y = 0.86;
  const prof = [[0.36, 0.72], [0.35, 0.3], [0.3, -0.8], [0.25, -1.9], [0.24, -2.3], [0.2, -2.4], [0, -2.4]].map(([r, y]) => new THREE.Vector2(r, y)).reverse();
  const grip = S(new THREE.LatheGeometry(prof, 40), body), ring = S(new THREE.TorusGeometry(0.255, 0.025, 8, 40), chrome); ring.rotation.x = Math.PI / 2; ring.position.y = -1.9;
  [grille, chrome, body].forEach(m => m.color.convertSRGBToLinear());
  g.add(head, band, neck, grip, ring); g.rotation.set(0.25, -0.3, 0.95);
  return g;
}
function buildDeck(THREE) {
  const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); tilt.rotation.set(0.92, -0.42, 0.1);
  const M = (c, mt, r, e) => new THREE.MeshStandardMaterial({ color: c, metalness: mt, roughness: r, emissive: e || 0, emissiveIntensity: e ? 1 : 0 });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); tilt.add(m); return m; };
  const shell = M(0x0b0a16, 0.7, 0.3), plate = M(0x17152a, 0.8, 0.35), chrome = M(0xc9ccdf, 1, 0.14), black = M(0x05050a, 0.6, 0.18), knob = M(0x9a9db0, 1, 0.3);
  add(new THREE.BoxGeometry(6.4, 0.34, 3.5), shell, 0, 0, 0); add(new THREE.BoxGeometry(6.2, 0.04, 3.3), plate, 0, 0.18, 0);
  const spin = [], pads = [], padCols = [0xff3fd0, 0x39c8ff, 0x8a5cff, 0xffa63f];
  for (const s of [-1, 1]) {
    const x = s * 2.0;
    add(new THREE.CylinderGeometry(0.95, 0.98, 0.14, 64), chrome, x, 0.26, -0.45);
    const top = add(new THREE.CylinderGeometry(0.8, 0.8, 0.16, 64), black, x, 0.28, -0.45); spin.push(top);
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.6), M(0xdfe6ff, 0.2, 0.4, 0x9fc0ff)); mark.position.set(0, 0.085, 0.4); top.add(mark);
    const led = add(new THREE.TorusGeometry(0.87, 0.022, 8, 64), M(0x101020, 0.2, 0.4, s < 0 ? 0x3f8cff : 0xff4de1), x, 0.345, -0.45); led.rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 32), chrome, x, 0.3, -0.45);
    for (let i = 0; i < 8; i++) { const pm = M(0x16162a, 0.3, 0.4, padCols[(i + (s > 0 ? 2 : 0)) % 4]); pads.push(add(new THREE.BoxGeometry(0.3, 0.05, 0.22), pm, x - 0.57 + (i % 4) * 0.38, 0.22, 0.95 + Math.floor(i / 4) * 0.3)); }
    add(new THREE.BoxGeometry(0.06, 0.02, 1.2), black, s * 3.0, 0.205, -0.4); add(new THREE.BoxGeometry(0.2, 0.09, 0.1), knob, s * 3.0, 0.24, -0.4 + s * 0.2);
    for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.075, 0.085, 0.13, 20), knob, x - 0.5 + i * 0.5, 0.26, -1.45);
  }
  for (let c = 0; c < 3; c++) {
    const x = (c - 1) * 0.36;
    for (let r = 0; r < 3; r++) add(new THREE.CylinderGeometry(0.07, 0.08, 0.14, 20), knob, x, 0.26, -1.4 + r * 0.32);
    add(new THREE.BoxGeometry(0.05, 0.02, 0.9), black, x, 0.205, 0.2); add(new THREE.BoxGeometry(0.17, 0.09, 0.09), knob, x, 0.24, 0.05 + c * 0.22);
  }
  add(new THREE.BoxGeometry(0.9, 0.02, 0.05), black, 0, 0.205, 1.3); add(new THREE.BoxGeometry(0.1, 0.09, 0.18), knob, 0.12, 0.24, 1.3);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.07, 0.02, 0.05), M(0x101020, 0.2, 0.4, i > 4 ? 0xff5a3f : i > 3 ? 0xffd23f : 0x3fff8c), s * 0.62, 0.21, 0.6 - i * 0.09);
  tilt.traverse(o => { if (o.material) { o.material.color.convertSRGBToLinear(); o.material.emissive.convertSRGBToLinear(); } });
  g.userData = { spin, pads };
  return g;
}
// a row of dancing silhouettes, generated so it scales to any width
function crowdSVG() {
  let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const person = (x, base, h, col, kind, hair) => {
    const y = base - h, hr = h * 0.105, sw = h * 0.085, sh = y + h * 0.3, sx = h * 0.2;
    const arm = (d, k) => {
      const pts = k === 0 ? [[d * sx, sh], [d * h * 0.36, y + h * 0.1], [d * h * 0.3, y - h * 0.3]]        // straight up
        : k === 1 ? [[d * sx, sh], [d * h * 0.42, y + h * 0.16], [d * h * 0.52, y - h * 0.16]]               // open V
        : k === 2 ? [[d * sx, sh], [d * h * 0.34, y + h * 0.02], [d * h * 0.08, y - h * 0.3]]                // hands together overhead
        : [[d * sx, sh], [d * h * 0.3, y + h * 0.55], [d * h * 0.24, y + h * 0.8]];                          // down
      const [a, b, c] = pts;
      return '<path d="M' + (x + a[0]) + ' ' + a[1] + 'Q' + (x + b[0]) + ' ' + b[1] + ' ' + (x + c[0]) + ' ' + c[1] + '" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" fill="none"/><circle cx="' + (x + c[0]) + '" cy="' + (c[1] - sw * 0.3) + '" r="' + sw * 0.62 + '" fill="' + col + '"/>';
    };
    const kinds = [[0, 0], [1, 1], [2, 2], [0, 3], [3, 1], [1, 0]][kind];
    let o = '<g>' + arm(-1, kinds[0]) + arm(1, kinds[1]);
    o += '<path d="M' + (x - sx * 1.15) + ' ' + (sh + h * 0.03) + 'Q' + (x - sx * 1.1) + ' ' + (sh - h * 0.07) + ' ' + (x - hr * 0.5) + ' ' + (sh - h * 0.08) + 'L' + (x + hr * 0.5) + ' ' + (sh - h * 0.08) + 'Q' + (x + sx * 1.1) + ' ' + (sh - h * 0.07) + ' ' + (x + sx * 1.15) + ' ' + (sh + h * 0.03) + 'L' + (x + sx * 1.02) + ' ' + (base + 40) + 'L' + (x - sx * 1.02) + ' ' + (base + 40) + 'Z" fill="' + col + '"/>';
    o += '<rect x="' + (x - hr * 0.42) + '" y="' + (y + h * 0.12) + '" width="' + hr * 0.84 + '" height="' + h * 0.12 + '" fill="' + col + '"/><ellipse cx="' + x + '" cy="' + (y + h * 0.08) + '" rx="' + hr * 0.92 + '" ry="' + hr * 1.08 + '" fill="' + col + '"/>';
    if (hair) o += '<path d="M' + (x - hr * 1.1) + ' ' + (y + h * 0.07) + 'Q' + x + ' ' + (y - h * 0.09) + ' ' + (x + hr * 1.1) + ' ' + (y + h * 0.07) + 'L' + (x + hr * 1.3) + ' ' + (sh + h * 0.02) + 'L' + (x - hr * 1.3) + ' ' + (sh + h * 0.02) + 'Z" fill="' + col + '"/>';
    return o + '</g>';
  };
  let back = '', front = '';
  for (let i = 0; i < 17; i++) back += person(30 + i * 97 + R() * 40, 300, 150 + R() * 40, '#1b0f4d', Math.floor(R() * 6), R() > 0.5);
  for (let i = 0; i < 11; i++) front += person(60 + i * 150 + R() * 60, 300, 215 + R() * 50, '#07041a', Math.floor(R() * 6), R() > 0.45);
  return '<svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + back + front + '</svg>';
}

// ΗΧΟΔΙΑΚΟΣΜΗΣΗ headphones — procedural 3D model (three.js r160), measured from the original logo.
// Units: headband outer radius = 10. y up, front = +z. Band circle centre = origin.
function buildHeadphones(THREE) {
  const root = new THREE.Group(); root.name = 'headphones';
  const D2R = Math.PI / 180, DS = THREE.DoubleSide;

  const M = {
    chromeLav: new THREE.MeshPhysicalMaterial({ name: 'chromeLavender', color: 0xe6deff, metalness: 0.45, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, side: DS }),
    chromeBlue: new THREE.MeshPhysicalMaterial({ name: 'chromeBlue', color: 0xc6caff, metalness: 1, roughness: 0.07, envMapIntensity: 1.12 }),
    collar: new THREE.MeshPhysicalMaterial({ name: 'collar', color: 0x8f98ee, metalness: 1, roughness: 0.1 }),
    chromeWhite: new THREE.MeshPhysicalMaterial({ name: 'chromeWhite', color: 0xf4f2ff, metalness: 1, roughness: 0.08 }),
    pad: new THREE.MeshPhysicalMaterial({ name: 'bandPad', color: 0x06042a, metalness: 0.3, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.35, side: DS }),
    royal: new THREE.MeshPhysicalMaterial({ name: 'royalBlue', color: 0x1f3cf0, metalness: 0.55, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, side: DS }),
    cushion: new THREE.MeshPhysicalMaterial({ name: 'cushion', color: 0x0b0930, metalness: 0.3, roughness: 0.55 }),
    groove: new THREE.MeshStandardMaterial({ name: 'groove', color: 0x05041a, metalness: 0.4, roughness: 0.6 }),
    funnel: new THREE.MeshPhysicalMaterial({ name: 'innerFunnel', color: 0x0a0838, metalness: 0.8, roughness: 0.3 }),
    hole: new THREE.MeshStandardMaterial({ name: 'hole', color: 0x020108, roughness: 0.95 }),
    trim: new THREE.MeshPhysicalMaterial({ name: 'chromeTrim', color: 0xf0eeff, metalness: 1, roughness: 0.06, side: DS }),
  };

  // perforated cushion texture (light specks on dark, like the original)
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 64;
    const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 64);
    x.fillStyle = '#b9c0ff';
    for (let i = 0; i < 64; i++) for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(i * 8 + (j % 2) * 4 + 2, 12 + j * 10, 1.5, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'destination-over';
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); t.encoding = THREE.sRGBEncoding;
    M.cushion.map = t; M.cushion.color.set(0x15124f);
  }

  const arc = (cx, cy, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + (a1 - a0) * i / n) * D2R; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  const lathe = (pts, mat, name, seg = 96) => {
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, s]) => new THREE.Vector2(Math.max(r, 0), s)), seg), mat);
    m.name = name; return m;
  };
  const ring = (R, tube, s, mat, name) => {         // torus around the lathe (y) axis at height s
    const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 12, 96), mat);
    m.rotation.x = Math.PI / 2; m.position.y = s; m.name = name; return m;
  };

  // three r128 reads hex colours as linear values; convert so the tones match the approved (colour-managed) renders
  for (const k in M) M[k].color.convertSRGBToLinear();

  // ---------- ear cup: lathe axis y = cup axis, +y toward the head. s=0 is the drum's front rim ----------
  function cup(side) {
    const g = new THREE.Group(); g.name = side < 0 ? 'cup-left' : 'cup-right';
    // outer cap: short cylinder with a chamfered edge, same chrome as the rest
    g.add(lathe([[0, -5.55], [1.55, -5.55]], M.chromeBlue, 'cap-face', 64));
    g.add(lathe([[1.55, -5.55], [2.0, -5.15]], M.chromeBlue, 'cap-chamfer'));
    g.add(lathe([[2.0, -5.15], [2.0, -4.6]], M.chromeBlue, 'cap-side'));
    g.add(ring(1.56, 0.03, -5.55, M.trim, 'cap-cyan'));
    g.add(ring(2.03, 0.04, -4.62, M.trim, 'cap-rim'));
    g.add(lathe([[1.9, -4.6], [2.75, -4.6], ...arc(2.75, -4.22, 0.38, -90, 0), [3.2, -3.05]], M.chromeBlue, 'back-ring'));
    g.add(lathe([[3.1, -3.06], [3.42, -3.06], [3.42, -2.78]], M.groove, 'groove', 64));
    g.add(lathe([[3.3, -2.8], [3.68, -2.8], ...arc(3.68, -2.48, 0.32, -90, 0), [4.0, -0.2], ...arc(3.8, -0.2, 0.2, 0, 90), [3.7, 0]], M.chromeBlue, 'drum'));
    g.add(ring(3.985, 0.04, -2.42, M.trim, 'drum-pinstripe'));
    g.add(ring(3.96, 0.05, -0.12, M.trim, 'drum-cyan-edge'));
    g.add(lathe([[3.93, -0.03], [3.92, 0.2], [3.8, 0.45], [3.6, 0.6]], M.cushion, 'cushion'));
    g.add(ring(3.55, 0.25, 0.62, M.chromeWhite, 'front-ring'));
    g.add(lathe([[3.36, 0.6], [3.12, 0.3], [3.0, 0.1], [2.82, -0.12]], M.funnel, 'funnel'));
    g.add(ring(3.03, 0.035, 0.14, M.trim, 'inner-cyan'));
    g.add(ring(2.84, 0.03, -0.08, M.trim, 'inner-magenta'));
    g.add(lathe([[2.82, -0.12], [2.5, -0.7], [1.6, -1.15], [0, -1.3]], M.hole, 'hole', 64));
    const yaw = 12 * D2R;                                   // inner face turned toward the viewer
    const dir = new THREE.Vector3(-side * Math.cos(yaw), 0, Math.sin(yaw));
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.position.set(side * 6.76, -0.95, 0.67);
    return g;
  }
  root.add(cup(-1), cup(1));

  // ---------- headband: profiles in (r, z) swept around the z axis ----------
  function sweep(profile, a0, a1, mat, name, n = 120) {
    const pos = [], idx = []; let Mn = 0;
    for (let i = 0; i <= n; i++) {
      const deg = a0 + (a1 - a0) * i / n, a = deg * D2R, p = profile(deg); Mn = p.length;
      for (const [r, z] of p) pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < Mn; j++) {
      const a = i * Mn + j, b = i * Mn + (j + 1) % Mn, c = a + Mn, d = b + Mn; idx.push(a, c, b, b, c, d);
    }
    for (const i of [0, n]) {                               // end caps
      const base = pos.length / 3, deg = a0 + (a1 - a0) * i / n, a = deg * D2R, p = profile(deg);
      let cr = 0, cz = 0; for (const [r, z] of p) { cr += r / Mn; cz += z / Mn; }
      pos.push(Math.cos(a) * cr, Math.sin(a) * cr, cz);
      for (const [r, z] of p) pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
      for (let j = 0; j < Mn; j++) idx.push(base, base + 1 + j, base + 1 + (j + 1) % Mn);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.name = name; return m;
  }
  const rrect = (r0, r1, hw, rad, n = 5) => {                // rounded rectangle, r = radial, z = depth
    const p = [], rc = (r0 + r1) / 2, hr = (r1 - r0) / 2;
    for (const [sr, sz, s] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= n; i++) {
      const t = (s + 90 * i / n) * D2R;
      p.push([rc + sr * (hr - rad) + rad * Math.cos(t), sz * (hw - rad) + rad * Math.sin(t)]);
    }
    return p;
  };
  const A0 = 22, A1 = 158, P0 = 41, P1 = 139;
  const padTh = (a) => 1.15 + 0.75 * Math.sin(Math.PI * THREE.MathUtils.clamp((a - P0) / (P1 - P0), 0, 1));
  const innerR = (a) => (a < P0 || a > P1) ? 8.2 : 9.3 - padTh(a);
  root.add(sweep(() => Array.from({ length: 21 }, (_, i) => { const t = Math.PI * i / 20; return [9.2 + 0.85 * Math.pow(Math.sin(t), 0.5), 1.4 * Math.cos(t)]; }), A0, A1, M.chromeLav, 'band-shell'));
  root.add(sweep((a) => rrect(9.3 - padTh(a), 9.36, 1.16, 0.4), P0, P1, M.pad, 'band-pad'));
  root.add(sweep(() => rrect(8.2, 9.36, 1.2, 0.25), A0, P0, M.royal, 'band-end-a'));
  root.add(sweep(() => rrect(8.2, 9.36, 1.2, 0.25), P1, A1, M.royal, 'band-end-b'));
  for (const z of [1.19, -1.19]) {                           // cyan trim along the lower edge, front and back
    const tube = (a) => Array.from({ length: 8 }, (_, i) => { const t = 2 * Math.PI * i / 8; return [innerR(a) + 0.12 + 0.05 * Math.cos(t), z + 0.05 * Math.sin(t)]; });
    root.add(sweep(tube, P0 + 0.5, P1 - 0.5, M.trim, 'band-cyan-pad', 100));
    root.add(sweep(tube, A0 + 1, P0 - 0.5, M.trim, 'band-cyan-end', 20));
    root.add(sweep(tube, P1 + 0.5, A1 - 1, M.trim, 'band-cyan-end', 20));
  }

  // ---------- collars joining band and cups ----------
  for (const s of [-1, 1]) {                                 // sits centred on top of the drum, inside its width
    const c = lathe([[0, -0.72], [0.89, -0.72], ...arc(0.89, -0.46, 0.26, -90, 0), [1.15, 0.46], ...arc(0.89, 0.46, 0.26, 0, 90), [0, 0.72]], M.collar, 'collar', 48);
    c.position.set(s * 8.3, 3.38, 0.15); c.scale.set(1, 1, 1.3);
    root.add(c);
  }
  return root;
}

// Studio environment that gives the chrome its white / periwinkle / navy look. Returns an equirectangular canvas.
function makeEnvCanvas() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  [[0, '#b0a4ff'], [0.25, '#6a60ea'], [0.45, '#5a62f0'], [0.56, '#151278'], [0.74, '#3a46e0'], [1, '#05030f']].forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  const blob = (u, v, r, col) => { const rg = x.createRadialGradient(u, v, 0, u, v, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(u - r, v - r, 2 * r, 2 * r); };
  const box = (x0, y0, w, h, blur, col) => { x.save(); x.filter = `blur(${blur}px)`; x.fillStyle = col; x.fillRect(x0, y0, w, h); x.restore(); };
  // front of the model is u = 0.75 (x = 768)
  box(560, 70, 420, 120, 14, '#ffffff');            // big softbox, front-top
  box(600, 222, 340, 12, 4, '#dfe2ff');             // thin strip just above the horizon
  box(180, 60, 150, 110, 14, '#cfc4ff');            // softbox behind
  blob(512, 250, 120, 'rgba(60,220,255,0.95)'); blob(0, 250, 120, 'rgba(60,220,255,0.95)'); blob(1024, 250, 120, 'rgba(60,220,255,0.95)');
  blob(768, 20, 160, 'rgba(200,120,255,0.9)'); blob(256, 300, 140, 'rgba(160,80,255,0.6)');
  return c;
}
