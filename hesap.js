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
    cam: 8
  };
  const STOK = 6000, TESTERE = 5, CAM_KG = 2.5; // 6 m boy, testere payı, kg/m² (1 mm cam)

  function kol(ad, L, n, p) {
    const ray = L - p.duvarPayi;
    const net = ray - p.kasaG / 2 - p.yan - p.koseBosluk - (n - 1) * p.kanatAra;
    const cam = Math.floor(net / n);
    const kanatlar = [];
    for (let i = 0; i < n; i++) {
      // Köşenin dış ucundan ölçülen konumlar; 1 numara duvar dibindeki kanat
      const duvarUc = L - p.duvarPayi - p.yan - i * (cam + p.kanatAra);
      kanatlar.push({ kod: ad + (i + 1), duvarUc, koseUc: duvarUc - cam });
    }
    return { ad, L, n, ray, rayIc: ray - p.kasaG, net, cam, kanatlar };
  }

  function hesapla(giris) {
    const p = Object.assign({}, VARSAYILAN, giris);
    const A = kol('A', p.a, p.na, p), B = kol('B', p.b, p.nb, p);
    const yanBoy = p.h - p.tavanPayi - p.altKasa - p.ustKasa;
    const kanatH = yanBoy - 2 * p.kasaBosluk;
    const camH = Math.floor(kanatH - 2 * p.bazaH + 2 * p.camGir);

    const camlar = [A, B].flatMap(k => k.kanatlar.map(q => {
      const m2 = k.cam * camH / 1e6;
      return { kod: q.kod, g: k.cam, y: camH, m2, kg: m2 * p.cam * CAM_KG };
    }));
    const adet = camlar.length;
    const camM2 = camlar.reduce((t, c) => t + c.m2, 0);
    const kg = camlar.reduce((t, c) => t + c.kg, 0);

    const grup = (...ciftler) => {          // aynı boyları tek satırda topla
      const m = new Map();
      ciftler.forEach(([boy, ad]) => m.set(boy, (m.get(boy) || 0) + ad));
      return [...m].map(([boy, ad]) => ({ boy, adet: ad }));
    };
    const P = (ad, kesim, parcalar) => ({ ad, kesim, parcalar, stok: stokBoy(parcalar) });
    const baza = grup([A.cam, A.n], [B.cam, B.n]);
    const profiller = [
      P('Alt kasa (ray)', 'Köşe ucu 45°, duvar ucu 90°', grup([A.ray, 1], [B.ray, 1])),
      P('Üst kasa (ray)', 'Köşe ucu 45°, duvar ucu 90°', grup([A.ray, 1], [B.ray, 1])),
      P('Yan duvar profili', 'İki uç 90°', [{ boy: yanBoy, adet: 2 }]),
      P('Alt kanat bazası', 'İki uç 90°', baza),
      P('Üst kanat bazası', 'İki uç 90°', baza)
    ];

    const vida = k => Math.ceil(k.ray / 400) + 1;
    const mt = mm => Math.ceil(mm / 100) / 10;
    const aksesuar = [
      ['90° köşe birleşim takozu', 2, 'adet', 'Alt ve üst kasa köşesi'],
      ['Şeffaf 90° köşe fitili', 1, 'adet', camH + ' mm boy, iki kolun birleştiği düşey hat'],
      ['Şeffaf kanat arası fitil', A.n + B.n - 2, 'adet', camH + ' mm boy, komşu camların arası'],
      ['Yan profil kapama fitili', 2, 'adet', camH + ' mm boy, duvar dibi'],
      ['Baza cam sıkma fitili', mt(4 * (A.n * A.cam + B.n * B.cam)), 'm', 'Alt ve üst baza, camın iki yüzü'],
      ['Kasa kıl fitili', mt(4 * (A.ray + B.ray)), 'm', 'Alt ve üst kasa, iki sıra'],
      ['Alt taşıyıcı teker', 2 * adet, 'adet', 'Kanat başına 2'],
      ['Üst kılavuz pim', 2 * adet, 'adet', 'Kanat başına 2'],
      ['Baza uç kapağı', 4 * adet, 'adet', 'Kanat başına 4, antrasit'],
      ['Kilitli açma kolu', 2, 'adet', 'Kol başına 1; A1 ve B1 kanatlarında'],
      ['Kasa vidası ve dübeli', 2 * (vida(A) + vida(B)) + 8, 'adet', 'En çok 400 mm arayla; yan profillerde 4’er adet'],
      ['Dış cephe silikonu', mt(4 * (p.a + p.b) + 4 * p.h), 'm', 'Kasa çevresi, iç ve dış hat']
    ].map(([ad, miktar, birim, not]) => ({ ad, miktar, birim, not }));

    const uyari = [];
    [A, B].forEach(k => {
      if (k.cam < 350) uyari.push(`${k.ad} kolunda cam ${k.cam} mm genişliğe iniyor; kanat sayısını azaltın.`);
      if (k.cam > 750) uyari.push(`${k.ad} kolunda cam ${k.cam} mm; katlanır kanat için geniş, kanat sayısını artırın.`);
    });
    if (camH > 2000) uyari.push(`Cam yüksekliği ${camH} mm. 8 mm cam için bazı üreticiler 2 m sınırı veriyor; üreticiye danışın.`);

    return { p, A, B, yanBoy, kanatH, camH, camlar, adet, camM2, kg, profiller, aksesuar, uyari,
      sistemM2: (p.a + p.b) * p.h / 1e6, toplanma: 30 * Math.max(A.n, B.n) + p.yan + p.duvarPayi };
  }

  function stokBoy(parcalar) {              // en uzundan başlayarak 6 m boylara yerleştir
    const boylar = [];
    parcalar.flatMap(q => Array(q.adet).fill(q.boy)).sort((x, y) => y - x).forEach(b => {
      const i = boylar.findIndex(k => k >= b + TESTERE);
      if (i < 0) boylar.push(STOK - b - TESTERE); else boylar[i] -= b + TESTERE;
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

  const api = { VARSAYILAN, hesapla, kasaKesit, bazaKesit, STOK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Hesap = api;
})(typeof self !== 'undefined' ? self : this);
