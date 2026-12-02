// Scroll-driven 3D headset hero (test variation). The section is taller than the screen and its stage is sticky:
// scrolling first turns the headset from side view to the logo's front view, then the page continues normally.
{
  const sec = document.querySelector('.h3d');
  if (sec) {
    const stage = sec.querySelector('.h3d-stage'), cv = sec.querySelector('.h3d-cv'), spec = sec.querySelector('.h3d-spec'), logo = sec.querySelector('.h3d-logo'),
      txt = sec.querySelector('.h3d-text'), hint = sec.querySelector('.h3d-hint');
    const hd = document.querySelector('header'); const navh = () => { if (hd) sec.style.setProperty('--navh', hd.offsetHeight + 'px'); }; navh(); addEventListener('resize', navh);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer = null;
    if (window.THREE && !still) { try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { renderer = null; } }
    if (!renderer) sec.classList.add('static');
    else {
      // where the headphones sit inside logo-hero.webp (fractions of the image) and the model's width in units
      const LOGO = { cx: 0.5, cy: 0.442, w: 0.507 }, MODEL_W = 3.55, FOV = 28, DIST = 10;
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50); cam.position.z = DIST;
      // studio lighting painted on a canvas (no image files): dark grey room, white softboxes, blue and violet rim lights
      const ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512; const ex = ec.getContext('2d');
      const eg = ex.createLinearGradient(0, 0, 0, 512); eg.addColorStop(0, '#3a3d4a'); eg.addColorStop(.45, '#14151c'); eg.addColorStop(1, '#050508'); ex.fillStyle = eg; ex.fillRect(0, 0, 1024, 512);
      const strip = (x, y, w, h, c, blur) => { ex.save(); ex.filter = 'blur(' + blur + 'px)'; ex.fillStyle = c; ex.fillRect(x, y, w, h); ex.restore(); };
      strip(330, 30, 360, 90, '#ffffff', 14); strip(0, 60, 150, 60, '#e8ecff', 16); strip(880, 60, 144, 60, '#e8ecff', 16);
      strip(170, 150, 46, 220, '#ffffff', 10); strip(800, 150, 46, 220, '#f2f0ff', 10);
      strip(20, 170, 50, 200, '#3f8cff', 16); strip(960, 170, 50, 200, '#9a5cff', 16); strip(500, 200, 30, 160, '#5a64ff', 18);
      const et = new THREE.CanvasTexture(ec); et.mapping = THREE.EquirectangularReflectionMapping; et.encoding = THREE.sRGBEncoding;
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(et).texture; pm.dispose(); et.dispose();
      renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
      // fine grain for leather and matte plastic
      const grain = (size, lo, rep) => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), d = x.createImageData(size, size); for (let i = 0; i < d.data.length; i += 4) { const v = lo + Math.random() * (255 - lo); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; };
      const gLeather = grain(128, 90, 6), gPlastic = grain(256, 170, 10);
      const M = (color, roughness, metalness, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness, envMapIntensity: 1, side: THREE.DoubleSide }, o || {}));
      const plastic = M(0x050507, 0.14, 0.1, { envMapIntensity: 1.7 }), gloss = M(0x030304, 0.07, 0.15, { envMapIntensity: 2 }),
        leather = M(0x0c0c0f, 0.46, 0, { bumpMap: gLeather, bumpScale: 0.008, envMapIntensity: 1.3 }), cloth = M(0x040405, 0.95, 0),
        alu = M(0xb9bcc6, 0.26, 1, { envMapIntensity: 1.5 });
      const rig = new THREE.Group(), g0 = new THREE.Group(), g = new THREE.Group(); rig.add(g0); g0.add(g); scene.add(rig);
      g.position.y = -0.52; // origin = centre of the ear cups; shift so the whole headset is centred
      const mesh = (geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); (parent || g).add(m); return m; };

      // headband: a cross-section swept along a half ellipse (A wide, B tall), proportions taken from the logo
      const A = 1.36, B = 1.56, D = Math.PI / 180;
      const rr = (d0, d1, zh, r) => { const p = []; [[d1 - r, zh - r, 0], [d0 + r, zh - r, 90], [d0 + r, -zh + r, 180], [d1 - r, -zh + r, 270]].forEach(([cd, cz, a0]) => { for (let k = 0; k <= 5; k++) { const a = (a0 + k * 18) * D; p.push([cd + r * Math.cos(a), cz + r * Math.sin(a)]); } }); return p; };
      const sweep = (prof, t0, t1, mat, seg) => {
        seg = seg || 90; const n = prof.length, pos = [], idx = [];
        const ring = t => { const c = Math.cos(t), s = Math.sin(t); prof.forEach(([dr, z]) => pos.push((A + dr) * c, (B + dr) * s, z)); };
        for (let i = 0; i <= seg; i++) ring((t0 + (t1 - t0) * i / seg) * D);
        for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
        [t0, t1].forEach(t => { const s0 = pos.length / 3; ring(t * D); const md = prof.reduce((q, v) => q + v[0], 0) / n; pos.push((A + md) * Math.cos(t * D), (B + md) * Math.sin(t * D), 0); for (let j = 0; j < n; j++) idx.push(s0 + n, s0 + j, s0 + (j + 1) % n); });
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return mesh(geo, mat);
      };
      sweep(rr(-0.04, 0.1, 0.31, 0.065), 43, 137, plastic, 110);    // thick glossy band
      sweep(rr(-0.21, -0.02, 0.27, 0.095), 48, 132, leather, 100);  // padded underside
      [[40.5, 43.5], [136.5, 139.5]].forEach(([a, b]) => sweep(rr(-0.05, 0.108, 0.318, 0.065), a, b, alu, 6));  // silver rings
      [[17, 41], [139, 163]].forEach(([a, b]) => sweep(rr(-0.055, 0.085, 0.25, 0.065), a, b, plastic, 24));     // arms down to the cups

      // ear cups: lathe profiles (x along the cup axis, r = radius); the inner side is -x
      const lathe = (pts, mat, parent) => { const m = mesh(new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), 80), mat, parent); m.rotation.z = -Math.PI / 2; return m; };
      const cups = [];
      const cup = side => {
        const c = new THREE.Group(); c.position.set(1.25 * side, 0, 0); c.scale.y = 1.1; g.add(c);
        const k = new THREE.Group(); c.add(k); cups.push([k, side]);
        lathe([[-0.2, 0.27], [-0.3, 0.28], [-0.36, 0.33], [-0.385, 0.42], [-0.365, 0.505], [-0.3, 0.55], [-0.2, 0.56], [-0.14, 0.545], [-0.115, 0.52]], leather, k); // cushion
        lathe([[-0.2, 0], [-0.2, 0.27]], cloth, k);
        lathe([[-0.115, 0.52], [-0.105, 0.568], [-0.06, 0.58], [0.04, 0.58], [0.12, 0.565], [0.19, 0.525], [0.235, 0.46], [0.25, 0.4]], plastic, k); // glossy shell
        lathe([[0.25, 0.4], [0.262, 0.392], [0.266, 0.372], [0.258, 0.365]], alu, k);            // thin silver edge
        lathe([[0.258, 0.365], [0.268, 0.3], [0.272, 0.15], [0.273, 0]], gloss, k);               // piano-black outer plate
        lathe([[-0.112, 0.566], [-0.104, 0.576], [-0.096, 0.574]], alu, k);
      };
      cup(1); cup(-1);
      const toe = t => cups.forEach(([k, side]) => { k.rotation.y = side > 0 ? t : Math.PI - t; }); toe(0.5);
      scene.add(new THREE.AmbientLight(0x8890b0, 0.15));
      const L = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); };
      L(0xffffff, 0.35, 2.5, 4, 6); L(0x6aa8ff, 1.3, -6, 2, -3); L(0xa070ff, 1.3, 6, 1, -3); L(0xdfe4ff, 0.5, 0, 6, -2);

      let W = 0, H = 0, ppu = 1, fin = { x: 0, y: 0, s: 1 }, start = { x: 0, y: 0, s: 1 }, p = -1;
      const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t;
      const measure = () => {
        const r = stage.getBoundingClientRect(), lr = logo.getBoundingClientRect();
        W = r.width; H = r.height; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
        cam.aspect = W / H; cam.updateProjectionMatrix();
        ppu = H / (2 * DIST * Math.tan(FOV * Math.PI / 360));
        const hx = lr.left - r.left + lr.width * LOGO.cx, hy = lr.top - r.top + lr.height * LOGO.cy;
        fin = { x: (hx - W / 2) / ppu, y: -(hy - H / 2) / ppu, s: (lr.width * LOGO.w / MODEL_W) / ppu };
        const big = Math.min(W * 0.78, H * 0.62 * 1.67) / MODEL_W / ppu;
        const tall = H > W * 1.15;
        start = { x: 0, y: 0.03 * H / ppu, s: Math.max(fin.s, Math.min(big, fin.s * 1.9)) };
      };
      const frame = () => {
        const r = sec.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).top) || 0;
        const travel = r.height - stage.offsetHeight, np = clamp(clamp((top - r.top) / Math.max(1, travel)) / 0.9);
        if (np === p) return; p = np;
        const cal0 = location.hash === '#cal';
        const turn = ease(clamp(p / 0.78)), move = ease(clamp((p - 0.3) / 0.5));
        g0.rotation.y = (1 - turn) * -1.78; g0.rotation.x = (1 - turn) * 0.2; g0.rotation.z = (1 - turn) * -0.06;
        rig.position.set(mix(start.x, fin.x, move), mix(start.y, fin.y, move), 0);
        rig.scale.setScalar(mix(start.s, fin.s, move));
        const out = ease(clamp(p / 0.6));
        if (spec) spec.style.opacity = cal0 ? 0 : 0.9 * (1 - clamp((p - 0.4) / 0.35));
        const fade = clamp((p - 0.8) / 0.1), cal = location.hash === '#cal';
        cv.style.opacity = cal ? 0.6 : 1 - clamp((p - 0.84) / 0.1);
        logo.style.opacity = cal ? 0.6 : fade; logo.style.filter = fade < 1 && !cal ? 'blur(' + ((1 - fade) * 7).toFixed(1) + 'px) brightness(' + (1 + (1 - fade) * 0.9).toFixed(2) + ')' : '';
        const t = clamp((p - 0.86) / 0.12);
        txt.style.opacity = t; txt.style.transform = 'translateY(' + (1 - t) * 18 + 'px)';
        txt.style.pointerEvents = t > 0.6 ? 'auto' : 'none';
        hint.style.opacity = 1 - clamp(p / 0.08);
        renderer.render(scene, cam);
      };
      let tick = false; const req = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } };
      const relayout = () => { measure(); p = -1; frame(); };
      addEventListener('scroll', req, { passive: true });
      new ResizeObserver(relayout).observe(stage);
      if (logo.complete) relayout(); else logo.addEventListener('load', relayout);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    }
  }
}
