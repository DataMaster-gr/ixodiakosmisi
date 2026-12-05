// Scroll-driven 3D headset hero (test variation). The section is taller than the screen and its stage is sticky:
// scrolling first turns the headset from side view to the logo's front view, then the page continues normally.
{
  const sec = document.querySelector('.h3d');
  if (sec) {
    const stage = sec.querySelector('.h3d-stage'), cv = sec.querySelector('.h3d-cv'), spec = sec.querySelector('.h3d-spec'), ban = sec.querySelector('.h3d-banner'),
      txt = sec.querySelector('.h3d-text'), hint = sec.querySelector('.h3d-hint');
    const hd = document.querySelector('header'); const navh = () => { if (hd) sec.style.setProperty('--navh', hd.offsetHeight + 'px'); }; navh(); addEventListener('resize', navh);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer = null;
    if (window.THREE && !still) { try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { renderer = null; } }
    if (!renderer) sec.classList.add('static');
    else {
      // the customer's banner (img/hero-banner.jpg): its size, where its headphones sit (fractions of the image), where the lettering ends; and the model's width in units
      const BAN = { w: 1400, h: 933, cx: 0.507, cy: 0.270, hw: 0.317, ty: 0.6 }, MODEL_W = 3.55, FOV = 28, DIST = 10;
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

      let W = 0, H = 0, ppu = 1, fin = { x: 0, y: 0, s: 1 }, start = { x: 0, y: 0, s: 1 }, p = -1;
      const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t;
      const measure = () => {
        const r = stage.getBoundingClientRect();
        W = r.width; H = r.height; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
        cam.aspect = W / H; cam.updateProjectionMatrix();
        ppu = H / (2 * DIST * Math.tan(FOV * Math.PI / 360));
        // banner: full width on wide screens, zoomed on the logo (sides cropped) on narrow ones; always pinned to the top
        // on large screens it is held back a little (about 80% of the width), so the headphones do not end up huge
        const bs = Math.min(Math.max(W / BAN.w, Math.min(H / BAN.h, 1.5 * W / BAN.w)), Math.max(0.9, 0.8 * W / BAN.w)), bw = BAN.w * bs, bh = BAN.h * bs;
        const ly = Math.min(bh * BAN.ty, H - 190);
        sec.style.setProperty('--bw', bw.toFixed(1) + 'px'); sec.style.setProperty('--ly', ly.toFixed(1) + 'px'); sec.classList.toggle('tight', H - ly < 360);
        const hx = W / 2 + bw * (BAN.cx - 0.5), hy = bh * BAN.cy;
        fin = { x: (hx - W / 2) / ppu, y: -(hy - H / 2) / ppu, s: (bw * BAN.hw / MODEL_W) / ppu };
        // start size: not in the viewer's face on big screens; phones keep what they had
        const finW = bw * BAN.hw, startW = Math.min(W * 0.78, H * 0.62 * 1.67, Math.max(finW * 1.15, 430));
        start = { x: 0, y: 0.03 * H / ppu, s: startW / MODEL_W / ppu };
      };
      const frame = () => {
        const r = sec.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).top) || 0;
        const travel = r.height - stage.offsetHeight, np = clamp(clamp((top - r.top) / Math.max(1, travel)) / 0.9);
        if (np === p) return; p = np;
        const turn = ease(clamp(p / 0.78)), move = ease(clamp((p - 0.3) / 0.5));
        g0.rotation.y = (1 - turn) * -1.78; g0.rotation.x = (1 - turn) * 0.2; g0.rotation.z = (1 - turn) * -0.06;
        rig.position.set(mix(start.x, fin.x, move), mix(start.y, fin.y, move), 0);
        rig.scale.setScalar(mix(start.s, fin.s, move));
        const out = ease(clamp(p / 0.6));
        if (spec) spec.style.opacity = 0.9 * (1 - clamp((p - 0.4) / 0.35));
        // the model lands on the banner's headphones, then dissolves into the customer's own artwork
        const fade = clamp((p - 0.8) / 0.12);
        ban.style.opacity = fade; ban.style.filter = fade < 1 ? 'blur(' + ((1 - fade) * 8).toFixed(1) + 'px) brightness(' + (1 + (1 - fade) * 0.5).toFixed(2) + ')' : '';
        cv.style.opacity = 1 - clamp((p - 0.87) / 0.1);
        const t = clamp((p - 0.86) / 0.12);
        txt.style.opacity = t; sec.style.setProperty('--t', t.toFixed(3)); txt.style.transform = 'translateY(' + (1 - t) * 18 + 'px)';
        txt.style.pointerEvents = t > 0.6 ? 'auto' : 'none';
        hint.style.opacity = 1 - clamp(p / 0.08);
        renderer.render(scene, cam);
      };
      let tick = false; const req = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } };
      const relayout = () => { measure(); p = -1; frame(); };
      addEventListener('scroll', req, { passive: true });
      new ResizeObserver(relayout).observe(stage);
      if (ban.complete) relayout(); else ban.addEventListener('load', relayout);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    }
  }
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
