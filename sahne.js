/* 3B sahne. Birim: metre. Kolların yeri Hesap.geometri'den gelir; kol içinde +x sağa, +z balkonun içine bakar. */
(function () {
  const M = 0.001, DR = Math.PI / 180, ANTRASIT = 0x495258; // RAL 7016, ton eşleme sonrası #383e42 civarına düşer

  function tuval(w, h, ciz) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); return c;
  }
  let tohum = 7; const rnd = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;

  /* Gökyüzü, tepeler ve deniz: hem arka plan hem camdaki yansıma */
  function manzara() {
    tohum = 11;
    return tuval(4096, 2048, (g, w, h) => {
      const u = h * 0.505;
      let d = g.createLinearGradient(0, 0, 0, u);
      d.addColorStop(0, '#2f78bd'); d.addColorStop(.55, '#7db7e2'); d.addColorStop(.9, '#d3e8f3'); d.addColorStop(1, '#f3efe4');
      g.fillStyle = d; g.fillRect(0, 0, w, u + 2);
      for (let k = 0; k < 34; k++) {                        // bulut kümeleri
        const cx = rnd() * w, cy = u * (.42 + rnd() * .42), s = .5 + rnd();
        for (let i = 0; i < 46; i++) {
          const x = cx + (rnd() - .5) * 380 * s, y = cy + (rnd() - .7) * 52 * s, r = (16 + rnd() * 46) * s;
          const q = g.createRadialGradient(x, y - r * .2, 0, x, y, r);
          q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
      }
      d = g.createLinearGradient(0, u, 0, u + h * .09);     // deniz
      d.addColorStop(0, '#9cc3d2'); d.addColorStop(1, '#2f7390');
      g.fillStyle = d; g.fillRect(0, u, w, h * .1);
      for (let i = 0; i < 1500; i++) {
        const t = rnd(); g.fillStyle = `rgba(255,255,255,${.05 + .14 * rnd()})`;
        g.fillRect(rnd() * w, u + 2 + t * t * h * .085, 6 + 60 * t, 1 + t * 1.6);
      }
      const sirt = (taban, yuk, renk, f, faz) => {          // tepe katmanları, w boyunca dikişsiz
        g.fillStyle = renk; g.beginPath(); g.moveTo(0, h);
        for (let x = 0; x <= w; x += 4) {
          const a = x / w * Math.PI * 2;
          const n = Math.sin(a * f + faz) * .5 + Math.sin(a * f * 2 + faz * 2.3) * .28 + Math.sin(a * f * 5 + faz) * .12 + Math.sin(a * f * 13) * .04;
          g.lineTo(x, taban - Math.max(-.25, n) * yuk);
        }
        g.lineTo(w, h); g.fill();
      };
      sirt(u - 4, 78, '#a3bccb', 3, 1.2); 
      g.save(); g.globalCompositeOperation = 'source-over';
      d = g.createLinearGradient(0, u, 0, u + h * .1); d.addColorStop(0, '#9cc3d2'); d.addColorStop(1, '#2f7390');
      g.fillStyle = d; g.fillRect(0, u + 6, w, h * .1); g.restore();
      for (let i = 0; i < 1200; i++) { const t = rnd(); g.fillStyle = `rgba(255,255,255,${.05 + .16 * rnd()})`; g.fillRect(rnd() * w, u + 8 + t * t * h * .08, 6 + 60 * t, 1 + t * 1.6); }
      sirt(u + h * .055, 46, '#6f8f6c', 4, 2.1);
      sirt(u + h * .085, 40, '#55794f', 5, .4);
      for (let i = 0; i < 2600; i++) {                      // ağaç taçları ve çatılar
        const t = rnd(), x = rnd() * w, y = u + h * (.075 + t * .2), r = 5 + t * 22;
        if (rnd() < .16) {
          g.fillStyle = '#efe6d8'; g.fillRect(x, y, r * 2.1, r * 1.1);
          g.fillStyle = '#b8593c'; g.beginPath(); g.moveTo(x - r * .2, y); g.lineTo(x + r * 1.05, y - r * .7); g.lineTo(x + r * 2.3, y); g.fill();
        } else {
          g.fillStyle = `hsl(${98 + rnd() * 22} ${26 + rnd() * 14}% ${25 + rnd() * 16}%)`;
          g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        }
      }
      d = g.createLinearGradient(0, u + h * .24, 0, h); d.addColorStop(0, 'rgba(74,92,70,0)'); d.addColorStop(.25, '#62705c'); d.addColorStop(1, '#8b8c84');
      g.fillStyle = d; g.fillRect(0, u + h * .24, w, h);
    });
  }

  const doku = (c, rx, ry) => {
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const siva = () => tuval(512, 512, (g, w, h) => {
    g.fillStyle = '#ece7dd'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const v = rnd(); g.fillStyle = v > .5 ? 'rgba(255,255,255,.28)' : 'rgba(120,108,90,.12)'; g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
  });
  const mermer = () => tuval(1024, 256, (g, w, h) => {
    g.fillStyle = '#eeece8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 14; k++) g.lineTo(x += 14 + rnd() * 26, y += (rnd() - .45) * 34);
      g.strokeStyle = `rgba(120,124,130,${.08 + rnd() * .22})`; g.lineWidth = .6 + rnd() * 2.6; g.stroke();
    }
  });
  const seramik = () => tuval(1024, 1024, (g, w, h) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const v = 176 + rnd() * 12; g.fillStyle = `rgb(${v},${v - 7},${v - 17})`; g.fillRect(i * 512, j * 512, 512, 512);
      for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,250,240' : '90,80,66'},.07)`; g.fillRect(i * 512 + rnd() * 512, j * 512 + rnd() * 512, 2 + rnd() * 16, 1 + rnd() * 3); }
    }
    g.strokeStyle = '#8d867a'; g.lineWidth = 6; for (const p of [0, 512, 1024]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
  });

  window.Sahne = function (kap) {
    const etiketKap = kap.querySelector('.etiketler');
    const cizer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    cizer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.toneMappingExposure = 1.02;
    cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFSoftShadowMap; cizer.shadowMap.autoUpdate = false;
    const el = cizer.domElement; el.tabIndex = 0; el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Cam balkonun üç boyutlu görünümü. Ok tuşlarıyla döndürün, artı ve eksiyle yakınlaşın.');
    kap.prepend(el);

    const s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(40, 1, .03, 80);
    const gok = new THREE.CanvasTexture(manzara());
    gok.mapping = THREE.EquirectangularReflectionMapping; gok.colorSpace = THREE.SRGBColorSpace;
    s.background = gok;
    // Yüzeyleri aydınlatan ortam nötr; cam ise manzaranın gerçek renklerini yansıtır
    const notr = new THREE.CanvasTexture(tuval(512, 256, (g, w, h) => { g.drawImage(gok.image, 0, 0, w, h); g.fillStyle = 'rgba(232,228,220,.72)'; g.fillRect(0, 0, w, h); }));
    notr.mapping = THREE.EquirectangularReflectionMapping; notr.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(cizer), camOrtam = pm.fromEquirectangular(gok).texture; s.environment = pm.fromEquirectangular(notr).texture; pm.dispose(); notr.dispose();

    const gunes = new THREE.DirectionalLight(0xfff0d8, 2.9);
    gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .006; gunes.shadow.radius = 3;
    Object.assign(gunes.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 16 });
    s.add(gunes, gunes.target);

    const std = o => new THREE.MeshStandardMaterial(o);
    const mt = {
      alu: std({ color: ANTRASIT, metalness: .15, roughness: .5, envMapIntensity: 1 }),
      dolgu: std({ color: 0xd9d6ce, roughness: .9 }),
      kapak: std({ color: 0x1b1d1f, roughness: .7 }),
      cubuk: std({ color: 0x8d9397, metalness: .5, roughness: .5 }),
      koyu: std({ color: 0x1b1d1f, metalness: 0, roughness: .8 }),
      celik: std({ color: 0xc9ccd0, metalness: 1, roughness: .28 }),
      siva: std({ map: doku(siva(), 2.4, 2.4), roughness: .95, envMapIntensity: .75 }),
      kesik: std({ color: 0x9b9a96, roughness: 1 }),
      mermer: std({ map: doku(mermer(), 1, 1), roughness: .3 }),
      zemin: std({ map: doku(seramik(), 1.25, 1.25), roughness: .42 }),
      tavan: std({ color: 0xf6f4ef, roughness: .95 }),
      beyaz: std({ color: 0xf4f4f1, roughness: .4 }),
      odaCam: std({ color: 0x26343c, roughness: .06, metalness: .3 }),
      ahsap: std({ color: 0xa87447, roughness: .6 }),
      toprak: std({ color: 0xb9653f, roughness: .85 }),
      yaprak: std({ color: 0x3f7a3d, roughness: .62, side: THREE.DoubleSide }),
      seramikB: std({ color: 0xfafafa, roughness: .2 }),
      camTon: new THREE.MeshBasicMaterial({ color: 0xbfe0d6, transparent: true, opacity: .085, depthWrite: false, side: THREE.DoubleSide }),
      camYansi: new THREE.MeshStandardMaterial({ color: 0x000000, roughness: .015, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMap: camOrtam, envMapIntensity: .38 }),
      camKenar: std({ color: 0x5fae98, roughness: .15, transparent: true, opacity: .8, envMapIntensity: 1.3 }),
      fitil: std({ color: 0xe8f1ef, roughness: .25, transparent: true, opacity: .5, depthWrite: false }),
      bos: new THREE.MeshBasicMaterial({ visible: false }),
      olcu: new THREE.MeshBasicMaterial({ color: 0xe5391f, toneMapped: false })
    };

    const kok = new THREE.Group(), olcuG = { dis: new THREE.Group(), ic: new THREE.Group() }; s.add(kok, olcuG.dis, olcuG.ic);
    let R, P, H, G, Y, kanatlar = [], ust = [], altKutle = [], kapak = [], icDuvar = [], kapi, ustKasalar = [], etiketler = [], acik = 0, patlat = 0, olcuVar = true, bekle = false;

    const kutu = (x0, y0, z0, x1, y1, z1, m, ebeveyn, golge = true) => {
      const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
      if (!Array.isArray(m) && m.map) {                      // dokuyu gerçek ölçüye yay
        const uv = g.attributes.uv, ps = g.attributes.position, nr = g.attributes.normal;
        for (let i = 0; i < uv.count; i++) {
          const x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i);
          if (Math.abs(nr.getY(i)) > .5) uv.setXY(i, x, z); else if (Math.abs(nr.getX(i)) > .5) uv.setXY(i, z, y); else uv.setXY(i, x, y);
        }
      }
      const q = new THREE.Mesh(g, m); q.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      q.castShadow = q.receiveShadow = golge; ebeveyn.add(q); return q;
    };

    /* Kesiti x boyunca uzat. c0, c1: köşe uçlarında gönye için z başına x kayması */
    function profil({ dis, bos }, boy, m, ters, c0 = 0, c1 = 0) {
      const f = ters ? ([x, y]) => new THREE.Vector2(x * M, (ters - y) * M) : ([x, y]) => new THREE.Vector2(x * M, y * M);
      const sh = new THREE.Shape(dis.map(f)); sh.holes = bos.map(b => new THREE.Path(b.map(f)));
      const g = new THREE.ExtrudeGeometry(sh, { depth: boy * M, bevelEnabled: false, steps: 1 });
      g.rotateY(-Math.PI / 2); g.translate(boy * M, 0, 0);
      if (c0 || c1) { const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i); if (q.getX(i) < 1e-5) q.setX(i, z * c0); else if (q.getX(i) > boy * M - 1e-5) q.setX(i, boy * M - z * c1); } g.computeVertexNormals(); }
      const n = new THREE.Mesh(g, m); n.castShadow = n.receiveShadow = true; return n;
    }
    /* Plandaki çokgeni (mm) y0..y1 arası yükselt */
    function cokgen(pts, y0, y1, m, golge = true) {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x * M, -z * M))), { depth: y1 - y0, bevelEnabled: false });
      g.rotateX(-Math.PI / 2); const q = new THREE.Mesh(g, m); q.position.y = y0; q.castShadow = q.receiveShadow = golge; kok.add(q); return q;
    }
    const serit = (m0, m1, y0, y1, m, golge) => cokgen([...G.kaydir(m0), ...G.kaydir(m1).reverse()], y0, y1, m, golge);
    const yer = (o, d) => { const g = new THREE.Group(); g.position.set(o[0] * M, 0, o[1] * M); g.rotation.y = -d.f; return g; };
    const dunya = (i, x, y, z) => { const o = G.pt[i], d = G.d[i]; return new THREE.Vector3((o[0] + d.v[0] * x + d.n[0] * z) * M, y, (o[1] + d.v[1] * x + d.n[1] * z) * M); };

    /* Menfez ve baca borusu; panel içinde -z dışarı, +z içeri. Boru ve menfez biçimi temsilidir. */
    function delikParca(a, d, y) {
      const boru = (r0, r1, z0, z1, m) => {                    // içi boş silindir
        const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, r0, 0, Math.PI * 2, true); s.holes.push(h);
        const q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 40 }), m); q.position.set(d.lx, y, z0); q.castShadow = q.receiveShadow = true; a.add(q);
      };
      const r = d.r, e = d.e; // e: cam yarı kalınlığının 4 mm'den farkı
      if (d.tur === 'menfez') {
        boru(r - .006, r - .001, -.007 - e, .007 + e, mt.beyaz); boru(r - .006, r + .011, -.0075 - e, -.004 - e, mt.beyaz); boru(r - .006, r + .011, .004 + e, .0075 + e, mt.beyaz);
        for (let v = -r + .014; v < r - .008; v += .013) {
          const w = Math.sqrt(Math.max(0, (r - .006) ** 2 - v * v)); if (w < .008) continue;
          const l = new THREE.Mesh(new THREE.BoxGeometry(2 * w, .0016, .013), mt.beyaz); l.position.set(d.lx, y + v, 0); l.rotation.x = -.6; l.castShadow = true; a.add(l);
        }
      } else {
        const b = r - .005;
        boru(b, r + .014, -.0075 - e, -.004 - e, mt.koyu); boru(b, r + .014, .004 + e, .0075 + e, mt.koyu);
        boru(b * .9, b, -.2, .3, mt.beyaz); boru(b * .5, b * .56, -.235, .3, mt.celik);
        boru(b * .9, b + .004, -.2, -.185, mt.alu); boru(b * .9, b + .005, .27, .3, mt.koyu);
      }
    }

    function kolKur(k) {
      const p = R.p, g = yer(G.pt[k.i], G.d[k.i]), kasa = Hesap.kasaKesit(p.kasaG, p.altKasa, p.tip), kasaU = Hesap.kasaKesit(p.kasaG, p.ustKasa, p.tip);
      const alt = profil(kasa, k.ray, mt.alu, 0, k.sol.c, k.sag.c); alt.position.set(k.r0 * M, P, 0); g.add(alt);
      const ustK = profil(kasaU, k.ray, mt.alu, p.ustKasa, k.sol.c, k.sag.c); ustK.position.set(k.r0 * M, P + H - (p.ustKasa + p.tavanPayi) * M, 0); ustK.userData.y = ustK.position.y; g.add(ustK); ustKasalar.push(ustK);
      const y0 = P + p.altKasa * M, y1 = y0 + R.yanBoy * M, w = p.kasaG * M, yg = p.yanG * M, o = w / 2;
      for (const [u, x, s] of [[k.sol, k.r0 * M, 1], [k.sag, k.r1 * M, -1]]) if (u.tip === 'duvar') { // yan kasa, U kesit
        const K = (a, b, z0, z1, m) => kutu(Math.min(x + s * a, x + s * b), y0, z0, Math.max(x + s * a, x + s * b), y1, z1, m, g);
        K(0, .003, 0, w, mt.alu); K(.003, yg, 0, .003, mt.alu); K(.003, yg, w - .003, w, mt.alu); if (p.cita) K(yg - .002, yg, .003, w - .003, mt.alu); else K(yg - .004, yg, o - .012, o + .012, mt.koyu);
      }
      // Montaj payı dolgusu: kasa ile duvar ve tavan arası
      const az = R.kollar.length < 3; // çok kolluda duvar kasanın ucuna bitişir
      if (az && k.r0) kutu(0, P, .002, k.r0 * M, P + H, w - .002, mt.dolgu, g, false); if (az && k.L > k.r1) kutu(k.r1 * M, P, .002, k.L * M, P + H, w - .002, mt.dolgu, g, false);
      if (p.tavanPayi) ust.push(kutu(k.r0 * M + w * k.sol.c, P + H - p.tavanPayi * M, .004, k.r1 * M - w * k.sag.c, P + H, w - .004, mt.dolgu, g, false));
      for (let x = k.r0 * M + .22; x < k.r1 * M - .1; x += .5) kutu(x, P + .008, -.0006, x + .028, P + .014, .001, mt.koyu, g, false); // su tahliye

      const baza = Hesap.bazaKesit(p.bazaG, p.bazaH, p.camGir, p.tip), bh = p.bazaH * M, bg = p.bazaG * M, ch = R.camH * M, kh = R.kanatH * M, ck = p.cam * M, tek = (p.cam - p.bosluk) / (p.bosluk ? 2 : 1) * M, cy = (p.bazaH - p.camGir) * M;
      k.kanatlar.forEach(q => {
        // Kanat, döndüğü cam kenarında asılı: sola toplananda sol, diğerlerinde sağ kenar
        const sol = q.yigin === 'sol', cw = q.cam * M, L = sol ? 0 : -cw, S = L + cw, a = new THREE.Group(), y = P + (p.altKasa + p.kasaBosluk) * M; a.position.set((sol ? q.x0 : q.x1) * M, y, o);
        const ab = profil(baza, q.cam, mt.alu); ab.position.set(L, 0, -bg / 2);
        const ub = profil(baza, q.cam, mt.alu, p.bazaH); ub.position.set(L, kh - bh, -bg / 2); a.add(ab, ub);
        const dl = R.delikler.filter(d => d.kanat === q.kod).map(d => ({ ...d, r: d.cap / 2 * M, lx: L + d.x * M, ly: d.y * M, e: ck / 2 - .004 }));
        const cs = new THREE.Shape([[L + .0005, 0], [S - .0005, 0], [S - .0005, ch], [L + .0005, ch]].map(n => new THREE.Vector2(...n)));
        dl.forEach(d => { const h = new THREE.Path(); h.absarc(d.lx, d.ly, d.r, 0, Math.PI * 2, true); cs.holes.push(h); });
        const cg = new THREE.ExtrudeGeometry(cs, { depth: tek, bevelEnabled: false, curveSegments: 40 });
        (p.bosluk ? [-ck / 2, ck / 2 - tek] : [-ck / 2]).forEach((z, i) => {
          const ton = new THREE.Mesh(cg, [mt.camTon, mt.camKenar]); ton.position.set(0, cy, z); ton.renderOrder = 2; a.add(ton);
          if (!i) { const yan = new THREE.Mesh(cg, [mt.camYansi, mt.bos]); yan.position.copy(ton.position); yan.renderOrder = 3; a.add(yan); }
        });
        if (p.bosluk) { // ısıcam ara çıtası; cam kenarını döner
          const z = ck / 2 - tek, e = .011, C = (x0, y0, x1, y1) => kutu(x0, y0, -z, x1, y1, z, mt.cubuk, a, false);
          C(L, cy, S, cy + e); C(L, cy + ch - e, S, cy + ch); C(L, cy + e, L + e, cy + ch - e); C(S - e, cy + e, S, cy + ch - e);
          dl.forEach(d => { const t = new THREE.Mesh(new THREE.CylinderGeometry(d.r + .004, d.r + .004, 2 * z, 40, 1, true), mt.cubuk); t.rotation.x = Math.PI / 2; t.position.set(d.lx, cy + d.ly, 0); a.add(t); });
        }
        dl.forEach(d => delikParca(a, d, cy + d.ly));
        const fz = p.tip ? bg / 2 - .001 : .0098;               // cam sıkma fitilleri
        for (const z of [-1, 1]) for (const yy of [bh - .006, kh - bh - .001]) kutu(L, yy, z > 0 ? ck / 2 : -fz, S, yy + .0075, z > 0 ? fz : -ck / 2, mt.koyu, a, false);
        // Düşey kenarlar: tek camda şeffaf fitil, ısıcamda alüminyum çıta; köşede açıortaya kadar gönyeli
        const kenar = (x, s, e, u) => {
          const kose = e == null, egik = kose && !u.bin, uz = y => ((kose ? u.pay - p.kasaG / 2 * u.c : e) * M) + (kose ? u.bin * y : 0), // binmeli köşede büyük kapak komşunun üstünü örter, küçük ona dayanır
             ic = p.cita ? p.citaGir * M : .006, r = p.cita ? bg / 2 : .007, y0 = bh + .001, y1 = kh - bh - .001;
          const G2 = (x0, x1, z0, z1, yy0, yy1, m, golge) => { const q = kutu(Math.min(x0, x1), yy0, z0, Math.max(x0, x1), yy1, z1, m, a, golge); if (egik) { const b = q.geometry.attributes.position, uc = x1, mx = q.position.x, mz = q.position.z; for (let i = 0; i < b.count; i++) if (Math.abs(b.getX(i) + mx - uc) < 1e-6) b.setX(i, b.getX(i) - s * (b.getZ(i) + mz) * u.c); q.geometry.computeVertexNormals(); } return q; };
          if (!p.cita) { if (kose || e > .5) G2(x - s * ic, x + s * uz(r), -r, r, y0, y1, mt.fitil, false).renderOrder = 4; }
          else { G2(x, x + s * uz(r), -r, r, y0, y1, mt.alu, true); for (const z of [-1, 1]) kutu(Math.min(x, x - s * ic), y0, z > 0 ? ck / 2 : -r, Math.max(x, x - s * ic), y1, z > 0 ? r : -ck / 2, mt.alu, a); }
          for (const yy of [0, kh - bh]) if (kose || e > .5) G2(x, x + s * uz(bg / 2), -bg / 2 + .0005, bg / 2 - .0005, yy + .0005, yy + bh - .0005, mt.kapak, false); // baza kapağı
        };
        kenar(L, -1, q.eSol, k.sol); kenar(S, 1, q.eSag, k.sag);
        for (const x of [L + .05, S - .05]) for (const yy of [-.004, kh + .004]) { // teker ve kılavuz
          const pim = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .02, 16), mt.celik); pim.position.set(x, yy, 0); a.add(pim);
          const tk = new THREE.Mesh(new THREE.CylinderGeometry(.0095, .0095, .008, 24), mt.koyu); tk.position.set(x, yy + (yy < 0 ? -.012 : .012), 0); a.add(tk);
        }
        if (q.yigin && !q.sira) {                               // açma kolu, serbest uçta
          const z = bg / 2, s = sol ? -1 : 1, kx = sol ? S - .06 : L + .06, K = (x0, y0, z0, x1, y1, z1) => kutu(Math.min(kx + s * x0, kx + s * x1), y0, z0, Math.max(kx + s * x0, kx + s * x1), y1, z1, mt.celik, a);
          K(-.016, .006, z, .016, .036, z + .006); K(-.006, .015, z + .006, .006, .027, z + .024); K(-.006, .015, z + .018, .085, .027, z + .026); K(-.014, kh - .036, z, .014, kh - .008, z + .008);
        }
        a.userData = { q, y, k }; g.add(a); kanatlar.push(a);
      });
      kok.add(g);
    }

    function bina() {
      const T = P + H, alt = -3.4, tepe = T + 1.25, N = R.kollar.length, W = Y.cap / M * .5 + 2300, sigar = R.donus <= 181;
      serit(-60, 140, alt, P - .03, mt.siva); serit(-90, 170, P - .03, P, mt.mermer); serit(140, 152, 0, .07, mt.beyaz); cokgen(G.ic, -.2, 0, mt.zemin);
      const saha = [...G.kaydir(-60), ...G.arka];
      ust.push(cokgen(G.ic, T, T + .01, mt.tavan), cokgen(saha, T + .004, T + .24, mt.siva), serit(-90, 140, T + .24, T + .31, mt.mermer), serit(-60, 140, T + .31, T + 1.1, mt.siva), serit(-90, 170, T + 1.1, T + 1.14, mt.mermer));
      if (sigar) {
        const c = G.kutle(W, 2400, 60); altKutle.push(cokgen(c, alt, T, mt.siva)); ust.push(cokgen(c, T, tepe, mt.siva)); kapak.push(cokgen(c, T, T + .002, mt.kesik, false));
        // İçten bakışta kamera yapının içindedir: kütle kalkar, açıklığın iki yanında yalnız cephe duvarı görünür
        const ek = Math.max(0, Y.cap - 4), yb = 6000 + ek * 1000, zi = N < 3 ? R.p.kasaG : 0; // geniş balkonda kamera uzaklaşır, duvar da büyür
        const son = N - 1, e = (a, v, t) => [a[0] + v[0] * t, a[1] + v[1] * t];
        if (N < 3) for (const [q, d, s] of [[G.pt[0], G.d[0], -1], [G.pt[N], G.d[son], 1]]) icDuvar.push(cokgen([e(q, d.n, -60), e(q, d.n, zi), e(e(q, d.n, zi), d.v, s * yb), e(e(q, d.n, -60), d.v, s * yb)], alt - ek, tepe + ek, mt.siva, false));
        else { const [a, b] = c; const u = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / u, (b[1] - a[1]) / u], m = [-t[1], t[0]]; for (const [q, s] of [[G.pt[0], -1], [G.pt[N], 1]]) icDuvar.push(cokgen([e(q, m, -12), q, e(q, t, s * yb), e(e(q, m, -12), t, s * yb)], alt - ek, tepe + ek, mt.siva, false)); }
        if (N !== 2 && ek) { const [q, r] = [G.pt[0], G.pt[N]], w = G.d[Math.floor(N / 2)].n, l = [e(q, w, -60), e(r, w, -60), e(r, w, zi), e(q, w, zi)]; icDuvar.push(cokgen(l, tepe, tepe + ek, mt.siva, false), cokgen(l, alt - ek, -.2, mt.siva, false)); }
        // Balkon kapısı: düzde arkada, L'de sağ duvarda, çok kolluda cephede
        const [q, r] = N === 1 ? [G.arka[0], G.arka[1]] : [G.pt[N], N === 2 ? G.arka[0] : G.pt[0]], L = Math.hypot(r[0] - q[0], r[1] - q[1]) * M, v = [(r[0] - q[0]) * M / L, (r[1] - q[1]) * M / L];
        kapi = yer(q, { f: Math.atan2(v[1], v[0]) }); kok.add(kapi); const en = Math.min(.86, L - .4), x0 = N === 2 ? L - en - .1 : (L - en) / 2, x1 = x0 + en, ky = Math.min(2.12, T - .12);
        if (en > .4) {
          kutu(x0, 0, -.01, x0 + .07, ky, .05, mt.beyaz, kapi); kutu(x1 - .07, 0, -.01, x1, ky, .05, mt.beyaz, kapi); kutu(x0, ky - .07, -.01, x1, ky, .05, mt.beyaz, kapi); kutu(x0, 0, -.01, x1, .12, .05, mt.beyaz, kapi);
          kutu(x0 + .07, .12, -.005, x1 - .07, ky - .07, .02, mt.odaCam, kapi); kutu(x0 + .03, 1, .05, x0 + .045, 1.02, .085, mt.celik, kapi); kutu(x0 + .03, 1, .07, x0 + .15, 1.02, .085, mt.celik, kapi);
        }
      }
      esya();
    }

    function esya() {
      const sil = (r1, r2, h, x, y, z, m, n = 40) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m); q.position.set(x, y + h / 2, z); q.castShadow = q.receiveShadow = true; kok.add(q); return q; };
      const N = R.kollar.length, k = N === 1 ? [0, R.kollar[0].L * .5, 700] : N === 2 ? [1, 0, 0] : [Math.floor(N / 2), R.kollar[Math.floor(N / 2)].L * .5, 520], w = dunya(k[0], k[1], 0, k[2]);
      if (N === 2) { const a = G.d[0].v, b = G.d[1].v, t = Math.min(.62, Math.min(...R.kollar.map(q => q.L)) * M * .42); w.x += (b[0] - a[0]) * t; w.z += (b[1] - a[1]) * t; }
      const mx = w.x, mz = w.z;                                                 // sehpa
      sil(.23, .23, .022, mx, .56, mz, mt.ahsap); sil(.014, .014, .55, mx, .01, mz, mt.alu, 20); sil(.16, .17, .012, mx, 0, mz, mt.alu);
      sil(.034, .024, .055, mx + .07, .588, mz - .04, mt.seramikB); sil(.06, .05, .007, mx + .07, .582, mz - .04, mt.seramikB); sil(.029, .029, .002, mx + .07, .638, mz - .04, mt.ahsap);
      const b0 = dunya(0, 200, 0, 310), sx = b0.x, sz = b0.z;                   // saksı ve bitki, ilk kolun duvar dibi
      sil(.12, .085, .22, sx, 0, sz, mt.toprak); sil(.128, .128, .03, sx, .2, sz, mt.toprak); sil(.112, .112, .006, sx, .225, sz, mt.koyu);
      tohum = 23;
      for (let i = 0; i < 26; i++) {
        const L = .3 + rnd() * .3, w = .022 + rnd() * .016, egim = .25 + rnd() * .75, yon = i * 2.4 + rnd() * .5, v = [], ix = [], N = 9;
        for (let k = 0; k <= N; k++) {
          const t = k / N, th = egim * (t * 1.25), g = w * Math.sin(Math.PI * Math.min(1, t * .92 + .08)) , r = Math.min(.15, L * Math.sin(th) * t * 1.05), y = L * t * Math.cos(th);
          v.push(r, y, -g, r, y - .004, 0, r, y, g); if (k < N) { const c = k * 3; ix.push(c, c + 3, c + 1, c + 1, c + 3, c + 4, c + 1, c + 4, c + 2, c + 2, c + 4, c + 5); }
        }
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); gg.setIndex(ix); gg.computeVertexNormals();
        const q = new THREE.Mesh(gg, mt.yaprak); q.position.set(sx, .22, sz); q.rotation.y = yon; q.castShadow = true; kok.add(q);
      }
    }

    function olculer() {
      const p = R.p, T = P + H, N = R.kollar.length, X = new THREE.Vector3(1, 0, 0);
      etiketKap.textContent = ''; etiketler = [];
      const cubuk = (g, u, v) => { const d = v.clone().sub(u), q = new THREE.Mesh(new THREE.BoxGeometry(d.length() + .0028, .0028, .0028), mt.olcu); q.position.copy(u).lerp(v, .5); q.quaternion.setFromUnitVectors(X, d.normalize()); g.add(q); };
      const cizgi = (g, u, v, yazi, ana) => {
        cubuk(g, u, v); const dik = Math.abs(u.y - v.y) > .01 ? new THREE.Vector3(.035, 0, 0) : new THREE.Vector3(0, .035, 0); for (const n of [u, v]) cubuk(g, n.clone().sub(dik), n.clone().add(dik));
        const h = document.createElement('span'); h.textContent = yazi; if (ana) h.className = 'ana'; etiketKap.append(h); etiketler.push({ h, g, n: u.clone().lerp(v, .5) });
      };
      const cm = mm => (mm / 10).toLocaleString('tr-TR') + ' cm';
      for (const g of [olcuG.dis, olcuG.ic]) { g.children.forEach(q => q.geometry.dispose()); g.clear(); }
      R.kollar.forEach((k, i) => {
        const ad = N > 1 ? k.ad + ' kolu ' : '';
        cizgi(olcuG.dis, dunya(i, 0, P - .13, -75), dunya(i, k.L, P - .13, -75), ad + cm(k.L), 1); cizgi(olcuG.ic, dunya(i, 0, P - .12, 190), dunya(i, k.L, P - .12, 190), ad + cm(k.L), 1);
      });
      const yi = Math.floor(N / 2), yx = N > 1 ? 0 : 60; cizgi(olcuG.dis, dunya(yi, yx, P, -55), dunya(yi, yx, T, -55), cm(R.h), 1); cizgi(olcuG.ic, dunya(yi, 70, P, 70), dunya(yi, 70, T, 70), cm(R.h), 1);
      const ks = R.kollar.reduce((a, b) => b.L > a.L ? b : a, R.kollar[N - 1]), q = ks.kanatlar[Math.floor((ks.n - 1) / 2)], y = P + .42, c0 = P + (p.altKasa + p.kasaBosluk + p.bazaH - p.camGir) * M;
      cizgi(olcuG.ic, dunya(ks.i, q.x0, y, 50), dunya(ks.i, q.x1, y, 50), 'cam ' + cm(q.cam)); const q2 = R.kollar[0].kanatlar[Math.max(0, R.kollar[0].n - 2)];
      cizgi(olcuG.ic, dunya(0, q2.x0 + 90, c0, 50), dunya(0, q2.x0 + 90, c0 + R.camH * M, 50), 'cam ' + cm(R.camH));
    }

    /* Açılma: her yığında ilk kanat döner; sonrakiler önce toplanma yerine kayar, sonra döner */
    function yerlestir() {
      const yum = t => t * t * (3 - 2 * t), p = R.p, adet = Math.max(1, ...kanatlar.map(a => a.userData.q.yigin ? a.userData.q.sira + 1 : 0));
      for (const a of kanatlar) {
        const { q, y, k } = a.userData; a.position.y = y + patlat * .15; if (!q.yigin) continue;
        const sol = q.yigin === 'sol', t = Math.min(1, Math.max(0, acik * adet - q.sira)), kay = yum(Math.min(1, t / .5)), don = yum(Math.max(0, (t - .42) / .58));
        const u = k[q.yigin].yigPay + 2 + p.bazaG / 2 + q.sira * (p.bazaG + 2), hedef = sol ? u : k.L - u, bas = sol ? q.x0 : q.x1;
        a.position.x = (bas + (hedef - bas) * (q.sira ? kay : yum(t))) * M; a.rotation.y = (sol ? -1 : 1) * don * Math.PI / 2;
      }
      ustKasalar.forEach(k => k.position.y = k.userData.y + patlat * .34);
      cizer.shadowMap.needsUpdate = true; iste();
    }

    function kur(r) {
      R = r; P = r.S.parapet * M; H = r.h * M; kanatlar = []; ust = []; altKutle = []; kapak = []; icDuvar = []; ustKasalar = []; kapi = new THREE.Group();
      G = Hesap.geometri(R, Hesap.planYon(R.acilar));
      // Dışa bakış yönü, merkez ve yayılım: bütün kameralar bunlardan çıkar
      const w = G.d.reduce((t, d, i) => [t[0] - d.n[0] * R.kollar[i].L, t[1] - d.n[1] * R.kollar[i].L], [0, 0]), xs = G.pt.map(q => q[0]), zs = G.pt.map(q => q[1]), or = l => (Math.min(...l) + Math.max(...l)) / 2 * M;
      Y = { yon: Math.atan2(w[1], w[0]) / DR, x: or(xs), z: or(zs), cap: Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) * M }; if (Y.yon < 0) Y.yon += 360;
      kok.traverse(o => o.geometry && o.geometry.dispose()); kok.clear(); bina(); R.kollar.forEach(kolKur);
      const ga = (Y.yon - 19) * DR, gc = Math.max(3.4, Y.cap * .75 + 1.8), gr = 5.8 + Math.max(0, gc - 3.4) * 1.5; gunes.position.set(Y.x + gr * Math.cos(ga), P + 5.4 + gc - 3.4, Y.z + gr * Math.sin(ga)); gunes.target.position.set(Y.x, P + .4, Y.z);
      Object.assign(gunes.shadow.camera, { left: -gc, right: gc, top: gc, bottom: -gc, far: 16 + gr }); gunes.shadow.camera.updateProjectionMatrix();
      olculer(); yerlestir(); if (gor) { if (gor === 'kose' && R.kollar.length < 2) gor = 'ic'; git(gor, true); }
    }

    /* Kamera: küresel konum, görünüm başına sınırlar */
    const k0 = { x: .5, y: 1.7, z: .5, r: 5, az: 225, el: 8, fov: 36 };
    let k = { ...k0 }, gor, sinir, anim;
    const GOR = {
      dis: () => { const a = Y.yon + (R.kollar.length === 1 ? -20 : R.kollar.length === 2 ? 7 : -14); return { x: Y.x + .15 * Math.cos(Y.yon * DR + Math.PI), y: P + H * .4 + patlat * .16, z: Y.z + .15 * Math.sin(Y.yon * DR + Math.PI), r: Math.max(Y.cap * (R.kollar.length === 2 ? 1.45 : 1.25) + 1.2, H * 1.7 + 1) + patlat * .7, az: a, el: 8, fov: 36, s: [Y.yon - 48, Y.yon + 48, -12, 32, 2, 8], dar: 1.25 }; },
      ic: () => { // hedef en dıştaki nokta; bütün uçlar görüş açısına girene kadar geri çekil
        const a = Y.yon * DR + Math.PI, u = [Math.cos(a), Math.sin(a)], l = G.pt.map(q => [q[0] * M * u[0] + q[1] * M * u[1], q[1] * M * u[0] - q[0] * M * u[1]]), d0 = Math.min(...l.map(q => q[0])), y0 = (Math.min(...l.map(q => q[1])) + Math.max(...l.map(q => q[1]))) / 2;
        const r = Math.max(...l.map(q => q[0] - d0 + Math.max(H * 1.25, Math.abs(q[1] - y0) * 1.3 + .15))); return { x: d0 * u[0] - y0 * u[1], y: P + H * .47 + patlat * .17, z: d0 * u[1] + y0 * u[0], r: r + patlat * .55, az: Y.yon + 180, el: Math.min(4, Math.asin(Math.min(1, H * .3 / r)) / DR), fov: 50, s: [Y.yon + 159, Y.yon + 201, -8, 20, .8, 4], dar: 1.05 };
      },
      kose: () => { const i = Math.floor(R.kollar.length / 2), w = R.acilar[i - 1] / 2, q = dunya(i, 60, 0, 60), a = G.d[i].f / DR + w; return { x: q.x, y: P + .1, z: q.z, r: .62, az: a + 2, el: 27, fov: 40, s: [a - 27, a + 27, 4, 70, .3, 1.6], dar: .8 }; },
      ray: () => { const i = R.kollar.length - 1, q = dunya(i, R.kollar[i].L - 100, 0, 40), a = G.d[i].f / DR + 90; return { x: q.x, y: P + .08, z: q.z, r: .66, az: a + 15, el: 24, fov: 40, s: [a - 30, a + 60, 4, 70, .3, 1.6], dar: .8 }; },
      ustten: () => ({ x: Y.x, y: P + H * .5, z: Y.z, r: Math.max(7.6, Y.cap * 3 + 1.3), az: Y.yon + 11, el: 58, fov: 22, s: [0, 360, 40, 88, 3, 12], dar: 1.1 })
    };
    const icinde = (x, z) => { let c = false; const l = G.ic; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [d, e] = l[j]; if (b * M > z !== e * M > z && x < (d - a) * M * (z - b * M) / ((e - b) * M) + a * M) c = !c; } return c; };
    const disarida = (x, z) => G.pt.length > 2 ? G.d.some((d, i) => (x - G.pt[i][0] * M) * d.n[0] + (z - G.pt[i][1] * M) * d.n[1] < 0) : (z - G.pt[0][1] * M) < 0;
    const sakin = matchMedia('(prefers-reduced-motion: reduce)');
    function git(ad, hemen) {
      gor = ad; const h = GOR[ad](), as = kap.clientWidth / kap.clientHeight; h.r *= Math.max(1, h.dar / as); sinir = h.s; sinir[5] = Math.max(sinir[5], h.r * 1.2);
      cancelAnimationFrame(anim);
      if (hemen || sakin.matches) { Object.assign(k, h); return iste(); }
      const b = { ...k }, t0 = performance.now(); let d = h.az - b.az; d = ((d + 540) % 360) - 180;
      (function adim(t) {
        const u = Math.min(1, Math.max(0, (t - t0) / 900)), e = u * u * (3 - 2 * u);
        for (const n of ['x', 'y', 'z', 'r', 'el', 'fov']) k[n] = b[n] + (h[n] - b[n]) * e;
        k.az = u < 1 ? b.az + d * e : h.az; iste(); if (u < 1) anim = requestAnimationFrame(adim);
      })(t0);
    }
    const kis = (v, a, b) => Math.min(b, Math.max(a, v));
    function dondur(dx, dy, z = 1) {
      cancelAnimationFrame(anim); const q = sinir;
      k.az = q[1] - q[0] >= 360 ? k.az + dx : kis(k.az + dx, q[0], q[1]); k.el = kis(k.el + dy, q[2], q[3]); k.r = kis(k.r * z, q[4], q[5]); iste();
    }
    const parmak = new Map(); let ara = 0;
    el.addEventListener('pointerdown', e => { parmak.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); ara = 0; });
    el.addEventListener('pointermove', e => {
      const o = parmak.get(e.pointerId); if (!o) return; parmak.set(e.pointerId, [e.clientX, e.clientY]);
      if (parmak.size === 2) { const [a, b] = [...parmak.values()], m = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ara) dondur(0, 0, ara / m); ara = m; }
      else dondur((e.clientX - o[0]) * .28, (e.clientY - o[1]) * .22);
    });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { parmak.delete(e.pointerId); ara = 0; });
    el.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); dondur(0, 0, Math.exp(e.deltaY * .004)); }, { passive: false });
    el.addEventListener('keydown', e => {
      const t = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4], '+': [0, 0, .88], '=': [0, 0, .88], '-': [0, 0, 1.14] }[e.key];
      if (t) { e.preventDefault(); dondur(...t); }
    });

    const v = new THREE.Vector3();
    function ciz() {
      bekle = false; if (!R) return;
      const a = k.az * DR, e = k.el * DR;
      kam.position.set(k.x + k.r * Math.cos(e) * Math.cos(a), k.y + k.r * Math.sin(e), k.z + k.r * Math.cos(e) * Math.sin(a));
      kam.fov = k.fov; kam.updateProjectionMatrix(); kam.lookAt(k.x, k.y, k.z);
      const disari = disarida(kam.position.x, kam.position.z), tepeden = kam.position.y > P + H;
      const gorUst = !tepeden && patlat < .01; for (const q of ust) q.visible = gorUst; for (const q of kapak) q.visible = !gorUst;
      const icte = icinde(kam.position.x, kam.position.z), arka = !icte && !disari && !tepeden; for (const q of altKutle) q.visible = !arka; for (const q of icDuvar) q.visible = arka; kapi.visible = !arka;
      const yakin = k.r < 1.7; olcuG.dis.visible = olcuVar && disari && !yakin; olcuG.ic.visible = olcuVar && !disari && !yakin && acik < .02 && patlat < .01;
      cizer.render(s, kam);
      const W = kap.clientWidth, Y = kap.clientHeight;
      const dolu = [];                                         // üst üste binecek etiketi gizle
      for (const q of etiketler) {
        v.copy(q.n).project(kam); const g = q.g.visible && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * Y, en = q.h.textContent.length * 7.4 + 16, bin = g && dolu.some(d => Math.abs(d[0] - x) < (d[2] + en) / 2 && Math.abs(d[1] - y) < 26);
        q.h.hidden = !g || bin; if (!q.h.hidden) { dolu.push([x, y, en]); q.h.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
      }
    }
    function iste() { if (!bekle) { bekle = true; requestAnimationFrame(ciz); } }
    const boyut = new ResizeObserver(() => { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; cizer.setSize(w, h, false); kam.aspect = w / h; if (R && gor) git(gor, true); iste(); });
    boyut.observe(kap);

    return {
      kur, git: (ad, hemen) => git(ad, hemen), yakinlas: z => dondur(0, 0, z),
      aciklik(t) { acik = t; yerlestir(); }, patlat(t) { patlat = t; yerlestir(); if ((t === 0 || t === 1) && (gor === 'dis' || gor === 'ic')) git(gor); }, olcu(b) { olcuVar = b; iste(); },
      gorunum(renk, ton, koyuluk, kapakR) { mt.alu.color.set(renk); mt.kapak.color.set(kapakR || '#1b1d1f'); mt.camTon.color.set(ton); mt.camTon.opacity = koyuluk; iste(); },
      /* Çıktı için sabit açıdan, kapalı kanatla fotoğraf; ekrandaki görünümü bozmaz */
      foto(ad, w, h) {
        const e = { k: { ...k }, gor, sinir, acik, patlat, olcuVar, pr: cizer.getPixelRatio() }; cancelAnimationFrame(anim);
        acik = 0; patlat = 0; olcuVar = false; yerlestir(); cizer.setPixelRatio(1); cizer.setSize(w, h, false); kam.aspect = w / h;
        const q = GOR[ad](); q.r *= Math.max(1, q.dar / (w / h)); Object.assign(k, q); ciz();
        const u = el.toDataURL('image/jpeg', .9);
        ({ gor, sinir, acik, patlat, olcuVar } = e); k = e.k; cizer.setPixelRatio(e.pr); cizer.setSize(kap.clientWidth, kap.clientHeight, false); kam.aspect = kap.clientWidth / kap.clientHeight;
        yerlestir(); ciz(); return u;
      },
      resim: () => new Promise(c => { ciz(); el.toBlob(c, 'image/png'); })
    };
  };
})();
