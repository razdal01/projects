/* Ölçü hesabı. Tüm değerler mm. Tarayıcıda window.Hesap, Node'da module.exports. */
(function (kok) {
  const VARSAYILAN = {
    a: 1500, b: 1500, h: 1850,          // müşteri ölçüleri: dıştan dışa kol boyları, net yükseklik
    na: 3, nb: 3,                       // kol başına kanat
    parapet: 900,                       // yalnız görsel için, hesaba girmez
    duvarPayi: 5, tavanPayi: 5,         // montaj boşlukları
    kasaG: 52, altKasa: 61, ustKasa: 61,
    yan: 22,                            // duvar dibi yan profil kalınlığı
    bazaG: 28, bazaH: 46, camGir: 20,   // kanat bazası ve camın bazaya girme payı
    kasaBosluk: 5,                      // baza ile kasa arası, altta ve üstte ayrı ayrı
    kanatAra: 3, koseBosluk: 16,        // kanat arası fitil, cam ucundan köşe eksenine
    cam: 8,
    camEnEk: 0, camBoyEk: 0, bazaEk: 0, kasaEk: 0, yanEk: 0, // katalog kuralına uydurmak için artı/eksi düzeltme
    stok: 6500, stokYan: 6000, testere: 5, vidaAra: 400, teker: 2,
    maxEn: 700, maxBoy: 2800, maxKg: 45 // Balcosan Gold kataloğu: kanat sınırları; stok boylar da oradan
  };
  const CAM_KG = 2.5; // kg/m², 1 mm cam

  function kol(ad, L, n, p) {
    const ray = L - p.duvarPayi;
    const net = ray - p.kasaG / 2 - p.yan - p.koseBosluk - (n - 1) * p.kanatAra;
    const cam = Math.floor(net / n + p.camEnEk);
    const kanatlar = [];
    for (let i = 0; i < n; i++) {
      // Köşenin dış ucundan ölçülen konumlar; 1 numara duvar dibindeki kanat
      const duvarUc = L - p.duvarPayi - p.yan - i * (cam + p.kanatAra);
      kanatlar.push({ kod: ad + (i + 1), duvarUc, koseUc: duvarUc - cam });
    }
    return { ad, L, n, ray, rayIc: ray - p.kasaG, net, cam, kanatlar };
  }

  const DELIK = { menfez: { ad: 'Menfez', cap: 150 }, kombi: { ad: 'Kombi bacası', cap: 110 } };

  /* Delik: {tur, kanat, cap, x, y}. x: camın sol kenarından (içeriden bakışta), y: cam alt kenarından delik merkezine */
  function delikKontrol(dl, kollar, camH, p, uyari) {
    const gecerli = [];
    dl.forEach((d, i) => {
      const k = kollar.find(q => q.ad === d.kanat[0]), no = +d.kanat.slice(1), ad = `${DELIK[d.tur].ad} deliği (${d.kanat})`;
      if (!k || no > k.n) { uyari.push(`${ad}: bu kanat artık yok, başka kanat seçin.`); return; }
      const r = d.cap / 2, kenar = 2 * p.cam, dus = Math.max(kenar, p.camGir + 10);
      if (d.x - r < 1 || d.x + r > k.cam - 1 || d.y - r < p.camGir || d.y + r > camH - p.camGir) { uyari.push(`${ad}: delik camın görünen alanına sığmıyor, listeye alınmadı. Yerini ya da çapını değiştirin.`); return; }
      const cakisan = gecerli.find(q => q.kanat === d.kanat && Math.hypot(q.x - d.x, q.y - d.y) < r + q.cap / 2 + kenar);
      if (cakisan) { uyari.push(`${ad}: aynı camdaki diğer deliğe çok yakın, listeye alınmadı. Arada en az ${kenar} mm cam kalmalı.`); return; }
      if (Math.min(d.x - r, k.cam - d.x - r) < kenar || Math.min(d.y - r, camH - d.y - r) < dus) uyari.push(`${ad}: kenara çok yakın. Yanlarda en az ${kenar} mm, altta ve üstte en az ${dus} mm cam bırakın.`);
      if (d.cap > k.cam / 3) uyari.push(`${ad}: çap cam eninin üçte birinden büyük; temperciye danışın.`);
      gecerli.push({ ...d, sira: i, ad: DELIK[d.tur].ad });
    });
    return gecerli;
  }

  function hesapla(giris, delikGiris = []) {
    const p = Object.assign({}, VARSAYILAN, giris);
    const A = kol('A', p.a, p.na, p), B = kol('B', p.b, p.nb, p);
    const yanBoy = p.h - p.tavanPayi - p.altKasa - p.ustKasa;
    const kanatH = yanBoy - 2 * p.kasaBosluk;
    const camH = Math.floor(kanatH - 2 * p.bazaH + 2 * p.camGir + p.camBoyEk);

    const uyari = [], delikler = delikKontrol(delikGiris, [A, B], camH, p, uyari);
    // Baca borusu geçen kanat sabittir; ondan köşeye doğru kalanlar da duvara kayamaz
    [A, B].forEach(k => {
      const nolar = delikler.filter(d => d.tur === 'kombi' && d.kanat[0] === k.ad).map(d => +d.kanat.slice(1));
      k.oynar = nolar.length ? Math.min(...nolar) - 1 : k.n;
      if (k.oynar < k.n - 1) uyari.push(`Kombi bacası ${k.ad}${k.oynar + 1} kanadında: bu kanat ve köşeye doğru kalanlar açılamaz. Yalnız bir kanadın sabit kalması için ${k.ad}${k.n} kanadını seçin.`);
    });
    const oynarKol = [A, B].filter(k => k.oynar), enCok = Math.max(A.oynar, B.oynar);
    const uzanma = oynarKol.length ? Math.max(...oynarKol.map(k => k.cam)) + p.kasaG / 2 : 0;

    const camlar = [A, B].flatMap(k => k.kanatlar.map(q => {
      const m2 = k.cam * camH / 1e6, dl = delikler.filter(d => d.kanat === q.kod);
      const bosluk = dl.reduce((t, d) => t + Math.PI * d.cap * d.cap / 4e6, 0);
      return { kod: q.kod, g: k.cam, y: camH, m2, kg: (m2 - bosluk) * p.cam * CAM_KG, delikler: dl };
    }));
    const adet = camlar.length;
    const camM2 = camlar.reduce((t, c) => t + c.m2, 0);
    const kg = camlar.reduce((t, c) => t + c.kg, 0);

    const grup = (...ciftler) => {          // aynı boyları tek satırda topla
      const m = new Map();
      ciftler.forEach(([boy, ad]) => m.set(boy, (m.get(boy) || 0) + ad));
      return [...m].map(([boy, ad]) => ({ boy, adet: ad }));
    };
    const P = (ad, kesim, parcalar) => ({ ad, kesim, parcalar, stok: stokBoy(parcalar, p.testere, ad.startsWith('Yan') ? p.stokYan : p.stok) });
    const baza = grup([A.cam + p.bazaEk, A.n], [B.cam + p.bazaEk, B.n]);
    const kasalar = grup([A.ray + p.kasaEk, 1], [B.ray + p.kasaEk, 1]);
    const profiller = [
      P('Alt kasa (ray)', 'Köşe ucu 45°, duvar ucu 90°', kasalar),
      P('Üst kasa (ray)', 'Köşe ucu 45°, duvar ucu 90°', kasalar),
      P('Yan duvar profili', 'İki uç 90°', [{ boy: yanBoy + p.yanEk, adet: 2 }]),
      P('Alt kanat bazası', 'İki uç 90°', baza),
      P('Üst kanat bazası', 'İki uç 90°', baza)
    ];

    const vida = k => Math.ceil(k.ray / p.vidaAra) + 1;
    const mt = mm => Math.ceil(mm / 100) / 10;
    const aksesuar = [
      ['90° köşe birleşim takozu', 2, 'adet', 'Alt ve üst kasa köşesi'],
      ['Şeffaf 90° köşe fitili', 1, 'adet', camH + ' mm boy, iki kolun birleştiği düşey hat'],
      ['Şeffaf kanat arası fitil', A.n + B.n - 2, 'adet', camH + ' mm boy, komşu camların arası'],
      ['Yan profil kapama fitili', 2, 'adet', camH + ' mm boy, duvar dibi'],
      ['Baza cam sıkma fitili', mt(4 * (A.n * A.cam + B.n * B.cam)), 'm', 'Alt ve üst baza, camın iki yüzü'],
      ['Kasa kıl fitili', mt(4 * (A.ray + B.ray)), 'm', 'Alt ve üst kasa, iki sıra'],
      ['Alt teker ayağı', p.teker * adet, 'adet', 'Kanat başına ' + p.teker + ', çift rulmanlı'],
      ['Üst teker ayağı', p.teker * adet, 'adet', 'Kanat başına ' + p.teker + ', çift rulmanlı'],
      ['Düz baza kapağı', 4 * adet - 4, 'adet', 'Köşe ucu dışındaki baza uçları'],
      ['45° baza kapağı', 4, 'adet', 'Köşede birleşen iki kanadın alt ve üst baza uçları'],
      ['Kilitli açma kolu', oynarKol.length, 'adet', oynarKol.map(k => k.ad + '1').join(' ve ') + ' kanadında'],
      ['Kasa vidası ve dübeli', 2 * (vida(A) + vida(B)) + 8, 'adet', 'En çok ' + p.vidaAra + ' mm arayla; yan profillerde 4’er adet'],
      ['Dış cephe silikonu', mt(4 * (p.a + p.b) + 4 * p.h), 'm', 'Kasa çevresi, iç ve dış hat']
      , ...delikler.map(d => d.tur === 'menfez' ? ['Cam menfezi', 1, 'adet', `${d.kanat}, Ø ${d.cap} mm deliğe uygun`] : ['Baca geçiş contası', 1, 'adet', `${d.kanat}, Ø ${d.cap} mm deliğe uygun, ısıya dayanıklı`])
    ].filter(q => q[1] > 0).map(([ad, miktar, birim, not]) => ({ ad, miktar, birim, not }));

    [A, B].forEach(k => {
      if (k.cam < 350) uyari.push(`${k.ad} kolunda cam ${k.cam} mm genişliğe iniyor; kanat sayısını azaltın.`);
      if (k.cam > p.maxEn) uyari.push(`${k.ad} kolunda cam ${k.cam} mm; en geniş kanat sınırı ${p.maxEn} mm. Kanat sayısını artırın.`);
    });
    const agir = Math.max(...camlar.map(c => c.kg));
    if (agir > p.maxKg) uyari.push(`En ağır cam ${agir.toFixed(1).replace('.', ',')} kg; kanat ağırlık sınırı ${p.maxKg} kg.`);
    if (camH > p.maxBoy) uyari.push(`Cam yüksekliği ${camH} mm; en yüksek kanat sınırı ${p.maxBoy} mm.`);

    return { p, A, B, yanBoy, kanatH, camH, camlar, adet, camM2, kg, profiller, aksesuar, uyari,
      sistemM2: (p.a + p.b) * p.h / 1e6, delikler, uzanma, toplanma: enCok ? 30 * enCok + p.yan + p.duvarPayi : 0 };
  }

  function stokBoy(parcalar, testere, stok) {           // en uzundan başlayarak stok boylara yerleştir
    const boylar = [];
    parcalar.flatMap(q => Array(q.adet).fill(q.boy)).sort((x, y) => y - x).forEach(b => {
      const i = boylar.findIndex(k => k >= b + testere);
      if (i < 0) boylar.push(stok - b - testere); else boylar[i] -= b + testere;
    });
    return boylar.length;
  }

  /* Temsili profil kesitleri: [dış kontur, boşluklar]. x dıştan içe, y yukarı. 3B model ve 2B detay aynı veriyi kullanır. */
  const dik = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  function kasaKesit(g, h) {
    const o = g / 2, t = h - 22;            // t: teker yuvasının tabanı
    return {
      dis: [[0, 0], [g, 0], [g, h], [o + 7, h], [o + 7, h - 4], [o + 12, h - 4], [o + 12, t], [o - 12, t],
        [o - 12, h - 4], [o - 7, h - 4], [o - 7, h], [0, h]],
      bos: [dik(3, 3, o - 1.5, t - 3), dik(o + 1.5, 3, g - 3, t - 3), dik(3, t, o - 15, h - 3), dik(o + 15, t, g - 3, h - 3)]
    };
  }
  function bazaKesit(g, h, gir) {
    const t = h - gir - 2;
    return {
      dis: [[0, 0], [g, 0], [g, h], [g - 4, h], [g - 4, t], [4, t], [4, h], [0, h]],
      bos: [dik(2.5, 2.5, g - 2.5, t - 2.5)]
    };
  }

  const api = { VARSAYILAN, DELIK, hesapla, kasaKesit, bazaKesit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Hesap = api;
})(typeof self !== 'undefined' ? self : this);
