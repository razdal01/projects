/* 3B sahne. Birim: metre. Köşenin dış ucu x=z=0; B (sağ) kolu +x, A (sol) kolu +z boyunca. */
(function () {
  const M = 0.001, ANTRASIT = 0x495258; // RAL 7016, ton eşleme sonrası #383e42 civarına düşer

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
    el.setAttribute('aria-label', 'L cam balkonun üç boyutlu görünümü. Ok tuşlarıyla döndürün, artı ve eksiyle yakınlaşın.');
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
    let R, P, H, kanatlar = [], ust = [], altKutle = [], kapak = [], icDuvar = [], kapi, ustKasalar = [], etiketler = [], acik = 0, patlat = 0, olcuVar = true, bekle = false;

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

    /* Kesiti x boyunca uzat. gonye: köşe ucunu 45° keser. */
    function profil({ dis, bos }, boy, m, gonye, ters) {
      const f = ters ? ([x, y]) => new THREE.Vector2(x * M, (ters - y) * M) : ([x, y]) => new THREE.Vector2(x * M, y * M);
      const sh = new THREE.Shape(dis.map(f)); sh.holes = bos.map(b => new THREE.Path(b.map(f)));
      const g = new THREE.ExtrudeGeometry(sh, { depth: boy * M, bevelEnabled: false, steps: 1 });
      g.rotateY(-Math.PI / 2); g.translate(boy * M, 0, 0);
      if (gonye) { const q = g.attributes.position; for (let i = 0; i < q.count; i++) if (q.getX(i) < 1e-5) q.setX(i, q.getZ(i)); g.computeVertexNormals(); }
      const n = new THREE.Mesh(g, m); n.castShadow = n.receiveShadow = true; return n;
    }

    /* Menfez ve baca borusu; panel içinde -z dışarı, +z içeri. Boru ve menfez biçimi temsilidir. */
    function delikParca(a, d, y) {
      const boru = (r0, r1, z0, z1, m) => {                    // içi boş silindir
        const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, r0, 0, Math.PI * 2, true); s.holes.push(h);
        const q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 40 }), m); q.position.set(d.lx, y, z0); q.castShadow = q.receiveShadow = true; a.add(q);
      };
      const r = d.r;
      if (d.tur === 'menfez') {
        boru(r - .006, r - .001, -.007, .007, mt.beyaz); boru(r - .006, r + .011, -.0075, -.004, mt.beyaz); boru(r - .006, r + .011, .004, .0075, mt.beyaz);
        for (let v = -r + .014; v < r - .008; v += .013) {
          const w = Math.sqrt(Math.max(0, (r - .006) ** 2 - v * v)); if (w < .008) continue;
          const l = new THREE.Mesh(new THREE.BoxGeometry(2 * w, .0016, .013), mt.beyaz); l.position.set(d.lx, y + v, 0); l.rotation.x = -.6; l.castShadow = true; a.add(l);
        }
      } else {
        const b = r - .005;
        boru(b, r + .014, -.0075, -.004, mt.koyu); boru(b, r + .014, .004, .0075, mt.koyu);
        boru(b * .9, b, -.2, .3, mt.beyaz); boru(b * .5, b * .56, -.235, .3, mt.celik);
        boru(b * .9, b + .004, -.2, -.185, mt.alu); boru(b * .9, b + .005, .27, .3, mt.koyu);
      }
    }

    function kolKur(k, ayna) {
      const p = R.p, g = new THREE.Group(), kasa = Hesap.kasaKesit(p.kasaG, p.altKasa), kasaU = Hesap.kasaKesit(p.kasaG, p.ustKasa);
      if (ayna) { g.matrixAutoUpdate = false; g.matrix.set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1); }
      const alt = profil(kasa, k.ray, mt.alu, true); alt.position.y = P; g.add(alt);
      const ustK = profil(kasaU, k.ray, mt.alu, true, p.ustKasa); ustK.position.y = P + H - (p.ustKasa + p.tavanPayi) * M; ustK.userData.y = ustK.position.y; g.add(ustK); ustKasalar.push(ustK);
      // Yan duvar profili: U kesit
      const x1 = k.ray * M, x0 = x1 - p.yan * M, y0 = P + p.altKasa * M, y1 = y0 + R.yanBoy * M, w = p.kasaG * M;
      kutu(x1 - .003, y0, 0, x1, y1, w, mt.alu, g); kutu(x0, y0, 0, x1 - .003, y1, .003, mt.alu, g); kutu(x0, y0, w - .003, x1 - .003, y1, w, mt.alu, g);
      kutu(x0, y0, w / 2 - .012, x0 + .004, y1, w / 2 + .012, mt.koyu, g);
      // Su tahliye delikleri
      for (let x = .22; x < k.ray * M - .1; x += .5) kutu(x, P + .008, -.0006, x + .028, P + .014, .001, mt.koyu, g, false);

      const baza = Hesap.bazaKesit(p.bazaG, p.bazaH, p.camGir), cw = k.cam * M, bh = p.bazaH * M, bg = p.bazaG * M, ch = R.camH * M, kh = R.kanatH * M;
      k.kanatlar.forEach((q, i) => {
        const a = new THREE.Group(), y = P + (p.altKasa + p.kasaBosluk) * M; a.position.set(q.duvarUc * M, y, p.kasaG / 2 * M);
        const ab = profil(baza, k.cam, mt.alu); ab.position.set(-cw, 0, -bg / 2);
        const ub = profil(baza, k.cam, mt.alu, false, p.bazaH); ub.position.set(-cw, kh - bh, -bg / 2); a.add(ab, ub);
        const cy = (p.bazaH - p.camGir) * M, ck = p.cam * M;
        const dl = R.delikler.filter(d => d.kanat === q.kod).map(d => ({ ...d, r: d.cap / 2 * M, lx: ayna ? -d.x * M : -cw + d.x * M, ly: d.y * M }));
        const cs = new THREE.Shape([[-cw + .0005, 0], [-.0005, 0], [-.0005, ch], [-cw + .0005, ch]].map(n => new THREE.Vector2(...n)));
        dl.forEach(d => { const h = new THREE.Path(); h.absarc(d.lx, d.ly, d.r, 0, Math.PI * 2, true); cs.holes.push(h); });
        const cg = new THREE.ExtrudeGeometry(cs, { depth: ck, bevelEnabled: false, curveSegments: 40 });
        const ton = new THREE.Mesh(cg, [mt.camTon, mt.camKenar]);
        ton.position.set(0, cy, -ck / 2); ton.renderOrder = 2; a.add(ton);
        const yan = new THREE.Mesh(cg, [mt.camYansi, mt.bos]); yan.position.copy(ton.position); yan.renderOrder = 3; a.add(yan);
        dl.forEach(d => delikParca(a, d, cy + d.ly));
        // Cam sıkma fitilleri
        for (const z of [-1, 1]) for (const yy of [bh - .006, kh - bh - .001]) kutu(-cw, yy, z > 0 ? ck / 2 : -.0098, 0, yy + .0075, z > 0 ? .0098 : -ck / 2, mt.koyu, a, false);
        // Uç kapakları
        for (const x of [-cw - .0012, 0]) for (const yy of [0, kh - bh]) kutu(x, yy, -bg / 2, x + .0012, yy + bh, bg / 2, mt.koyu, a, false);
        // Köşe tarafındaki şeffaf fitil
        const son = i === k.n - 1, fx = -cw - (son ? p.koseBosluk - 5 : p.kanatAra) * M;
        kutu(fx, bh + .001, -.007, -cw + .006, kh - bh - .001, .007, mt.fitil, a, false).renderOrder = 4;
        if (son) for (const yy of [0, kh - bh]) kutu(fx - .003, yy + .001, -.012, -cw, yy + bh - .001, .012, mt.koyu, a, false);
        // Taşıyıcı teker ve kılavuz pimler
        for (const x of [-.05, -cw + .05]) for (const yy of [-.004, kh + .004]) {
          const pim = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .02, 16), mt.celik); pim.position.set(x, yy, 0); a.add(pim);
          const tk = new THREE.Mesh(new THREE.CylinderGeometry(.0095, .0095, .008, 24), mt.koyu); tk.position.set(x, yy + (yy < 0 ? -.012 : .012), 0); a.add(tk);
        }
        if (i === 0 && k.oynar) {                                       // kilitli açma kolu
          const z = bg / 2, kx = -cw + .06;
          kutu(kx - .016, .006, z, kx + .016, .04, z + .006, mt.celik, a); kutu(kx - .006, .017, z + .006, kx + .006, .029, z + .024, mt.celik, a); kutu(kx - .006, .017, z + .018, kx + .085, .029, z + .026, mt.celik, a);
          kutu(kx - .014, kh - .038, z, kx + .014, kh - .008, z + .008, mt.celik, a);
        }
        a.userData = { q, i, y, sabit: i >= k.oynar }; g.add(a); kanatlar.push(a);
      });
      kok.add(g);
    }

    function bina() {
      const p = R.p, a = p.a * M, b = p.b * M, T = P + H, d = -.06, ic = .14, D = Math.max(a, b) + 2.3, alt = -3.4, tepe = T + 1.25;
      // Parapet, köşede gönyesiz bitişik
      kutu(d, alt, d, b, P - .03, ic, mt.siva, kok); kutu(d, alt, ic, ic, P - .03, a, mt.siva, kok);
      kutu(-.09, P - .03, -.09, b, P, .17, mt.mermer, kok); kutu(-.09, P - .03, .17, .17, P, a, mt.mermer, kok);
      kutu(ic, -.2, ic, b, 0, a, mt.zemin, kok);
      kutu(ic, 0, ic, b, .07, ic + .012, mt.beyaz, kok); kutu(ic, 0, ic, ic + .012, .07, a, mt.beyaz, kok);
      // Yapı kütlesi: tavan kotunda ikiye bölünür, üstten bakışta üst yarı kalkar
      const kutle = (y0, y1, dizi) => { for (const q of [kutu(b, y0, d, D, y1, D, mt.siva, kok), kutu(d, y0, a, b, y1, D, mt.siva, kok)]) if (dizi) dizi.push(q); };
      kutle(alt, T, altKutle); kutle(T, tepe, ust);
      kapak.push(kutu(b, T, d, D, T + .002, D, mt.kesik, kok, false), kutu(d, T, a, b, T + .002, D, mt.kesik, kok, false));
      ust.push(kutu(d + .002, T, d + .002, b, T + .01, a, mt.tavan, kok), kutu(d, T + .004, d, b, T + .24, a, mt.siva, kok), kutu(d - .03, T + .24, d - .03, D, T + .31, D, mt.mermer, kok));
      ust.push(kutu(d, T + .31, d, b, T + 1.1, ic, mt.siva, kok), kutu(d, T + .31, ic, ic, T + 1.1, a, mt.siva, kok), kutu(-.09, T + 1.1, -.09, D, T + 1.14, .17, mt.mermer, kok), kutu(-.09, T + 1.1, .17, .17, T + 1.14, D, mt.mermer, kok));
      // İçten bakışta kamera yan duvarların gerisindedir: duvarlar açılır, cephe duvarının iç yüzü görünür
      icDuvar.push(kutu(b, alt, ic - .02, D + 3, tepe, ic, mt.siva, kok, false), kutu(ic - .02, alt, a, ic, tepe, D + 3, mt.siva, kok, false));
      // Balkon kapısı (B kolunun duvarı)
      kapi = new THREE.Group(); kok.add(kapi);
      const z0 = Math.max(.62, a - .86), z1 = a - .1, ky = Math.min(2.12, T - .12), x = b;
      if (z1 - z0 > .4) {
        kutu(x - .05, 0, z0, x + .01, ky, z0 + .07, mt.beyaz, kapi); kutu(x - .05, 0, z1 - .07, x + .01, ky, z1, mt.beyaz, kapi);
        kutu(x - .05, ky - .07, z0, x + .01, ky, z1, mt.beyaz, kapi); kutu(x - .05, 0, z0, x + .01, .12, z1, mt.beyaz, kapi);
        kutu(x - .02, .12, z0 + .07, x + .005, ky - .07, z1 - .07, mt.odaCam, kapi);
        kutu(x - .085, 1.0, z0 + .03, x - .05, 1.02, z0 + .045, mt.celik, kapi); kutu(x - .085, 1.0, z0 + .03, x - .07, 1.02, z0 + .15, mt.celik, kapi);
      }
      esya(ic, a, b);
    }

    function esya(ic, a, b) {
      const sil = (r1, r2, h, x, y, z, m, n = 40) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m); q.position.set(x, y + h / 2, z); q.castShadow = q.receiveShadow = true; kok.add(q); return q; };
      const mx = Math.min(.62, b * .42), mz = Math.min(.66, a * .44);          // sehpa
      sil(.23, .23, .022, mx, .56, mz, mt.ahsap); sil(.014, .014, .55, mx, .01, mz, mt.alu, 20); sil(.16, .17, .012, mx, 0, mz, mt.alu);
      sil(.034, .024, .055, mx + .07, .588, mz - .04, mt.seramikB); sil(.06, .05, .007, mx + .07, .582, mz - .04, mt.seramikB); sil(.029, .029, .002, mx + .07, .638, mz - .04, mt.ahsap);
      const sx = ic + .17, sz = a - .2;                                         // saksı ve bitki, A kolunun dibi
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
      const p = R.p, a = p.a * M, b = p.b * M, r = .0028, T = P + H;
      etiketKap.textContent = ''; etiketler = [];
      const cizgi = (g, u, v, yazi, ana) => {
        const e = u.map((q, i) => Math.abs(v[i] - q)), en = e.indexOf(Math.max(...e)), k = .035;
        const c = (m0, m1) => { const q = new THREE.Mesh(new THREE.BoxGeometry(...m0.map((q, i) => Math.abs(m1[i] - q) + r)), mt.olcu); q.position.set(...m0.map((q, i) => (q + m1[i]) / 2)); g.add(q); };
        c(u, v); const dik = en === 1 ? 0 : 1;
        for (const n of [u, v]) { const x = [...n], y = [...n]; x[dik] -= k; y[dik] += k; c(x, y); }
        const h = document.createElement('span'); h.textContent = yazi; if (ana) h.className = 'ana'; etiketKap.append(h);
        etiketler.push({ h, g, n: new THREE.Vector3(...u.map((q, i) => (q + v[i]) / 2)) });
      };
      const cm = mm => (mm / 10).toLocaleString('tr-TR') + ' cm';
      for (const g of [olcuG.dis, olcuG.ic]) { g.children.forEach(q => q.geometry.dispose()); g.clear(); }
      cizgi(olcuG.dis, [0, P - .13, -.075], [b, P - .13, -.075], 'B kolu ' + cm(p.b), 1);
      cizgi(olcuG.dis, [-.075, P - .13, 0], [-.075, P - .13, a], 'A kolu ' + cm(p.a), 1);
      cizgi(olcuG.dis, [-.05, P, -.05], [-.05, T, -.05], cm(p.h), 1);
      cizgi(olcuG.ic, [0, P - .12, .19], [b, P - .12, .19], 'B kolu ' + cm(p.b), 1);
      cizgi(olcuG.ic, [.19, P - .12, 0], [.19, P - .12, a], 'A kolu ' + cm(p.a), 1);
      cizgi(olcuG.ic, [.07, P, .07], [.07, T, .07], cm(p.h), 1);
      const q = R.B.kanatlar[Math.min(1, R.B.n - 1)], y = P + .42;
      cizgi(olcuG.ic, [q.koseUc * M, y, .04], [q.duvarUc * M, y, .04], 'cam ' + cm(R.B.cam));
      const q2 = R.A.kanatlar[Math.min(1, R.A.n - 1)];
      cizgi(olcuG.ic, [.04, P + (p.altKasa + p.kasaBosluk + p.bazaH - p.camGir) * M, (q2.koseUc + 90) * M], [.04, P + (p.altKasa + p.kasaBosluk + p.bazaH - p.camGir + R.camH) * M, (q2.koseUc + 90) * M], 'cam ' + cm(R.camH));
    }

    /* Açılma sırası: 1 numara döner; sonrakiler önce duvara kayar, sonra döner */
    function yerlestir() {
      const yum = t => t * t * (3 - 2 * t);
      for (const a of kanatlar) {
        const { q, i, y } = a.userData;
        const adet = Math.max(1, R.A.oynar, R.B.oynar), t = a.userData.sabit ? 0 : Math.min(1, Math.max(0, acik * adet - i));
        const kay = yum(Math.min(1, t / .5)), don = yum(Math.max(0, (t - .42) / .58));
        const duvar = (R.p[a.userData.kol] - R.p.duvarPayi - R.p.yan - R.p.bazaG / 2 - 2 - i * (R.p.bazaG + 2)) * M;
        a.position.x = q.duvarUc * M + (duvar - q.duvarUc * M) * (i === 0 ? yum(t) : kay);
        a.rotation.y = don * Math.PI / 2; a.position.y = y + patlat * .15;
      }
      ustKasalar.forEach(k => k.position.y = k.userData.y + patlat * .34);
      cizer.shadowMap.needsUpdate = true; iste();
    }

    function kur(r) {
      R = r; P = r.p.parapet * M; H = r.p.h * M; kanatlar = []; ust = []; altKutle = []; kapak = []; icDuvar = []; ustKasalar = [];
      kok.traverse(o => o.geometry && o.geometry.dispose()); kok.clear();
      bina(); kolKur(r.B, false); kanatlar.forEach(k => k.userData.kol = 'b');
      const n1 = kanatlar.length; kolKur(r.A, true); kanatlar.slice(n1).forEach(k => k.userData.kol = 'a');
      gunes.position.set(-5.2, P + 5.4, -2.6); gunes.target.position.set(.8, P + .4, .8);
      olculer(); yerlestir(); if (gor) git(gor, true);
    }

    /* Kamera: küresel konum, görünüm başına sınırlar */
    const DR = Math.PI / 180, k0 = { x: .5, y: 1.7, z: .5, r: 5, az: 225, el: 8, fov: 36 };
    let k = { ...k0 }, gor, sinir, anim;
    const GOR = {
      dis: () => ({ x: R.p.b * M * .4, y: P + H * .4 + patlat * .16, z: R.p.a * M * .4, r: (4.25 + patlat * .7) * boyK(), az: 232, el: 8, fov: 36, s: [180, 270, -12, 32, 2, 8], dar: 1.25 }),
      ic: () => ({ x: .1, y: P + H * .4, z: .1, r: Math.hypot(R.p.a, R.p.b) * M * 1.22, az: Math.atan2(R.p.a, R.p.b) / DR, el: 4, fov: 50, s: [24, 66, -8, 20, .8, 4], dar: 1.05 }),
      kose: () => ({ x: .06, y: P + .1, z: .06, r: .62, az: 47, el: 27, fov: 40, s: [18, 72, 4, 70, .3, 1.6], dar: .8 }),
      ray: () => ({ x: R.p.b * M - .1, y: P + .08, z: .04, r: .66, az: 105, el: 24, fov: 40, s: [60, 150, 4, 70, .3, 1.6], dar: .8 }),
      ustten: () => ({ x: R.p.b * M * .5, y: P + H * .5, z: R.p.a * M * .5, r: 7.6 * boyK(), az: 236, el: 58, fov: 22, s: [0, 360, 40, 88, 3, 12], dar: 1.1 })
    };
    const boyK = () => Math.max(1, Math.max(R.p.a, R.p.b) / 1500 * .75 + R.p.h / 1850 * .25);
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
      const disari = kam.position.x < 0 || kam.position.z < 0, tepeden = kam.position.y > P + H;
      const gorUst = !tepeden && patlat < .01; for (const q of ust) q.visible = gorUst; for (const q of kapak) q.visible = !gorUst;
      const icte = kam.position.x < R.p.b * M && kam.position.z < R.p.a * M, arka = !icte && !disari && !tepeden; for (const q of altKutle) q.visible = !arka; for (const q of icDuvar) q.visible = arka; kapi.visible = !arka;
      const yakin = k.r < 1.7; olcuG.dis.visible = olcuVar && disari && !yakin; olcuG.ic.visible = olcuVar && !disari && !yakin && acik < .02 && patlat < .01;
      cizer.render(s, kam);
      const W = kap.clientWidth, Y = kap.clientHeight;
      for (const q of etiketler) {
        v.copy(q.n).project(kam); const g = q.g.visible && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        q.h.hidden = !g; if (g) q.h.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * Y).toFixed(1)}px) translate(-50%,-50%)`;
      }
    }
    function iste() { if (!bekle) { bekle = true; requestAnimationFrame(ciz); } }
    const boyut = new ResizeObserver(() => { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; cizer.setSize(w, h, false); kam.aspect = w / h; if (R && gor) git(gor, true); iste(); });
    boyut.observe(kap);

    return {
      kur, git: (ad, hemen) => git(ad, hemen), yakinlas: z => dondur(0, 0, z),
      aciklik(t) { acik = t; yerlestir(); }, patlat(t) { patlat = t; yerlestir(); if ((t === 0 || t === 1) && gor === 'dis') git(gor); }, olcu(b) { olcuVar = b; iste(); },
      gorunum(renk, ton, koyuluk) { mt.alu.color.set(renk); mt.camTon.color.set(ton); mt.camTon.opacity = koyuluk; iste(); },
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
