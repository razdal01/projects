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

  function plan(R) {
    const { p, A, B } = R, a = p.a, b = p.b, f = Math.max(a, b) / 40, d = f * 2.1, g = p.kasaG, o = g / 2;
    let s = '';
    s += `<path class="duvar" fill="url(#tara)" d="M${b} -60H${b + 170}V${a + 170}H-60V${a}H${b}Z"/>`;
    s += `<path class="ince" d="M140 ${a}V140H${b}"/>` + yazi(b * .42, 140 + f * 1.5, 'parapet iç yüzü', f * .85, 'sol', 'text-anchor="middle"');
    const kol = (k, ay) => {                                  // ay: x ile y yer değiştirir (A kolu)
      const N = (x, y) => ay ? [y, x] : [x, y], K = (x0, y0, x1, y1, c) => { const [q, w] = N(x0, y0), [e, r] = N(x1, y1); return kare(Math.min(q, e), Math.min(w, r), Math.abs(e - q), Math.abs(r - w), c); };
      let t = `<path class="kasa" d="${yol([N(0, 0), N(k.ray, 0), N(k.ray, g), N(g, g)])}"/>` + K(k.ray - p.yan, 0, k.ray, g, 'dolu');
      k.kanatlar.forEach((q, i) => {
        t += K(q.koseUc, o - p.bazaG / 2, q.duvarUc, o + p.bazaG / 2, 'baza') + K(q.koseUc, o - p.cam / 2, q.duvarUc, o + p.cam / 2, 'cam');
        const dx = k.L - p.duvarPayi - p.yan - p.bazaG / 2 - 2 - i * (p.bazaG + 2);
        if (i < k.oynar) t += K(dx - p.bazaG / 2, o, dx + p.bazaG / 2, o + k.cam, 'acikk');
        R.delikler.filter(d => d.kanat === q.kod).forEach(d => {
          const m = ay ? q.duvarUc - d.x : q.koseUc + d.x, b = d.cap / 2;
          t += d.tur === 'kombi' ? K(m - b, -28, m + b, 240, 'boru') : K(m - b, o - 9, m + b, o + 9, 'boru');
        });
        const m = (q.koseUc + q.duvarUc) / 2, [x, y] = N(m, g + f * 1.5);
        t += `<circle class="poz" cx="${x}" cy="${y}" r="${f * .95}"/>` + yazi(x, y + f * .32, q.kod, f * .9, 'pozy', 'text-anchor="middle"');
      });
      const q = k.kanatlar[0], uc = N(q.duvarUc, o + k.cam), bas = N(q.koseUc, o);
      if (k.oynar) t += `<path class="yay" d="M${bas} A${k.cam} ${k.cam} 0 0 ${ay ? 1 : 0} ${uc}"/>`;
      return t;
    };
    s += kol(B, false) + kol(A, true);
    s += yatay(0, b, -d * 2.05, -10, sayi(b), f) + dusey(0, a, -d * 2.05, -10, sayi(a), f);
    const e = B.kanatlar, h = A.kanatlar;
    e.forEach(q => s += yatay(q.koseUc, q.duvarUc, -d * .8, -10, sayi(B.cam), f));
    h.forEach(q => s += dusey(q.koseUc, q.duvarUc, -d * .8, -10, sayi(A.cam), f));
    s += yazi(b * .56, a * .60, 'Balkon içi', f * 1.25, '', 'text-anchor="middle"') + yazi(b * .56, a * .60 + f * 1.4, 'açık kanatlar duvar dibinde', f * .9, 'sol', 'text-anchor="middle"');
    return svg(-d * 3.1, -d * 3.1, b + 180 + d * 3.1, a + 180 + d * 3.1, 'Üstten plan', s, 620);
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

  function gorunus(R) {
    const { p, A, B } = R, H = p.h, ar = 210, f = (A.L + B.L) / 64, d = f * 2;
    const kol = (k, x0, sol) => {                             // sol: duvar solda (A kolu)
      const X = v => sol ? x0 + k.L - v : x0 + v, K = (u, w, y0, y1, c) => kare(Math.min(X(u), X(w)), H - y1, Math.abs(w - u), y1 - y0, c);
      const y0 = p.altKasa, y1 = y0 + R.yanBoy, b0 = y0 + p.kasaBosluk, b1 = b0 + R.kanatH, c0 = b0 + p.bazaH - p.camGir;
      let t = K(0, k.ray, 0, y0, 'dolu') + K(0, k.ray, y1, y1 + p.ustKasa, 'dolu') + K(k.ray - p.yan, k.ray, y0, y1, 'dolu');
      k.kanatlar.forEach((q, i) => {
        const m = X((q.koseUc + q.duvarUc) / 2);
        t += K(q.koseUc, q.duvarUc, b0 + p.bazaH, b1 - p.bazaH, 'camy') + K(q.koseUc, q.duvarUc, b0, b0 + p.bazaH, 'dolu') + K(q.koseUc, q.duvarUc, b1 - p.bazaH, b1, 'dolu');
        t += `<path class="parla" d="M${m - k.cam * .22} ${H * .52}l${k.cam * .3} ${-k.cam * .42}M${m - k.cam * .1} ${H * .53}l${k.cam * .22} ${-k.cam * .31}"/>`;
        t += `<circle class="poz" cx="${m}" cy="${H * .7}" r="${f}"/>` + yazi(m, H * .7 + f * .34, q.kod, f * .92, 'pozy', 'text-anchor="middle"') + yazi(m, H * .7 + f * 2.2, `${sayi(k.cam)} × ${sayi(R.camH)}`, f * .86, '', 'text-anchor="middle"');
        R.delikler.filter(d => d.kanat === q.kod).forEach(d => {
          const dx = Math.min(X(q.koseUc), X(q.duvarUc)) + d.x, dy = H - c0 - d.y;
          t += daire(d, dx, dy) + yazi(dx, dy + d.cap / 2 + f * 1.15, `${d.tur === 'menfez' ? 'Menfez' : 'Kombi'} Ø${sayi(d.cap)}`, f * .86, '', 'text-anchor="middle"');
        });
        t += yatay(Math.min(X(q.koseUc), X(q.duvarUc)), Math.max(X(q.koseUc), X(q.duvarUc)), H + d * .95, H + 8, sayi(k.cam), f);
        if (!i && k.oynar) t += K(q.koseUc + 40, q.koseUc + 130, b0 + 14, b0 + 30, 'kol');
      });
      t += yatay(x0, x0 + k.L, H + d * 1.95, H + 8, sayi(k.L), f);
      return t + yazi(x0 + k.L / 2, -d * .55, k.ad + ' kolu (' + (sol ? 'sol' : 'sağ') + ')', f * 1.1, '', 'text-anchor="middle"');
    };
    const xb = A.L + ar, son = xb + B.L;
    let s = kare(-110, -30, 110, H + 30, 'tarali" fill="url(#tara)') + kare(son, -30, 110, H + 30, 'tarali" fill="url(#tara)');
    s += kol(A, 0, true) + kol(B, xb, false);
    s += dusey(0, H, A.L + ar / 2 + f * .5, A.L + 8, sayi(H), f);
    s += dusey(H - p.altKasa - p.kasaBosluk - p.bazaH + p.camGir - R.camH, H - p.altKasa - p.kasaBosluk - p.bazaH + p.camGir, son + 110 + d * .75, son + 114, 'cam ' + sayi(R.camH), f);
    return svg(-130, -d * 1.6, son + 260 + d * .9, H + d * 4, 'İçten görünüş, iki kol açınım halinde', s, 900);
  }

  const kesit = (k, x, y, ters) => {                          // y: profilin alt kotu (SVG, aşağı pozitif)
    const T = ([u, v]) => [x + u, ters ? y - (ters - v) : y - v];
    return `<path class="met" fill-rule="evenodd" d="${yol(k.dis.map(T))}${k.bos.map(b => yol(b.map(T))).join('')}"/>`;
  };
  const ok = (x, y, x1, y1, t, f) => `<path class="kilavuz" d="M${x} ${y}L${x1 - 3} ${y1}H${x1}"/><circle class="nokta" cx="${x}" cy="${y}" r="1.3"/>` + yazi(x1 + 2.5, y1 + f * .34, t, f);

  function dusKesit(R) {
    const { p } = R, g = p.kasaG, o = g / 2, f = 7, bx = o - p.bazaG / 2, K = Hesap.kasaKesit, Bz = Hesap.bazaKesit(p.bazaG, p.bazaH, p.camGir);
    // Alt düğüm y=0 mermer üstü; üst düğüm kırılma çizgisinin üstünde
    const b0 = -(p.altKasa + p.kasaBosluk), c0 = b0 - p.bazaH + p.camGir, kir = b0 - p.bazaH - 34, kir2 = kir - 12;
    const u1 = kir2 - 34, uB = u1 - p.bazaH, uK = uB - p.kasaBosluk, uT = uK - p.ustKasa, tav = uT - p.tavanPayi;
    const cam = o - p.cam / 2, fit = (y, h) => kare(bx + 4, y, cam - bx - 4, h, 'fitil') + kare(cam + p.cam, y, cam - bx - 4, h, 'fitil');
    let s = kare(-26, 0, g + 52, 15, 'mer') + kare(-14, 15, g + 28, 13, 'tarali" fill="url(#tara)') + kare(-26, tav - 22, g + 52, 22, 'tarali" fill="url(#tara)');
    s += kesit(K(g, p.altKasa), 0, 0) + kesit(Bz, bx, b0) + kesit(K(g, p.ustKasa), 0, uK, p.ustKasa) + kesit(Bz, bx, u1, p.bazaH);
    s += kare(cam, kir, p.cam, c0 - kir, 'camd') + kare(cam, uB + p.bazaH - p.camGir, p.cam, kir2 - (uB + p.bazaH - p.camGir), 'camd');
    s += fit(b0 - p.bazaH, 9) + fit(u1 - 9, 9);
    const tek = (y, yy) => kare(o - 2.5, Math.min(y, yy), 5, Math.abs(y - yy), 'pim') + `<rect x="${o - 9.5}" y="${yy - 4}" width="19" height="8" rx="2" class="teker"/>`;
    s += tek(b0 + 1, b0 + p.kasaBosluk + 13) + tek(uB - 1, uK - 13);
    s += `<path class="kirik" d="M${o - 15} ${kir + 3}l10 -4l8 6l12 -5M${o - 15} ${kir2 + 3}l10 -4l8 6l12 -5"/>`;
    s += yatay(0, g, 40, 30, sayi(g), f) + dusey(b0 + p.kasaBosluk, 0, -34, -2, sayi(p.altKasa), f) + dusey(b0 - p.bazaH, b0, -34, bx - 2, sayi(p.bazaH), f) + dusey(uT, uK, -34, -2, sayi(p.ustKasa), f) + dusey(uB, u1, -34, bx - 2, sayi(p.bazaH), f);
    s += dusey(tav, 0, -54, -28, sayi(p.h), f) ;
    const x = 80;
    s += ok(g + 14, tav - 10, x, tav - 10, 'Tavan', f) + ok(g - 4, tav + 2, x, tav + 6, `Montaj payı ${sayi(p.tavanPayi)}`, f) + ok(g - 6, uT + 26, x, uT + 24, 'Üst kasa', f) + ok(o + 6, uK - 13, x, uT + 43, 'Kılavuz pim', f)
      + ok(bx + p.bazaG - 4, uB + 14, x, uB + 14, 'Üst kanat bazası', f) + ok(o + 7, u1 - 5, x, u1 - 2, 'Cam sıkma fitili', f)
      + ok(o + 2, kir + 12, x, kir + 8, '8 mm şeffaf temperli cam', f) + ok(o + 3, c0 - 3, x, b0 - p.bazaH + 12, `Cam girişi ${sayi(p.camGir)}`, f) + ok(bx + p.bazaG - 4, b0 - 8, x, b0 - 14, 'Alt kanat bazası', f)
      + ok(o + 7, b0 + p.kasaBosluk + 13, x, b0 + 14, 'Taşıyıcı teker', f) + ok(g - 8, -22, x, -20, 'Alt kasa (ray)', f) + ok(g + 14, 7, x, 7, 'Mermer', f);
    return svg(-68, tav - 26, 246, 74 - tav, 'Düşey kesit, alt ve üst düğüm', s, 340);
  }

  function kose(R) {
    const { p, A, B } = R, g = p.kasaG, o = g / 2, f = 7, L = 168;
    let s = '';
    const kol = ay => {
      const N = (x, y) => ay ? [y, x] : [x, y], K = (x0, y0, x1, y1, c) => { const [q, w] = N(x0, y0), [e, r] = N(x1, y1); return kare(Math.min(q, e), Math.min(w, r), Math.abs(e - q), Math.abs(r - w), c); };
      const u = o + p.koseBosluk;
      return `<path class="kasa" d="${yol([N(0, 0), N(L, 0), N(L, g), N(g, g)])}"/><path class="ince" d="${yol([N(o - 12, o - 12), N(L, o - 12)], false)}${yol([N(o + 12, o + 12), N(L, o + 12)], false)}"/>` + K(u, o - p.bazaG / 2, L, o + p.bazaG / 2, 'baza') + K(u, o - p.cam / 2, L, o + p.cam / 2, 'camd');
    };
    s += kol(false) + kol(true) + `<path class="gonye" d="M0 0L${g} ${g}"/>`;
    const u = o + p.koseBosluk + 5, k = p.cam / 2 + 2;          // şeffaf köşe fitili
    s += `<path class="kfit" d="${yol([[o - k, o - k], [u, o - k], [u, o + k], [o + k, o + k], [o + k, u], [o - k, u]])}"/>`;
    s += yatay(o, o + p.koseBosluk, -10, -1, sayi(p.koseBosluk), f) + dusey(0, g, -10, -1, sayi(g), f);
    s += ok(g - 5, g - 5, 92, 74, '45° gönye kesim', f) + ok(o + k - 1, o + 12, 92, 92, 'Şeffaf 90° köşe fitili', f) + ok(o + 9, 104, 92, 110, 'Kanat bazası', f) + ok(o + 2, 120, 92, 128, '8 mm cam', f) + ok(g - 4, 140, 92, 146, 'Kasa', f);
    s += yazi(L + 3, o + 2.5, B.ad + B.n, f) + yazi(o, L + 9, A.ad + A.n, f, '', 'text-anchor="middle"') + yazi(-16, -22, 'Dış köşe', f);
    return svg(-26, -32, 226, 214, 'Köşe birleşimi, üstten detay', s, 340);
  }

  window.Cizim = { plan, gorunus, delikli, dusKesit, kose, sayi };
})();
