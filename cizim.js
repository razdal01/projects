/* 2B teknik çizimler (SVG). Her çizim kendi mm ölçeğinde; f yazı boyudur. */
(function () {
  const sayi = v => v.toLocaleString('tr-TR', { maximumFractionDigits: 1, useGrouping: false });
  const yol = (pts, kapa = true) => 'M' + pts.map(p => p.map(n => +n.toFixed(2)).join(' ')).join('L') + (kapa ? 'Z' : '');
  const kare = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
  const yazi = (x, y, t, f, c = '', ek = '') => `<text x="${x}" y="${y}" font-size="${f}" class="${c}" ${ek}>${t}</text>`;
  /* Ölçü çizgisi: yatay (y sabit) ya da düşey (x sabit); u0,u1 ölçülen noktaların uzatma başlangıcı */
  function yatay(x0, x1, y, u, t, f) {
    const k = f * .3, s = y < u ? -1 : 1;
    return `<path class="olcu" d="M${x0} ${u}V${y + s * k}M${x1} ${u}V${y + s * k}M${x0} ${y}H${x1}M${x0 - k} ${y + k}l${2 * k} ${-2 * k}M${x1 - k} ${y + k}l${2 * k} ${-2 * k}"/>` + yazi((x0 + x1) / 2, y - f * .38, t, f, 'ol', 'text-anchor="middle"');
  }
  function dusey(y0, y1, x, u, t, f) {
    const k = f * .3, s = x < u ? -1 : 1, m = (y0 + y1) / 2, xx = x - f * .38;
    return `<path class="olcu" d="M${u} ${y0}H${x + s * k}M${u} ${y1}H${x + s * k}M${x} ${y0}V${y1}M${x - k} ${y0 + k}l${2 * k} ${-2 * k}M${x - k} ${y1 + k}l${2 * k} ${-2 * k}"/>` + yazi(xx, m, t, f, 'ol', `text-anchor="middle" transform="rotate(-90 ${xx} ${m})"`);
  }
  let sira = 0;
  const svg = (x, y, w, h, ad, ic, min) => { const id = 'tara' + (++sira); return `<svg viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${ad}" style="min-width:${min}px">
    <defs><pattern id="${id}" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="scale(${w / 70}) rotate(45)"><path d="M0 0V1" stroke="currentColor" stroke-width=".16"/></pattern></defs>${ic.replaceAll('url(#tara)', `url(#${id})`)}</svg>`; };

  /* İki nokta arası, her yönde ölçü. (nx,ny) ölçünün kaydırıldığı birim yön, d0 uzatma başı, d ölçü çizgisi */
  function egik(P, Q, nx, ny, d0, d, t, f) {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1, ux = (Q[0] - P[0]) / L, uy = (Q[1] - P[1]) / L, k = f * .3, at = (S, m) => [S[0] + nx * m, S[1] + ny * m], a = at(P, d), b = at(Q, d);
    const cx = (ux + nx) * k, cy = (uy + ny) * k, m = at([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], d); let ac = Math.atan2(uy, ux) * 180 / Math.PI; if (ac > 90.01 || ac <= -89.99) ac += ac > 0 ? -180 : 180; if (Math.abs(ac - 90) < .02) ac = -90;
    const r = ac * Math.PI / 180, x = m[0] + Math.sin(r) * f * .38, y = m[1] - Math.cos(r) * f * .38, z = q => q.map(v => +v.toFixed(2)).join(' ');
    return `<path class="olcu" d="M${z(at(P, d0))}L${z(at(P, d + k))}M${z(at(Q, d0))}L${z(at(Q, d + k))}M${z(a)}L${z(b)}M${z([a[0] - cx, a[1] - cy])}L${z([a[0] + cx, a[1] + cy])}M${z([b[0] - cx, b[1] - cy])}L${z([b[0] + cx, b[1] + cy])}"/>` + yazi(x.toFixed(2), y.toFixed(2), t, f, 'ol', `text-anchor="middle" transform="rotate(${ac.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})"`);
  }
  const yerel = (O, d) => (x, z) => [O[0] + d.v[0] * x + d.n[0] * z, O[1] + d.v[1] * x + d.n[1] * z];
  /* Camın kesiti: tek cam ya da çıtalı ısıcam */
  function camKes(N, x0, x1, o, p, sinif) {
    const D = (a, b, c, d, s) => `<path class="${s}" d="${yol([N(a, c), N(b, c), N(b, d), N(a, d)])}"/>`, c = p.cam / 2, t = (p.cam - p.bosluk) / 2;
    return p.bosluk ? D(x0, x1, o - c, o - c + t, sinif) + D(x0, x1, o + c - t, o + c, sinif) + D(x0, x0 + 9, o - c + t, o + c - t, 'ara') + D(x1 - 9, x1, o - c + t, o + c - t, 'ara') : D(x0, x1, o - c, o + c, sinif);
  }

  function plan(R) {
    const { p } = R, g = p.kasaG, o = g / 2, G = Hesap.geometri(R, Hesap.planYon(R.acilar)), duv = 170, bina = R.donus <= 181, cok = bina ? G.kutle(duv, duv, 60) : [];
    const hep = [...G.pt, ...cok], xs = hep.map(q => q[0]), ys = hep.map(q => q[1]), W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys), f = Math.max(W * .8, H, 900) / 40, d = f * 2.1;
    let s = '', ust = '';
    if (bina) s += `<path class="duvar" fill="url(#tara)" d="${yol(cok)}"/>`;
    s += `<path class="ince" d="${yol(G.kaydir(140), false)}"/>`;
    R.kollar.forEach((k, i) => {
      const N = yerel(G.pt[i], G.d[i]), D = (x0, x1, z0, z1, c) => `<path class="${c}" d="${yol([N(x0, z0), N(x1, z0), N(x1, z1), N(x0, z1)])}"/>`;
      s += `<path class="kasa" d="${yol([N(k.r0, 0), N(k.r1, 0), N(k.r1 - g * k.sag.c, g), N(k.r0 + g * k.sol.c, g)])}"/>`;
      if (k.sol.tip === 'duvar') s += D(k.r0, k.r0 + p.yanG, 0, g, 'dolu'); if (k.sag.tip === 'duvar') s += D(k.r1 - p.yanG, k.r1, 0, g, 'dolu');
      k.kanatlar.forEach(q => {
        s += D(q.x0, q.x1, o - p.bazaG / 2, o + p.bazaG / 2, 'baza') + D(q.x0, q.x1, o - p.cam / 2, o + p.cam / 2, 'cam');
        if (q.yigin) {
          const sol = q.yigin === 'sol', yx = k[q.yigin].yigPay + 2 + p.bazaG / 2 + q.sira * (p.bazaG + 2), x = sol ? yx : k.L - yx;
          ust += D(x - p.bazaG / 2, x + p.bazaG / 2, o, o + q.cam, 'acikk');
          if (!q.sira) { const a = N(sol ? q.x1 : q.x0, o), b = N(sol ? q.x0 : q.x1, o + q.cam); ust += `<path class="yay" d="M${a.map(v => v.toFixed(1))} A${q.cam} ${q.cam} 0 0 ${sol ? 1 : 0} ${b.map(v => v.toFixed(1))}"/>`; }
        }
        R.delikler.filter(d => d.kanat === q.kod).forEach(d => { const m = q.x0 + d.x, b = d.cap / 2; ust += d.tur === 'kombi' ? D(m - b, m + b, -28, 240, 'boru') : D(m - b, m + b, o - p.cam / 2 - 5, o + p.cam / 2 + 5, 'boru'); });
        const [x, y] = N((q.x0 + q.x1) / 2, g + f * 1.5); if (q.cam > f * 2.6) ust += `<circle class="poz" cx="${x}" cy="${y}" r="${f * .95}"/>` + yazi(x, y + f * .32, q.kod, f * .85, 'pozy', 'text-anchor="middle"') + egik(N(q.x0, 0), N(q.x1, 0), -G.d[i].n[0], -G.d[i].n[1], 10, d * .8, sayi(q.cam), f);
      });
      ust += egik(G.pt[i], G.pt[i + 1], -G.d[i].n[0], -G.d[i].n[1], 10, d * 2.05, k.L > f * 6 ? `${k.ad} kolu ${sayi(k.L)}` : k.L > f * 1.9 ? sayi(k.L) : '', f);
      if (!k.kanatlar.some(q => q.cam > f * 2.6)) { const [x, y] = N(k.L / 2, g + f * 1.5); ust += yazi(x, y + f * .3, k.ad, f, '', 'text-anchor="middle"'); }
      if (i && (i === 1 || R.acilar[i - 1] !== R.acilar[i - 2]) && k.L > f * 6) { const a = R.acilar[i - 1], b = N(g * k.sol.c + f * 3.4, g + f * 3.4 * k.sol.c / Math.max(.4, k.sol.c)); ust += yazi(b[0], b[1], sayi(a) + '°', f, 'sol', 'text-anchor="middle"'); }
    });
    const c = G.ic.reduce((t, q) => [t[0] + q[0] / G.ic.length, t[1] + q[1] / G.ic.length], [0, 0]);
    ust += yazi(c[0], c[1] + (R.kollar.length === 1 ? f * 3 : f), 'Balkon içi', f * 1.15, '', 'text-anchor="middle"');
    const e = d * 3.1, bx = Math.min(...xs), by = Math.min(...ys), dk = G.kaydir(-e), kx = [...dk.map(q => q[0]), bx, Math.max(...xs)], ky = [...dk.map(q => q[1]), by, Math.max(...ys)], x0 = Math.min(...kx), y0 = Math.min(...ky);
    return svg(x0 - 10, y0 - 10, Math.max(...kx) - x0 + 20, Math.max(...ky) - y0 + 20, 'Üstten plan', s + ust, 560);
  }

  /* Menfez kanatçıklı, baca iç içe iki daire */
  function daire(d, x, y) {
    const r = d.cap / 2; let t = `<circle class="delik" cx="${x}" cy="${y}" r="${r}"/>`;
    if (d.tur === 'kombi') return t + `<circle class="delik" cx="${x}" cy="${y}" r="${r * .55}"/>`;
    for (let i = -2; i <= 2; i++) { const v = i * r / 3, w = Math.sqrt(r * r - v * v) * .88; t += `<path class="ince2" d="M${x - w} ${y + v}H${x + w}"/>`; }
    return t;
  }

  /* Delinecek her cam için ayrı imalat resmi, içeriden bakış */
  function delikli(R) {
    return R.camlar.filter(c => c.delikler.length).map(c => {
      const f = 46, d = 95, dl = [...c.delikler].sort((a, b) => a.y - b.y);
      let s = kare(0, 0, c.g, c.y, 'camy') + yatay(0, c.g, c.y + d * (dl.length + 1), c.y + 8, sayi(c.g), f) + dusey(0, c.y, -d * (dl.length + 1), -8, sayi(c.y), f);
      dl.forEach((q, i) => {
        const y = c.y - q.y, r = q.cap / 2;
        s += daire(q, q.x, y) + `<path class="eksen" d="M${q.x} ${y - r - 25}V${c.y}M0 ${y}H${q.x + r + 25}"/>`;
        s += yatay(0, q.x, c.y + d * (i + 1), c.y + 8, sayi(q.x), f) + dusey(y, c.y, -d * (i + 1), -8, sayi(q.y), f);
        s += yazi(c.g + 26, y - 4, `${q.tur === 'menfez' ? 'Menfez' : 'Kombi'}`, f) + yazi(c.g + 26, y + f, `Ø ${sayi(q.cap)}`, f, 'ol');
      });
      const sol = d * (dl.length + 1) + 70;
      return `<figure class="dc"><figcaption><h3>${c.kod} camı</h3></figcaption><div class="scroll">${svg(-sol, -30, sol + c.g + 230, c.y + d * (dl.length + 1) + 60, c.kod + ' camı delik ölçüleri', s, 290)}</div></figure>`;
    }).join('');
  }

  const g2 = p => p.kasaG / 2;
  /* aralik: [ilk kol, son kol]; uzun işler çıktıda satırlara bölünür */
  function gorunus(R, aralik) {
    const { p } = R, [i0, i1] = aralik || [0, R.kollar.length - 1], KL = R.kollar.slice(i0, i1 + 1), H = R.h, ar = 210, top = KL.reduce((t, k) => t + k.L, 0) + ar * (KL.length - 1), f = Math.min(Math.max(top, 2000) / 64, Math.min(...KL.flatMap(k => k.kanatlar.map(q => q.cam))) / 4.6), d = f * 2;
    const y0 = p.altKasa, y1 = y0 + R.yanBoy, b0 = y0 + p.kasaBosluk, b1 = b0 + R.kanatH, c0 = b0 + p.bazaH - p.camGir; let s = '', bas = 0;
    KL.forEach((k, i) => {
      const x0 = bas, K = (u, w, a, b, c) => kare(+(x0 + u).toFixed(2), +(H - b).toFixed(2), +(w - u).toFixed(2), +(b - a).toFixed(2), c);
      s += K(k.r0, k.r1, 0, y0, 'dolu') + K(k.r0, k.r1, y1, y1 + p.ustKasa, 'dolu');
      if (k.sol.tip === 'duvar') s += K(k.r0, k.r0 + p.yanG, y0, y1, 'dolu') + kare(-110, -30, 110, H + 30, 'tarali" fill="url(#tara)');
      if (k.sag.tip === 'duvar') s += K(k.r1 - p.yanG, k.r1, y0, y1, 'dolu') + kare(x0 + k.L, -30, 110, H + 30, 'tarali" fill="url(#tara)');
      k.kanatlar.forEach(q => {
        const m = x0 + (q.x0 + q.x1) / 2, w = q.cam, gir = p.cita ? p.citaGir : 0;
        s += K(q.x0, q.x1, b0 + p.bazaH, b1 - p.bazaH, 'camy');
        if (p.cita) { const l = q.eSol ?? k.sol.pay - g2(p) * k.sol.c, r = q.eSag ?? k.sag.pay - g2(p) * k.sag.c; s += K(q.x0 - l, q.x0 + gir, b0 + p.bazaH, b1 - p.bazaH, 'dolu') + K(q.x1 - gir, q.x1 + r, b0 + p.bazaH, b1 - p.bazaH, 'dolu'); }
        s += K(q.x0, q.x1, b0, b0 + p.bazaH, 'dolu') + K(q.x0, q.x1, b1 - p.bazaH, b1, 'dolu') + `<path class="parla" d="M${m - w * .22} ${H * .5}l${w * .3} ${-w * .42}M${m - w * .1} ${H * .51}l${w * .22} ${-w * .31}"/>`;
        s += `<circle class="poz" cx="${m}" cy="${H * .68}" r="${f}"/>` + yazi(m, H * .68 + f * .34, q.kod, f * .9, 'pozy', 'text-anchor="middle"') + yazi(m, H * .68 + f * 2.2, `${sayi(w)} × ${sayi(R.camH)}`, f * .82, '', 'text-anchor="middle"');
        const y = H * .68 + f * 3.3, r = f * .9;                // açılma yönü oku ya da sabit yazısı
        s += q.yigin ? `<path class="yon" d="M${m + (q.yigin === 'sol' ? r : -r)} ${y}h${q.yigin === 'sol' ? -2 * r : 2 * r}m${q.yigin === 'sol' ? r * .6 : -r * .6} ${-r * .45}l${q.yigin === 'sol' ? -r * .6 : r * .6} ${r * .45}l${q.yigin === 'sol' ? r * .6 : -r * .6} ${r * .45}"/>` : yazi(m, y + f * .3, 'sabit', f * .8, 'sol', 'text-anchor="middle"');
        R.delikler.filter(d => d.kanat === q.kod).forEach(d => { const dx = x0 + q.x0 + d.x, dy = H - c0 - d.y; s += daire(d, dx, dy) + yazi(dx, dy + d.cap / 2 + f * 1.1, `${d.tur === 'menfez' ? 'Menfez' : 'Kombi'} Ø${sayi(d.cap)}`, f * .8, '', 'text-anchor="middle"'); });
        s += yatay(x0 + q.x0, x0 + q.x1, H + d * .95, H + 8, sayi(w), f);
        if (q.yigin && !q.sira) { const a = q.yigin === 'sol' ? q.x1 - 130 : q.x0 + 40; s += K(a, a + 90, b0 + 14, b0 + 30, 'kol'); }
      });
      s += yatay(x0, x0 + k.L, H + d * 1.95, H + 8, sayi(k.L), f) + yazi(x0 + k.L / 2, -d * .55, k.ad + ' kolu', f * 1.1, '', 'text-anchor="middle"');
      if (i) s += dusey(0, H, x0 - ar / 2 + f * .5, x0 - 8, sayi(H), f) + yazi(x0 - ar / 2, -d * .55, sayi(R.acilar[i0 + i - 1]) + '°', f, 'sol', 'text-anchor="middle"');
      bas = x0 + k.L + ar;
    });
    const son = bas - ar; if (KL.length === 1) s += dusey(0, H, -110 - d * .75, -114, sayi(H), f);
    s += dusey(H - c0 - R.camH, H - c0, son + 110 + d * .75, son + 114, 'cam ' + sayi(R.camH), f);
    const sol = KL.length === 1 ? 130 + d * 1.4 : 130;
    return svg(-sol, -d * 1.6, sol + son + 130 + d * .9, H + d * 4, 'İçten görünüş, kollar yan yana açılmış', s, Math.max(700, Math.min(6000, 380 + KL.reduce((t, k) => t + k.n, 0) * 62)));
  }

  const kesit = (k, x, y, ters) => {                          // y: profilin alt kotu (SVG, aşağı pozitif)
    const T = ([u, v]) => [x + u, ters ? y - (ters - v) : y - v];
    return `<path class="met" fill-rule="evenodd" d="${yol(k.dis.map(T))}${k.bos.map(b => yol(b.map(T))).join('')}"/>`;
  };
  const ok = (x, y, x1, y1, t, f) => `<path class="kilavuz" d="M${x} ${y}L${x1 - 3} ${y1}H${x1}"/><circle class="nokta" cx="${x}" cy="${y}" r="1.3"/>` + yazi(x1 + 2.5, y1 + f * .34, t, f);

  function dusKesit(R) {
    const { p } = R, g = p.kasaG, o = g / 2, f = 7, bx = o - p.bazaG / 2, K = (a, b) => Hesap.kasaKesit(a, b, p.tip), Bz = Hesap.bazaKesit(p.bazaG, p.bazaH, p.camGir, p.tip), bc = p.tip ? 3.5 : 4;
    // Alt düğüm y=0 mermer üstü; üst düğüm kırılma çizgisinin üstünde
    const b0 = -(p.altKasa + p.kasaBosluk), c0 = b0 - p.bazaH + p.camGir, kir = b0 - p.bazaH - 34, kir2 = kir - 12;
    const u1 = kir2 - 34, uB = u1 - p.bazaH, uK = uB - p.kasaBosluk, uT = uK - p.ustKasa, tav = uT - p.tavanPayi;
    const cam = o - p.cam / 2, fw = Math.max(1, cam - bx - bc), fit = (y, h) => kare(cam - fw, y, fw, h, 'fitil') + kare(cam + p.cam, y, fw, h, 'fitil');
    const camd = (y0, y1, c) => { if (!p.bosluk) return kare(cam, y0, p.cam, y1 - y0, 'camd'); const t = (p.cam - p.bosluk) / 2; return kare(cam, y0, t, y1 - y0, 'camd') + kare(cam + p.cam - t, y0, t, y1 - y0, 'camd') + kare(cam + t, c, p.bosluk, 10, 'ara'); };
    let s = kare(-26, 0, g + 52, 15, 'mer') + kare(-14, 15, g + 28, 13, 'tarali" fill="url(#tara)') + kare(-26, tav - 22, g + 52, 22, 'tarali" fill="url(#tara)');
    s += kesit(K(g, p.altKasa), 0, 0) + kesit(Bz, bx, b0) + kesit(K(g, p.ustKasa), 0, uK, p.ustKasa) + kesit(Bz, bx, u1, p.bazaH);
    s += camd(kir, c0, c0 - 10) + camd(uB + p.bazaH - p.camGir, kir2, uB + p.bazaH - p.camGir);
    s += fit(b0 - p.bazaH, 9) + fit(u1 - 9, 9);
    const tek = (y, yy) => kare(o - 2.5, Math.min(y, yy), 5, Math.abs(y - yy), 'pim') + `<rect x="${o - 9.5}" y="${yy - 4}" width="19" height="8" rx="2" class="teker"/>`;
    s += tek(b0 + 1, b0 + p.kasaBosluk + 13) + tek(uB - 1, uK - 13);
    s += `<path class="kirik" d="M${o - 15} ${kir + 3}l10 -4l8 6l12 -5M${o - 15} ${kir2 + 3}l10 -4l8 6l12 -5"/>`;
    s += yatay(0, g, 40, 30, sayi(g), f) + dusey(b0 + p.kasaBosluk, 0, -34, -2, sayi(p.altKasa), f) + dusey(b0 - p.bazaH, b0, -34, bx - 2, sayi(p.bazaH), f) + dusey(uT, uK, -34, -2, sayi(p.ustKasa), f) + dusey(uB, u1, -34, bx - 2, sayi(p.bazaH), f);
    s += dusey(tav, 0, -54, -28, sayi(R.h), f);
    const x = 80;
    s += ok(g + 14, tav - 10, x, tav - 10, 'Tavan', f) + ok(g - 4, tav + 2, x, tav + 6, `Montaj payı ${sayi(p.tavanPayi)}`, f) + ok(g - 6, uT + 26, x, uT + 24, 'Üst kasa', f) + ok(o + 6, uK - 13, x, uT + 43, 'Kılavuz pim', f)
      + ok(bx + p.bazaG - 4, uB + 14, x, uB + 14, 'Üst kanat bazası', f) + ok(cam + p.cam + fw / 2, u1 - 5, x, u1 - 2, 'Cam sıkma fitili', f)
      + ok(cam + p.cam - 2, kir + 12, x, kir + 8, p.bosluk ? `${sayi(p.cam)} mm ısıcam` : `${sayi(p.cam)} mm cam`, f) + ok(cam + p.cam - 2, c0 - 3, x, b0 - p.bazaH + 12, `Cam girişi ${sayi(p.camGir)}`, f) + ok(bx + p.bazaG - 4, b0 - 8, x, b0 - 14, 'Alt kanat bazası', f)
      + ok(o + 7, b0 + p.kasaBosluk + 13, x, b0 + 14, 'Taşıyıcı teker', f) + ok(g - 8, -22, x, -20, 'Alt kasa (ray)', f) + ok(g + 14, 7, x, 7, 'Mermer', f);
    return svg(-68, tav - 26, 246, 74 - tav, 'Düşey kesit, alt ve üst düğüm', s, 340);
  }

  function koseDetay(R, no) {
    const { p } = R, g = p.kasaG, o = g / 2, f = 7, L = 168, aci = R.acilar[no], a = (180 - aci) * Math.PI / 180, A = R.kollar[no], B = R.kollar[no + 1], c = B.sol.c, pay = A.sag.pay;
    const B0 = yerel([0, 0], { v: [1, 0], n: [0, 1] }), A0 = yerel([0, 0], { v: [-Math.cos(a), Math.sin(a)], n: [Math.sin(a), Math.cos(a)] }); let s = '';
    for (const [N, { pay, bin }] of [[A0, A.sag], [B0, B.sol]]) {
      // uc(k): köşe parçasının iki kenarı; binmeli köşede düz, aynı kapaklarda açıortayda gönyeli
      const uc = k => bin ? [o - bin * k, o - bin * k] : [(o - k) * c, (o + k) * c], parca = (k, u, s) => { const [x0, x1] = uc(k); return `<path class="${s}" d="${yol([N(x0, o - k), N(u, o - k), N(u, o + k), N(x1, o + k)])}"/>`; };
      s += `<path class="kasa" d="${yol([N(0, 0), N(L, 0), N(L, g), N(g * c, g)])}"/><path class="ince" d="${yol([N((o - 12) * c, o - 12), N(L, o - 12)], false)}${yol([N((o + 12) * c, o + 12), N(L, o + 12)], false)}"/>`;
      s += `<path class="baza" d="${yol([N(pay, o - p.bazaG / 2), N(L, o - p.bazaG / 2), N(L, o + p.bazaG / 2), N(pay, o + p.bazaG / 2)])}"/>` + camKes(N, pay, L + (p.bosluk ? 9 : 0), o, p, 'camd');
      const k = p.cita ? p.bazaG / 2 : p.cam / 2 + 2, u = pay + (p.cita ? p.citaGir : 5);
      if (!p.cita) s += parca(p.bazaG / 2, pay, 'kapakd'); s += parca(k, u, p.cita ? 'citad' : 'kfit');
    }
    s += `<path class="gonye" d="${yol([[0, 0], [g * c, g]], false)}"/>` + egik(B0(o * c, 0), B0(B.sol.pay, 0), 0, -1, 1, 10, sayi(B.sol.pay - o * c), f) + egik(A0(o * c, 0), A0(pay, 0), -Math.sin(a), -Math.cos(a), 1, 10, sayi(pay - o * c), f);
    const X = 92 + Math.max(0, 150 / Math.tan(aci * Math.PI / 180)), q = (N, x, z, y, t) => { const w = N(x, z); return ok(+w[0].toFixed(1), +w[1].toFixed(1), X, y, t, f); };
    s += q(B0, (g - 4) * c, g - 4, 74, `${sayi((180 - aci) / 2)}° gönye kesim`) + q(A0, (o + 2) * c + 3, o + 2, 92, p.cita ? `${sayi(aci)}° köşe çıtası` : `Şeffaf ${sayi(aci)}° köşe fitili`) + q(A0, (o + pay) / 2 + 3, o + p.bazaG / 2 - 1.5, 110, `${A.sag.kap === 'buyuk' ? 'Büyük' : 'Küçük'} kapak (${A.ad} kolu)`) + q(A0, pay + 50, o + p.cam / 2 - 2, 128, p.bosluk ? `${sayi(p.cam)} mm ısıcam` : `${sayi(p.cam)} mm cam`) + q(A0, pay + 70, g - 3, 146, 'Kasa');
    const son = A0(L, o), u = A0(L, 0), v = A0(L, g); s += yazi(L + (p.bosluk ? 12 : 3), o + 2.5, B.kanatlar[0].kod, f) + yazi(son[0] - Math.cos(a) * (p.bosluk ? 18 : 9), son[1] + Math.sin(a) * (p.bosluk ? 18 : 9) + 2, A.kanatlar.at(-1).kod, f, '', 'text-anchor="middle"') + yazi(-16, -22, 'Dış köşe', f);
    const x0 = Math.min(-26, u[0], v[0]) - 14, y1 = Math.max(156, u[1], v[1], son[1]) + 28;
    return svg(x0, -32, Math.max(L + 32, X + 100) - x0, y1 + 32, `${sayi(aci)} derece köşe birleşimi, üstten`, s, 340);
  }
  const kapAd = k => k === 'buyuk' ? 'büyük' : 'küçük', koseTip = (R, i) => [R.acilar[i], R.kollar[i].sag.kap, R.kollar[i + 1].sol.kap].join();
  const kose = R => R.acilar.map((a, i) => R.acilar.findIndex((_, j) => koseTip(R, j) === koseTip(R, i)) === i ? `<figure class="y"><figcaption><h3>Köşe birleşimi, ${sayi(a)}°</h3><p>${R.kollar[i].ad} kolunda ${kapAd(R.kollar[i].sag.kap)}, ${R.kollar[i + 1].ad} kolunda ${kapAd(R.kollar[i + 1].sol.kap)} kapak. ${R.kollar[i].sag.bin ? 'Büyük kapaklı taraf köşeyi kapatır, küçük kapaklı taraf ona dayanır. ' : ''}Kırmızı ölçüler kapak payıdır.</p></figcaption><div class="scroll">${koseDetay(R, i)}</div></figure>` : '').join('');

  window.Cizim = { plan, gorunus, delikli, dusKesit, kose, sayi };
})();
