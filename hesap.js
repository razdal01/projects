/* Ölçü hesabı, mm. Balkon soldan sağa sıralı kollardan oluşur (içeriden bakışta); düz = 1 kol, L = 2, U = 3.
   Kol içindeki x, kolun dış yüzünde sol uçtan başlar; z dış yüzden içeri doğrudur. */
(function (kok) {
  const CAM_KG = 2.5, HARF = 'ABCDEFGHJKLMNPRSTUVYZWXQ', cot = d => 1 / Math.tan(d * Math.PI / 180), yuv = v => Math.round(v * 10) / 10;
  const DELIK = { menfez: { ad: 'Menfez', cap: 150 }, kombi: { ad: 'Kombi bacası', cap: 110 } };
  const YON = { sol: 'Sola toplanır', sag: 'Sağa toplanır', iki: 'İki yana toplanır', sabit: 'Açılmaz, sabit' };
  const kol = (L, n, yon) => ({ L, n, yon, kapSol: 'kucuk', kapSag: 'buyuk', solN: Math.ceil(n / 2), en: [], sabit: [] });
  const SEKIL = {
    duz: { ad: 'Düz', kollar: () => [kol(3000, 5, 'sag')], acilar: [] },
    L: { ad: 'L', kollar: () => [kol(1500, 3, 'sol'), kol(1500, 3, 'sag')], acilar: [90] },
    U: { ad: 'U', kollar: () => [kol(1200, 2, 'sol'), kol(3000, 5, 'sag'), kol(1200, 2, 'sag')], acilar: [90, 90] },
    cumba: { ad: 'Cumba', kollar: () => [kol(1000, 2, 'sol'), kol(2000, 4, 'sag'), kol(1000, 2, 'sag')], acilar: [135, 135] }
  };

  /* Köşede cam ucunun kolun dış ucundan uzaklığı. Pay, seçilen kapağa göre (küçük ya da büyük) 90° için verilir; açı büyüdükçe kısalır. */
  const koseUcu = (p, aci, kap) => { const c = cot(aci / 2); return p.kasaG / 2 * c + ((kap === 'buyuk' ? p.buyukPay : p.kucukPay) - 2) * c + 2; };

  function kolHesap(k, i, S, kombi, uyari) {
    const p = S.p, ad = HARF[i], sayi = S.kollar.length, n = k.n;
    const sol = i ? { tip: 'kose', aci: S.acilar[i - 1] } : { tip: 'duvar' }, sag = i < sayi - 1 ? { tip: 'kose', aci: S.acilar[i] } : { tip: 'duvar' };
    sol.kap = k.kapSol || 'kucuk'; sag.kap = k.kapSag || 'buyuk';
    for (const u of [sol, sag]) { u.c = u.tip === 'kose' ? cot(u.aci / 2) : 0; u.pay = u.tip === 'kose' ? koseUcu(p, u.aci, u.kap) : p.duvarPayi + p.yan; u.yigPay = u.tip === 'kose' ? p.kasaG + 4 : p.duvarPayi + p.yanG; }
    // Hangi kanat hangi yana toplanır; sabit kanadın arkasında kalan da açılamaz
    const kn = Array.from({ length: n }, (_, j) => ({ no: j, kod: ad + (j + 1), yigin: null, sira: 0, sabit: k.sabit.includes(j) || kombi.has(ad + (j + 1)), kombi: kombi.has(ad + (j + 1)) }));
    const solN = k.yon === 'sol' ? n : k.yon === 'iki' ? Math.min(n, Math.max(0, k.solN)) : 0, tikali = [];
    const gez = (dizi, yan) => { let dur = false, s = 0; dizi.forEach(q => { if (q.sabit) dur = true; else if (dur) tikali.push(q.kod); if (!dur) { q.yigin = yan; q.sira = s++; } }); };
    if (k.yon !== 'sabit') { gez(kn.slice(0, solN), 'sol'); gez(kn.slice(solN).reverse(), 'sag'); }
    if (tikali.length) uyari.push(`${tikali.join(', ')} açılamaz; önünde sabit kanat var. Sabit kanadı toplanma yerinin karşı ucuna alın.`);
    const aralar = kn.slice(1).map((q, j) => p.kanatAra + ((kn[j].yigin === 'sol' && !kn[j].sira) || (q.yigin === 'sag' && !q.sira) ? p.ilkEk : 0));
    const net = k.L - sol.pay - sag.pay - aralar.reduce((t, v) => t + v, 0);
    const verilen = kn.map((q, j) => k.en[j] > 0 ? k.en[j] : 0), bos = verilen.filter(v => !v).length, kalan = net - verilen.reduce((t, v) => t + v, 0);
    const cam = bos ? Math.floor(kalan / bos + p.camEnEk) : 0;
    kn.forEach((q, j) => q.cam = verilen[j] || cam);
    const artik = net - kn.reduce((t, q) => t + q.cam, 0);
    if (!bos && Math.abs(artik) > 3) uyari.push(`${ad} kolunda elle girilen cam enleri toplamı ${artik > 0 ? yuv(artik) + ' mm kısa' : yuv(-artik) + ' mm fazla'}.`);
    if (kn.some(q => q.cam < 100)) return null;
    let x = sol.pay + (k.yon === 'sol' ? 0 : k.yon === 'sag' ? artik : artik / 2);
    kn.forEach((q, j) => { q.x0 = x; q.x1 = x + q.cam; x = q.x1 + (aralar[j] || 0); });
    // Çıtanın cam kenarından dışarı uzanışı; köşede null, orada köşe parçası var
    const kenar = u => u.tip === 'duvar' ? p.yan - p.yanG - 1 : null, ilkMi = (q, y) => q.yigin === y && !q.sira ? p.ilkEk : 0;
    kn.forEach((q, j) => { q.eSol = j ? p.kanatAra / 2 - .4 + ilkMi(q, 'sag') : kenar(sol); q.eSag = j < n - 1 ? p.kanatAra / 2 - .4 + ilkMi(q, 'sol') : kenar(sag); });
    const r0 = sol.tip === 'duvar' ? p.duvarPayi : 0, r1 = k.L - (sag.tip === 'duvar' ? p.duvarPayi : 0);
    return { ad, i, L: k.L, n, yon: k.yon, sol, sag, r0, r1, ray: r1 - r0, net, cam, artik, aralar, araTop: aralar.reduce((t, v) => t + v, 0), kanatlar: kn, oynar: kn.filter(q => q.yigin).length };
  }

  function delikKontrol(dl, kollar, camH, p, uyari) {
    const gecerli = [];
    dl.forEach(d => {
      const q = kollar.flatMap(k => k.kanatlar).find(q => q.kod === d.kanat), ad = `${DELIK[d.tur].ad} deliği (${d.kanat})`;
      if (!q) { uyari.push(`${ad}: bu kanat artık yok, başka kanat seçin.`); return; }
      const r = d.cap / 2, kenar = 2 * (p.cam - p.bosluk), dus = Math.max(kenar, p.camGir + 10), yanD = p.cita ? Math.max(kenar, p.citaGir + 10) : kenar;
      if (d.x - r < 1 || d.x + r > q.cam - 1 || d.y - r < p.camGir || d.y + r > camH - p.camGir) { uyari.push(`${ad}: delik camın görünen alanına sığmıyor, listeye alınmadı. Yerini ya da çapını değiştirin.`); return; }
      if (gecerli.some(g => g.kanat === d.kanat && Math.hypot(g.x - d.x, g.y - d.y) < r + g.cap / 2 + kenar)) { uyari.push(`${ad}: aynı camdaki diğer deliğe çok yakın, listeye alınmadı. Arada en az ${kenar} mm cam kalmalı.`); return; }
      if (Math.min(d.x - r, q.cam - d.x - r) < yanD || Math.min(d.y - r, camH - d.y - r) < dus) uyari.push(`${ad}: kenara çok yakın. Yanlarda en az ${yuv(yanD)} mm, altta ve üstte en az ${yuv(dus)} mm cam bırakın.`);
      if (d.cap > q.cam / 3) uyari.push(`${ad}: çap cam eninin üçte birinden büyük; camcıya danışın.`);
      gecerli.push({ ...d, ad: DELIK[d.tur].ad });
    });
    if (gecerli.length && p.bosluk) uyari.push('Isıcamda delik, cam birleştirilirken özel çıtayla yapılır. Camcının bunu yapıp yapmadığını sorun.');
    return gecerli;
  }

  function hesapla(S) {
    const p = S.p, takim = S.takim || 1, uyari = [], kombi = new Set(S.delikler.filter(d => d.tur === 'kombi').map(d => d.kanat));
    const kollar = S.kollar.map((k, i) => kolHesap(k, i, S, kombi, uyari));
    const yanBoy = S.h - p.tavanPayi - p.altKasa - p.ustKasa, kanatH = yanBoy - 2 * p.kasaBosluk, camH = Math.floor(kanatH - 2 * p.bazaH + 2 * p.camGir + p.camBoyEk);
    const kotu = kollar.findIndex(k => !k); if (kotu >= 0) return { hata: `${HARF[kotu]} kolunda camlar 10 cm’den dar kalıyor. Kanat sayısını azaltın ya da ölçüyü büyütün.` };
    if (camH < 200) return { hata: 'Yükseklik bu profil için çok az.' };
    const delikler = delikKontrol(S.delikler, kollar, camH, p, uyari), hep = kollar.flatMap(k => k.kanatlar), N = kollar.length;

    kollar.forEach((k, i) => {
      if (Math.min(...k.kanatlar.map(q => q.cam)) < 300) uyari.push(`${k.ad} kolunda cam ${Math.min(...k.kanatlar.map(q => q.cam))} mm’ye iniyor; kanat sayısını azaltın.`);
      const g = Math.max(...k.kanatlar.map(q => q.cam)); if (g > p.maxEn) uyari.push(`${k.ad} kolunda cam ${g} mm; en geniş kanat sınırı ${p.maxEn} mm. Kanat sayısını artırın.`);
      if (i && kollar[i - 1].kanatlar.some(q => q.yigin === 'sag') && k.kanatlar.some(q => q.yigin === 'sol')) uyari.push(`${kollar[i - 1].ad} ve ${k.ad} aynı köşede toplanıyor; kanatlar çakışır. Birinin yönünü değiştirin.`);
    });
    /* 90° köşede kapaklar farklıysa camlar binmeli durur: büyük kapak köşeyi kapatır (+1), küçük kapak ona dayanır (−1). Aynıysa açıortayda birleşir (0). */
    S.acilar.slice(0, N - 1).forEach((aci, i) => {
      const a = kollar[i].sag, b = kollar[i + 1].sol, k = a.kap === 'kucuk' ? a : b, olur = aci === 90 && a.kap !== b.kap && k.pay - p.kasaG / 2 > p.bazaG / 2 + .5;
      a.bin = olur ? (a.kap === 'buyuk' ? 1 : -1) : 0; b.bin = olur ? -a.bin : 0;
    });
    S.acilar.slice(0, N - 1).forEach((aci, i) => { // iki bazanın uçları köşede birbirine giriyor mu
      const r = aci * Math.PI / 180, o = p.kasaG / 2 * cot(aci / 2), w = p.bazaG / 2, u1 = kollar[i].sag.pay - o, u2 = kollar[i + 1].sol.pay - o, b = (x, y) => x * Math.cos(r) + w * Math.sin(r) > y + .5;
      if (b(u1, u2) && b(u2, u1)) uyari.push(`${kollar[i].ad}–${kollar[i + 1].ad} köşesinde iki baza birbirine değiyor; bir tarafa küçük kapak seçin.`);
    });
    const camlar = kollar.flatMap(k => k.kanatlar.map(q => {
      const m2 = q.cam * camH / 1e6, dl = delikler.filter(d => d.kanat === q.kod), bosluk = dl.reduce((t, d) => t + Math.PI * d.cap * d.cap / 4e6, 0);
      return { kod: q.kod, g: q.cam, y: camH, m2, kg: (m2 - bosluk) * (p.cam - p.bosluk) * CAM_KG, delikler: dl };
    }));
    const agir = Math.max(...camlar.map(c => c.kg));
    if (p.maxKg && agir > p.maxKg) uyari.push(`En ağır cam ${agir.toFixed(1).replace('.', ',')} kg; kanat ağırlık sınırı ${p.maxKg} kg.`);
    if (camH > p.maxBoy) uyari.push(`Cam yüksekliği ${camH} mm; sınır ${p.maxBoy} mm.`);
    if (S.h > p.maxH) uyari.push(`Sistem yüksekliği ${S.h} mm; bu seride sınır ${p.maxH} mm.`);

    /* Profil kesimleri */
    const topla = l => { const m = new Map(); l.forEach(([boy, kesim, adet = 1]) => { if (!adet) return; boy = yuv(boy); adet *= takim; const a = boy + '|' + kesim, q = m.get(a); if (q) q.adet += adet; else m.set(a, { boy, kesim, adet }); }); return [...m.values()].sort((a, b) => b.boy - a.boy); };
    const P = (ad, kod, kgm, l, stok) => { const parcalar = topla(l); return { ad, kod, parcalar, stok: stokBoy(parcalar, p.testere, stok), kg: parcalar.reduce((t, q) => t + q.boy * q.adet, 0) / 1000 * kgm }; };
    const uc = u => u.tip === 'duvar' ? 'düz' : String(yuv((180 - u.aci) / 2)).replace('.', ',') + '° gönye';
    const kasa = kollar.map(k => [k.ray + p.kasaEk, uc(k.sol) === uc(k.sag) ? `İki uç ${uc(k.sol)}` : `Sol uç ${uc(k.sol)}, sağ uç ${uc(k.sag)}`]), baza = hep.map(q => [q.cam + p.bazaEk, 'İki uç düz']);
    const ks = S.kod, profiller = [...(p.altKasa === p.ustKasa ? [P('Alt ve üst kasa (ray)', ks.kKasa, p.kgKasa, [...kasa, ...kasa], p.stok)] : [P('Alt kasa (ray)', ks.kKasa, p.kgKasa, kasa, p.stok), P('Üst kasa (ray)', ks.kKasa, p.kgKasa, kasa, p.stok)]), P('Yan kasa', ks.kYan, p.kgYan, [[yanBoy + p.yanEk, 'İki uç düz', 2]], p.stokYan), P('Alt ve üst baza', ks.kBaza, p.kgBaza, [...baza, ...baza], p.stok)];
    const yigin = kollar.flatMap(k => ['sol', 'sag'].filter(y => k.kanatlar.some(q => q.yigin === y)).map(y => ({ k, y, ilk: k.kanatlar.find(q => q.yigin === y && !q.sira) })));
    const acilar = S.acilar.slice(0, N - 1), a90 = acilar.filter(a => a === 90).length, a135 = acilar.filter(a => a === 135).length, aDiger = acilar.length - a90 - a135;
    if (p.cita) {
      const boy = kanatH - 2 * p.bazaH + p.citaEk, ilk = yigin.filter(y => y.k.n > 1).length, c = (ad, kod, kg, adet) => { if (adet) profiller.push(P(ad, kod, kg, [[boy, 'İki uç düz', adet]], p.stok)); }, orj = ks.kCita === 'KPO-AÇP-05', kk = v => orj ? v : '';
      c('Ara çıta', ks.kCita, p.kgCita, 2 * hep.length - ilk - a90 - a135 - 2 * aDiger); c('İlk kanat çıtası', kk('KPO-İKP-04'), .71, ilk); c('90° köşe çıtası', kk('KPO-90ÇP-06'), .71, a90); c('135° köşe çıtası', kk('KPO-135ÇP-07'), .62, a135);
      c('Oval contalı çıta', kk('KPO-OCÇP-08'), .548, aDiger); c('Oval çıta', kk('KPO-OÇP-09'), .402, aDiger);
    }

    /* Aksesuar */
    const adet = hep.length, oynar = hep.filter(q => q.yigin).length, mt = mm => Math.ceil(mm / 100) / 10, camTop = hep.reduce((t, q) => t + q.cam, 0), rayTop = kollar.reduce((t, k) => t + k.ray, 0), Ltop = kollar.reduce((t, k) => t + k.L, 0);
    const vida = kollar.reduce((t, k) => t + Math.ceil(k.ray / p.vidaAra) + 1, 0), ilkler = yigin.map(y => y.ilk.kod).join(', '), A = [], e = (ad, m, b, n) => { if (m > 0) A.push({ ad, miktar: yuv(m * takim), birim: b, not: n }); };
    // Köşede her kolun ucu ayrı kapak alır: alt ve üst bazaya birer adet
    const koseKapak = (ad, uygun) => { for (const [kap, t] of [['kucuk', 'küçük'], ['buyuk', 'büyük']]) { const l = kollar.flatMap(k => [['sol', 'sol ucu'], ['sag', 'sağ ucu']].filter(([y]) => k[y].tip === 'kose' && k[y].kap === kap && uygun(k[y].aci)).map(([, t]) => `${k.ad} ${t}`)); e(`${ad}, ${t}`, 2 * l.length, 'adet', l.length > 8 ? `${l.length} kol ucunda, alt ve üst` : l.join(', ')); } };
    if (p.cita) {
      const sur = oynar - yigin.length;
      e('Kılavuz teker KPO-CMD-1', 2 * sur, 'adet', 'Kayan kanat başına alt ve üst 1'); e('Düz teker KPO-CMK-2', 2 * sur, 'adet', 'Kayan kanat başına alt ve üst 1');
      e('Menteşe takımı KPO-MT-3', yigin.length, 'takım', 'İlk açılan kanat: ' + ilkler); e('Menteşe yatağı KPO-MY-4', 2 * yigin.length, 'adet', 'İlk kanat altı ve üstü');
      e('Kilit takımı KPO-KKT-17', yigin.length, 'takım', ilkler); e('Çıkış yolu kilit takımı KPO-ÇKYT-18', yigin.length, 'takım', 'Toplanma yeri başına 1');
      e('Sabit kanat aparatı KPO-SKAP-12', adet - oynar, 'takım', hep.filter(q => !q.yigin).map(q => q.kod).join(', '));
      e('Düz baza kapağı KPO-DBK-9', 4 * adet - 4 * acilar.length, 'adet', 'Köşe dışındaki baza uçları'); koseKapak('90° baza kapağı KPO-90DBK-11', a => a === 90); koseKapak('135° baza kapağı KPO-135DBK-14', a => a === 135); koseKapak('Oval köşe kapağı KPO-OBK-13', a => a !== 90 && a !== 135);
      e('Dereceli gönye KPO-DGM-15', 2 * acilar.length, 'adet', 'Alt ve üst kasa köşesi'); e('Yan kasa aparatı KPO-YKA-6', 4, 'adet', 'Yan kasa alt ve üst uçları');
      e('Ara çıta contası KPO-AÇC-20', mt(2 * adet * camH), 'm', 'Kanat yanları'); e('Baza contası KPO-BC-21', mt(4 * camTop), 'm', 'Alt ve üst baza, iki sıra'); e('Cam contası KPO-CC-22', mt(4 * camTop + 4 * adet * camH), 'm', 'Camın dört kenarı, iki yüz');
    } else {
      e('Köşe birleşim takozu', 2 * acilar.length, 'adet', 'Alt ve üst kasa köşesi'); e('Şeffaf köşe fitili', acilar.length, 'adet', `${camH} mm boy; ${[...new Set(acilar)].map(a => String(a).replace('.', ',') + '°').join(', ')}`);
      e('Şeffaf kanat arası fitil', adet - N, 'adet', `${camH} mm boy, komşu camların arası`); e('Yan kasa kapama fitili', 2, 'adet', `${camH} mm boy, duvar dibi`);
      e('Baza cam sıkma fitili', mt(4 * camTop), 'm', 'Alt ve üst baza, camın iki yüzü'); e('Kasa kıl fitili', mt(4 * rayTop), 'm', 'Alt ve üst kasa, iki sıra');
      e('Alt teker ayağı', p.teker * adet, 'adet', `Kanat başına ${p.teker}, çift rulmanlı`); e('Üst teker ayağı', p.teker * adet, 'adet', `Kanat başına ${p.teker}, çift rulmanlı`);
      e('Düz baza kapağı', 4 * adet - 4 * acilar.length, 'adet', 'Köşe dışındaki baza uçları'); koseKapak('Köşe baza kapağı', () => true); e('Kilitli açma kolu', yigin.length, 'adet', ilkler);
    }
    e('Kasa vidası ve dübeli', 2 * vida + 8, 'adet', `En çok ${p.vidaAra} mm arayla; yan kasalarda 4’er adet`); e('Dış cephe silikonu', mt(4 * Ltop + 4 * S.h), 'm', 'Kasa çevresi, iç ve dış hat');
    delikler.forEach(d => d.tur === 'menfez' ? e('Cam menfezi', 1, 'adet', `${d.kanat}, Ø ${d.cap} mm deliğe uygun`) : e('Baca geçiş contası', 1, 'adet', `${d.kanat}, Ø ${d.cap} mm deliğe uygun, ısıya dayanıklı`));

    const yiginEn = Math.max(0, ...yigin.map(({ k, y }) => k[y].yigPay + 2 + k.kanatlar.filter(q => q.yigin === y).length * (p.bazaG + 2)));
    const donus = acilar.reduce((t, a) => t + 180 - a, 0); if (donus > 181) uyari.push('Kolların toplam dönüşü 180°’yi geçiyor; bina ve zemin çizilmez.');
    return { S, p, takim, h: S.h, kollar, yanBoy, kanatH, camH, camlar, adet, oynar, delikler, profiller, aksesuar: A, uyari, donus, acilar, camM2: takim * camlar.reduce((t, c) => t + c.m2, 0), kg: takim * camlar.reduce((t, c) => t + c.kg, 0), agir, profilKg: profiller.reduce((t, q) => t + q.kg, 0),
      sistemM2: takim * Ltop * S.h / 1e6, toplanma: yiginEn, uzanma: oynar ? Math.max(...hep.filter(q => q.yigin).map(q => q.cam)) + p.kasaG / 2 : 0 };
  }

  /* Cephe (kol) sayısını değiştir: uçtaki kollar kalır, aradakiler çoğalır; toplam dönüş köşelere eşit bölünür */
  function cephe(kollar, acilar, N) {
    const k = kollar.map(q => ({ ...q, en: [...q.en], sabit: [...q.sabit] })), kop = q => ({ ...q, en: [...q.en], sabit: [...q.sabit] });
    while (k.length > N) k.splice(k.length > 2 ? Math.floor(k.length / 2) : k.length - 1, 1);
    while (k.length < N) { if (k.length < 2) k.push(kol(1000, 2, 'sag')); else k.splice(Math.floor(k.length / 2), 0, k.length === 2 ? kol(1000, 2, 'sag') : kop(k[Math.floor(k.length / 2)])); }
    const donus = Math.min(180, acilar.reduce((t, a) => t + 180 - a, 0) || 90);
    return { kollar: k, acilar: Array(Math.max(0, N - 1)).fill(N > 1 ? Math.max(60, yuv(180 - donus / (N - 1))) : 0) };
  }

  /* Toplam camı kollara dağıt: sıradaki cam hep camı en geniş kalan kola gider, eşitlikte ortadakine */
  function camDagit(kollar, T, enCok) {
    const n = kollar.map(() => 1), orta = (kollar.length - 1) / 2;
    for (let t = kollar.length; t < T; t++) { let s = -1; kollar.forEach((k, i) => { if (n[i] >= enCok) return; const f = s < 0 ? 1 : k.L / n[i] - kollar[s].L / n[s]; if (f > 1e-6 || (f > -1e-6 && Math.abs(i - orta) < Math.abs(s - orta))) s = i; }); if (s < 0) break; n[s]++; }
    return n;
  }

  /* En uzundan başlayarak stok boylara yerleştir; stoktan uzun parça eklenir. Aynı boylar topluca yerleşir, adet büyüse de hızlı kalır. */
  function stokBoy(parcalar, testere, stok) {
    let boylar = [], ek = 0; const ihtiyac = new Map();
    parcalar.forEach(q => { const k = Math.max(0, Math.ceil(q.boy / stok) - 1), b = yuv(q.boy - k * stok); ek += k * q.adet; ihtiyac.set(b, (ihtiyac.get(b) || 0) + q.adet); });
    [...ihtiyac].sort((a, b) => b[0] - a[0]).forEach(([b, m]) => {
      const yeni = [], koy = (kalan, adet) => {
        const c = Math.floor((kalan + testere) / (b + testere) + 1e-9); if (!c || !m) { yeni.push([kalan, adet]); return; }
        const dolu = Math.min(adet, Math.floor(m / c)); if (dolu) { yeni.push([kalan - c * (b + testere), dolu]); m -= dolu * c; }
        if (adet > dolu) { const s = m; m = 0; if (s) yeni.push([kalan - s * (b + testere), 1]); if (adet - dolu - !!s) yeni.push([kalan, adet - dolu - !!s]); }
      };
      boylar.forEach(([k, a]) => koy(k, a)); if (m) { const c = Math.floor((stok + testere) / (b + testere) + 1e-9); koy(stok, Math.ceil(m / c)); }
      boylar = yeni;
    });
    return boylar.reduce((t, q) => t + q[1], 0) + ek;
  }

  /* Birinci kolun yönü: ortadaki kol ya da orta köşe tam karşıya baksın */
  function planYon(acilar) {
    const N = acilar.length + 1, m = Math.floor(N / 2); let f = 0; for (let i = 0; i < m; i++) f -= (180 - acilar[i]) * (N > 2 && N % 2 === 0 && i === m - 1 ? .5 : 1);
    return f * Math.PI / 180;
  }

  /* Plan geometrisi: x sağa, z içeri. ilk: birinci kolun yön açısı (radyan) */
  function geometri(R, ilk) {
    const d = [], pt = [[0, 0]]; let f = ilk;
    R.kollar.forEach((k, i) => { if (i) f += (180 - R.acilar[i - 1]) * Math.PI / 180; const v = [Math.cos(f), Math.sin(f)], s = pt[i]; d.push({ f, v, n: [-v[1], v[0]] }); pt.push([s[0] + v[0] * k.L, s[1] + v[1] * k.L]); });
    const ekle = (a, v, t) => [a[0] + v[0] * t, a[1] + v[1] * t], N = d.length, P0 = pt[0], Pn = pt[N], D0 = d[0], Dn = d[N - 1];
    const kaydir = m => pt.map((q, i) => { if (!i) return ekle(q, D0.n, m); if (i === N) return ekle(q, Dn.n, m); const c = cot(R.acilar[i - 1] / 2); return ekle(ekle(q, d[i].n, m), d[i].v, m * c); }); // m>0 içeri
    const arka = N === 1 ? [ekle(Pn, Dn.n, 1400), ekle(P0, D0.n, 1400)] : N === 2 ? [ekle(P0, Dn.v, R.kollar[1].L)] : [];
    function kutle(W, der, tas) {                             // balkonu çevreleyen bina parçası; tas: cephenin dışa taşması
      const a = ekle(P0, D0.n, -tas), b = ekle(Pn, Dn.n, -tas);
      if (N === 1) return [a, arka[1], arka[0], b, ekle(b, Dn.v, W), ekle(ekle(arka[0], Dn.v, W), Dn.n, der), ekle(ekle(arka[1], D0.v, -W), D0.n, der), ekle(a, D0.v, -W)];
      if (N === 2) { const o = ekle(ekle(arka[0], Dn.v, W), D0.v, -W); return [a, arka[0], b, ekle(b, Dn.v, W), o, ekle(a, D0.v, -W)]; }
      const u = Math.hypot(Pn[0] - P0[0], Pn[1] - P0[1]) || 1, t = [(Pn[0] - P0[0]) / u, (Pn[1] - P0[1]) / u], m = [-t[1], t[0]], q = ekle(P0, t, -W), r = ekle(Pn, t, W); return [q, r, ekle(r, m, der + 600), ekle(q, m, der + 600)];
    }
    return { d, pt, arka, kaydir, kutle, ic: [...pt, ...arka] };
  }

  /* Temsili kesitler: dış kontur ve boşluklar. x dıştan içe, y yukarı. tip 0 çok odalı, tip 1 Orion biçimi */
  const dik = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  function kasaKesit(g, h, tip) {
    const o = g / 2, t = h - 22;
    if (tip) return { dis: [[0, 0], [g, 0], [g, h], [o + 9, h], [o + 9, h - 3], [g - 2.5, h - 3], [g - 2.5, 7.5], [2.5, 7.5], [2.5, h - 3], [o - 9, h - 3], [o - 9, h], [0, h]], bos: [dik(2.5, 2, g - 2.5, 5.5)] };
    return { dis: [[0, 0], [g, 0], [g, h], [o + 7, h], [o + 7, h - 4], [o + 12, h - 4], [o + 12, t], [o - 12, t], [o - 12, h - 4], [o - 7, h - 4], [o - 7, h], [0, h]], bos: [dik(3, 3, o - 1.5, t - 3), dik(o + 1.5, 3, g - 3, t - 3), dik(3, t, o - 15, h - 3), dik(o + 15, t, g - 3, h - 3)] };
  }
  function bazaKesit(g, h, gir, tip) {
    const t = h - gir - (tip ? 1 : 2), o = g / 2;
    if (tip) return { dis: [[0, 0], [o - 7, 0], [o - 7, 11], [o + 7, 11], [o + 7, 0], [g, 0], [g, h], [g - 3.5, h], [g - 3.5, t], [3.5, t], [3.5, h], [0, h]], bos: [dik(1.5, 1.5, o - 8.5, t - 1.5), dik(o + 8.5, 1.5, g - 1.5, t - 1.5)] };
    return { dis: [[0, 0], [g, 0], [g, h], [g - 4, h], [g - 4, t], [4, t], [4, h], [0, h]], bos: [dik(2.5, 2.5, g - 2.5, t - 2.5)] };
  }
  const api = { DELIK, YON, SEKIL, HARF, kol, cephe, camDagit, hesapla, geometri, planYon, koseUcu, stokBoy, kasaKesit, bazaKesit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Hesap = api;
})(typeof self !== 'undefined' ? self : this);
