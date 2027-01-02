{
  /* PROGRAM: 'gold' ya da 'orion'. Her program kendi kaydını tutar, birbirini görmez. */
  const PROGRAM = window.PROGRAM === 'orion' ? 'orion' : 'gold', TEMEL = SERI[PROGRAM], ANAHTAR = PROGRAM === 'gold' ? 'cam-balkon-v1' : 'cam-balkon-orion-v1';
  const $ = i => document.getElementById(i), n = Cizim.sayi, { kac } = Cikti, D = Hesap.DELIK;
  const nk = (v, k) => v.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k }), kopyala = o => JSON.parse(JSON.stringify(o));
  // [anahtar, etiket, en az, en çok, bölen]: boylar cm, paylar mm girilir
  const ANA = [['h', 'Yükseklik (cm)', 50, 350, 10], ['parapet', 'Parapet, görsel için (cm)', 0, 130, 10]];
  const CAMA = [['cam', 'Cam toplam kalınlığı (mm)', 4, 40, 1], ['bosluk', 'Isıcam ara boşluğu (tek camda 0)', 0, 24, 1]];
  const PAY = [['duvarPayi', 'Duvar montaj payı', 0, 40, 1], ['tavanPayi', 'Tavan montaj payı', 0, 40, 1], ['kasaG', 'Kasa genişliği', 40, 100, 1], ['altKasa', 'Alt kasa yüksekliği', 35, 120, 1], ['ustKasa', 'Üst kasa yüksekliği', 35, 160, 1], ['yan', 'Duvar tarafı, kasadan cama', 5, 80, 1], ['yanG', 'Yan kasa kalınlığı', 5, 60, 1], ['bazaG', 'Baza genişliği', 20, 50, 1], ['bazaH', 'Baza yüksekliği', 30, 80, 1], ['camGir', 'Camın bazaya girişi', 8, 25, 1], ['kasaBosluk', 'Baza ile kasa arası', 0, 20, 1], ['kanatAra', 'İki cam arası', 0, 30, 1], ['ilkEk', 'İlk açılan kanatta ek ara', 0, 60, 1], ['citaG', 'Ara çıta genişliği', 8, 40, 1], ['citaGir', 'Çıtanın cama binmesi', 5, 20, 1],
    ['camEnEk', 'Cam eni düzeltmesi (+/−)', -100, 100, 1], ['camBoyEk', 'Cam boyu düzeltmesi (+/−)', -200, 200, 1], ['bazaEk', 'Baza boyu düzeltmesi (+/−)', -50, 50, 1], ['kasaEk', 'Kasa boyu düzeltmesi (+/−)', -100, 100, 1], ['yanEk', 'Yan kasa düzeltmesi (+/−)', -100, 100, 1], ['citaEk', 'Çıta boyu düzeltmesi (+/−)', -100, 100, 1],
    ['maxEn', 'En geniş cam sınırı', 300, 1500, 1], ['maxBoy', 'En yüksek cam sınırı', 1000, 3500, 1], ['maxH', 'En yüksek sistem sınırı', 1000, 3500, 1], ['maxKg', 'En ağır cam sınırı (kg, yoksa 0)', 0, 200, 1], ['stok', 'Profil stok boyu', 3000, 7000, 1], ['stokYan', 'Yan kasa stok boyu', 3000, 7000, 1], ['testere', 'Testere payı', 0, 10, 1], ['vidaAra', 'Vida aralığı', 100, 1000, 1], ['teker', 'Kanat başına teker', 1, 6, 1],
    ['kgKasa', 'Kasa ağırlığı (kg/m)', 0, 5, 1], ['kgBaza', 'Baza ağırlığı (kg/m)', 0, 5, 1], ['kgYan', 'Yan kasa ağırlığı (kg/m)', 0, 5, 1], ['kgCita', 'Çıta ağırlığı (kg/m)', 0, 5, 1]];
  const CITA = new Set(['citaG', 'citaGir', 'citaEk', 'ilkEk', 'kgCita']), KAPP = [['kucukPay', 'Küçük kapak payı (cm)', 0, 8, 10], ['buyukPay', 'Büyük kapak payı (cm)', 0, 8, 10]], PV = [...CAMA, ...KAPP, ...PAY], tamsayi = new Set(['teker']), HEP = [...ANA, ...PV];
  const alan = ([k, ad, mn, mx, b]) => `<label class="a" for="g-${k}">${ad}<input id="g-${k}" type="number" inputmode="decimal" min="${mn}" max="${mx}" step="${tamsayi.has(k) ? 1 : 'any'}"></label>`;
  $('ana').innerHTML = ANA.map(alan).join(''); $('cama').innerHTML = CAMA.map(alan).join(''); $('kapak-pay').innerHTML = KAPP.map(alan).join(''); $('pay').innerHTML = PAY.map(alan).join('');

  /* Metin, renk ve fiyat ayarları: [anahtar, etiket, tür, ilk değer] */
  const B_URUN = [['renk', 'Profil rengi', Object.keys(Cikti.RENK), TEMEL.renk], ['renkAd', 'Özel rengin adı veya RAL kodu', '', ''], ['renkKod', 'Özel renk', 'color', '#495258'], ['kapak', 'Kapak rengi', Object.keys(Cikti.KAPAK), 'Siyah'], ['camTip', 'Cam rengi', Object.keys(Cikti.CAM), 'Şeffaf'], ['islem', 'Cam işlemi', '', TEMEL.islem], ['kKasa', 'Kasa profil kodu', '', TEMEL.kod.kKasa], ['kBaza', 'Baza profil kodu', '', TEMEL.kod.kBaza], ['kYan', 'Yan kasa profil kodu', '', TEMEL.kod.kYan], ['kCita', 'Ara çıta profil kodu', '', TEMEL.kod.kCita]];
  const B_KISI = [['firma', 'Firma adı', '', ''], ['firmaTel', 'Firma telefonu', '', ''], ['firmaAdres', 'Firma adresi', '', ''], ['musteri', 'Müşteri adı', '', ''], ['musteriTel', 'Müşteri telefonu', '', ''], ['musteriAdres', 'Müşteri adresi', '', ''], ['no', 'Teklif numarası', '', ''], ['tarih', 'Tarih (boşsa bugün)', 'date', ''], ['teslim', 'Teslim süresi', '', ''], ['notlar', 'Müşteriye not', 'alan', '']];
  const B_FIYAT = [['m2', 'Sistem m² fiyatı (TL)', 'number', ''], ['delikF', 'Delik başına fiyat (TL)', 'number', ''], ['iskonto', 'İskonto (%)', 'number', ''], ['kdv', 'KDV (%)', 'number', '20'], ['ekler', 'Ek kalemler; her satıra bir tane, örneğin: Montaj ve nakliye = 2500', 'alan', '']];
  const B = [...B_URUN, ...B_KISI, ...B_FIYAT], bilgiIlk = { ...Object.fromEntries(B.map(q => [q[0], q[3]])), seri: TEMEL.ad };
  const bAlan = ([k, ad, t]) => `<label class="a${t === 'alan' ? ' genis' : ''}" for="b-${k}">${ad}${Array.isArray(t) ? `<select id="b-${k}">${t.map(x => `<option>${x}</option>`).join('')}</select>` : t === 'alan' ? `<textarea id="b-${k}" maxlength="600"></textarea>` : `<input id="b-${k}" type="${t || 'text'}" ${t === 'number' ? `min="0" ${k === 'iskonto' || k === 'kdv' ? 'max="100"' : ''} step="any" inputmode="decimal"` : t === 'color' ? '' : 'maxlength="120"'}>`}</label>`;
  $('b-urun').innerHTML = B_URUN.map(bAlan).join(''); $('b-kisi').innerHTML = B_KISI.map(bAlan).join(''); $('b-fiyat').innerHTML = B_FIYAT.map(bAlan).join('');

  const aralik = (v, mn, mx) => typeof v === 'number' && v >= mn && v <= mx;
  const kutu = ad => { const k = ANAHTAR + '-' + ad; return { al() { try { const o = JSON.parse(localStorage.getItem(k)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } }, koy(o) { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch { return false; } } }; };
  const seriler = kutu('seriler'), isler = kutu('isler'), KOD = ['kKasa', 'kBaza', 'kYan', 'kCita'];
  /* Kayıttaki seri; eksik ya da bozuk değer yerine programın ilk değeri */
  const seriBul = ad => { const q = seriler.al(), v = Object.hasOwn(q, ad) ? q[ad] : ad === TEMEL.ad ? TEMEL : null; return v && { p: gecerliP(v.p), kod: Object.fromEntries(KOD.map(k => [k, typeof v.kod?.[k] === 'string' ? v.kod[k].slice(0, 120) : TEMEL.kod[k]])) }; };
  const ilk = () => { const q = Hesap.SEKIL.L, t = seriBul(TEMEL.ad); return { h: 1850, parapet: 900, takim: 1, p: { ...t.p }, kollar: q.kollar(), acilar: [...q.acilar], delikler: [], bilgi: { ...bilgiIlk, ...t.kod } }; };
  let d = ilk(), sayfalar = Cikti.SAYFA.map(q => q[0]), foto = null, fotoBek, R, sahne = null, bozuk = false, sonKayit = null; const gecmis = [];
  const oku = k => k in d.p ? d.p[k] : d[k], koy = (k, v) => { if (k in d.p) d.p[k] = v; else d[k] = v; };

  /* Kayıttan okunan her değer denetlenir; bozuk olan yerine ilk değer kalır */
  const KAP = { kucuk: ['Küçük', 'kucukPay'], buyuk: ['Büyük', 'buyukPay'] };
  const DEL = [['cap', 'Delik çapı', 20, 300], ['x', 'Sol kenardan', 10, 5000], ['y', 'Alt kenardan', 10, 5000]], KOLMAX = Hesap.HARF.length, NMAX = 30, TMAX = 999;
  function gecerliBilgi(o) { const y = { ...bilgiIlk }; if (o && typeof o === 'object') { B.forEach(([k, , t]) => { if (typeof o[k] === 'string' && (!Array.isArray(t) || t.includes(o[k]))) y[k] = o[k].slice(0, 600); }); if (typeof o.seri === 'string') y.seri = o.seri.slice(0, 60); } return y; }
  function gecerliP(o) { const y = { ...TEMEL.p }; if (o && typeof o === 'object') { PV.forEach(([k, , mn, mx, b]) => { if (aralik(o[k], mn * b, mx * b) && (!tamsayi.has(k) || Number.isInteger(o[k]))) y[k] = o[k]; }); } return y; }
  function gecerli(o) {
    const y = ilk(); if (!o || typeof o !== 'object') return y;
    if (!Array.isArray(o.kollar) && aralik(o.a, 600, 6000)) {  // ilk sürümün kaydı: iki kol, B'de 1 numara duvar dibindeydi
      const N = v => Number.isInteger(v) && v > 0 && v <= NMAX ? v : 3, na = N(o.na), nb = N(o.nb);
      o = { ...o, p: o, kollar: [Hesap.kol(o.a, na, 'sol'), Hesap.kol(aralik(o.b, 600, 6000) ? o.b : 1500, nb, 'sag')], acilar: [90], delikler: (Array.isArray(o.delikler) ? o.delikler : []).map(q => q && /^B\d+$/.test(q.kanat) ? { ...q, kanat: 'B' + (nb + 1 - +q.kanat.slice(1)) } : q) };
    }
    y.p = gecerliP(o.p); ANA.forEach(([k, , mn, mx, b]) => { if (aralik(o[k], mn * b, mx * b)) y[k] = o[k]; }); y.bilgi = gecerliBilgi(o.bilgi); if (Number.isInteger(o.takim) && aralik(o.takim, 1, TMAX)) y.takim = o.takim;
    const kl = (Array.isArray(o.kollar) ? o.kollar : []).slice(0, KOLMAX).filter(k => k && aralik(k.L, 300, 12000) && Number.isInteger(k.n) && aralik(k.n, 1, NMAX) && Object.hasOwn(Hesap.YON, k.yon));
    if (kl.length) {
      y.kollar = kl.map(k => ({ L: k.L, n: k.n, yon: k.yon, kapSol: KAP[k.kapSol] ? k.kapSol : 'kucuk', kapSag: KAP[k.kapSag] ? k.kapSag : 'buyuk', solN: Number.isInteger(k.solN) && aralik(k.solN, 0, k.n) ? k.solN : Math.ceil(k.n / 2), en: Array.from({ length: k.n }, (_, i) => aralik(k.en?.[i], 100, 2000) ? k.en[i] : 0), sabit: (Array.isArray(k.sabit) ? k.sabit : []).filter(i => Number.isInteger(i) && i >= 0 && i < k.n) }));
      y.acilar = kl.slice(1).map((_, i) => aralik(o.acilar?.[i], 60, 179) ? o.acilar[i] : 90);
    }
    y.delikler = (Array.isArray(o.delikler) ? o.delikler : []).filter(q => q && Object.hasOwn(D, q.tur) && /^[A-Z]\d{1,2}$/.test(q.kanat) && DEL.every(([k, , mn, mx]) => aralik(q[k], mn, mx))).slice(0, 40).map(({ tur, kanat, cap, x, y }) => ({ tur, kanat, cap, x, y }));
    return y;
  }
  const S = () => ({ ...d, kod: d.bilgi });

  /* Geri dönüşü olan işlerden önce sorulur. Tarayıcının confirm penceresi claude.ai içinde engellendiği için kendi penceremiz var. */
  let cevap = null;
  const sor = (baslik, metin, evet) => new Promise(c => {
    if (cevap) { c(false); return; } cevap = c; $('onay-baslik').textContent = baslik; $('onay-metin').textContent = metin; $('onay-evet').textContent = evet; $('onay').returnValue = ''; $('onay').showModal(); $('onay-hayir').focus();
  });
  $('onay').addEventListener('close', () => { const c = cevap; cevap = null; c?.($('onay').returnValue === 'evet'); });
  $('onay-evet').onclick = () => $('onay').close('evet'); $('onay-hayir').onclick = () => $('onay').close('');
  const es = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* Ekrandaki iş kayıtlıysa ya da hiç değişmediyse kaybolacak bir şey yoktur */
  const kaybolur = () => { const y = gecerli(d); return !es(y, ilk()) && !Object.values(isler.al()).some(o => es(gecerli(o), y)); };
  const isSor = () => kaybolur() ? sor('Ekrandaki iş kapanacak', 'Ekrandaki iş kaydedilmedi. Açacağınız iş onun yerine gelir. Emin misiniz?', 'Evet, aç') : Promise.resolve(true);

  /* Değişiklik notları: her geçerli kayıtta önceki hâlle fark yazılır. Aynı kutuda yazarken ara değerler tek nota birleşir. */
  const gunluk = kutu('gunluk'), GMAX = 2000, FARK = { sayilar: HEP, urun: B_URUN, kisi: B_KISI, fiyat: B_FIYAT, harf: Hesap.HARF, yon: Hesap.YON, kap: KAP, delik: D };
  const notAl = () => { const v = gunluk.al().v; return Array.isArray(v) ? v.filter(x => x && typeof x.t === 'number' && typeof x.ad === 'string') : []; };
  let bek = 0, onceki = null, sessiz = false, olayBek = null, odak = 0, odakId = '', canli = new Map(), sira = 0;
  document.addEventListener('focusin', e => { if (e.target.id !== odakId || !odakId) { odak++; odakId = e.target.id; } });
  const isAdi = () => ($('is-ad').value.trim() || d.bilgi.musteri.trim()).slice(0, 60), yeniId = () => `${Date.now()}-${sira++}`;
  const notKoy = v => { const oldu = gunluk.koy({ v: v.slice(-GMAX) }); $('g-durum').textContent = oldu ? '' : 'Bu tarayıcı kayda izin vermiyor; notlar saklanamıyor.'; gunlukCiz(); return oldu; };
  const olay = (ad, y) => notKoy([...notAl(), { id: yeniId(), t: Date.now(), g: 'Kayıt', ad, y, is: isAdi() }]);
  function farkYaz() {
    const eski = onceki, cam = Gunluk.camOzeti(R); onceki = { d: kopyala(d), cam }; const o = olayBek; olayBek = null;
    if (!eski || sessiz) { canli.clear(); return; }
    const F = Gunluk.fark(eski.d, d, FARK); if (!F.length && !o) return;
    const v = notAl(), t = Date.now(), is = isAdi(); let ilkMi = eski.cam !== cam;
    const camKoy = (x, once) => { if (once === cam) delete x.cam; else x.cam = [once, cam]; };
    if (o) { const x = { id: yeniId(), t, g: 'Kayıt', ad: o[0], y: o[1], is }; if (ilkMi) camKoy(x, eski.cam); ilkMi = false; v.push(x); canli.clear(); }
    for (const f of F) {
      const c = canli.get(f.k), i = c && !o && c.odak === odak ? v.findIndex(x => x.id === c.id) : -1;
      if (i >= 0) { const x = v[i]; if (x.e === f.y && !f.gizli) { v.splice(i, 1); canli.delete(f.k); } else { Object.assign(x, { t, y: f.y, is }); if (ilkMi) camKoy(x, c.cam); } ilkMi = false; continue; }
      const { k, ...q } = f, x = { id: yeniId(), t, ...q, is }; if (ilkMi) camKoy(x, eski.cam); ilkMi = false; v.push(x); canli.set(k, { id: x.id, odak, cam: eski.cam });
    }
    notKoy(v);
  }
  let gSuz = 'Hepsi';
  function gunlukCiz() {
    const v = notAl().reverse(), L = v.filter(x => gSuz === 'Hepsi' || (gSuz === 'Cam ölçüsünü değiştiren' ? x.cam : x.g === gSuz)); $('g-ac').textContent = `Değişiklik notları${v.length ? ` (${v.length})` : ''}`; if (!$('gunluk').open) return;
    $('g-suz').innerHTML = ['Hepsi', 'Ayar', 'Ölçü', 'Cam ölçüsünü değiştiren', 'Kayıt', 'Bilgi', 'Not'].map(a => `<button type="button" data-suz="${a}" aria-pressed="${a === gSuz}">${a}</button>`).join('');
    $('g-liste').innerHTML = L.length ? Gunluk.ciz(L) : `<p>${v.length ? 'Bu türde not yok.' : 'Henüz not yok. Bir ölçüyü ya da ayarı değiştirince buraya kendiliğinden yazılır.'}</p>`; $('g-sil').disabled = $('g-indir').disabled = !v.length;
  }
  $('g-ac').onclick = () => { if (bek) { clearTimeout(bek); hesapla = false; yaz(); sakla(); } $('gunluk').showModal(); gunlukCiz(); $('gunluk').scrollTop = 0; };
  $('g-kapat').onclick = () => $('gunluk').close();
  $('g-suz').onclick = e => { const a = e.target.dataset.suz; if (!a) return; gSuz = a; gunlukCiz(); $('g-suz').querySelector('[aria-pressed=true]').focus(); };
  $('g-form').onsubmit = e => { e.preventDefault(); const not = $('g-not').value.trim().slice(0, 500); if (!not) { $('g-not').focus(); return; } gSuz = 'Hepsi'; if (notKoy([...notAl(), { id: yeniId(), t: Date.now(), g: 'Not', ad: 'Notunuz', not, is: isAdi() }])) $('g-not').value = ''; };
  $('g-liste').onclick = async e => { const id = e.target.dataset.notsil; if (!id || !await sor('Bu not silinsin mi?', 'Yazdığınız not geri getirilemez. Emin misiniz?', 'Evet, sil')) return; notKoy(notAl().filter(x => x.id !== id)); };
  $('g-sil').onclick = async () => { if (await sor('Bütün notlar silinsin mi?', `${PROGRAM === 'gold' ? 'Gold' : 'Orion'} programındaki bütün değişiklik notları silinir ve geri getirilemez. Ölçüleriniz ve ayarlarınız değişmez. Emin misiniz?`, 'Evet, sil')) { canli.clear(); notKoy([]); } };
  $('g-indir').onclick = () => indir(`cam-balkon-${PROGRAM}-notlar.csv`, new Blob(['\ufeff' + [['Tarih', 'İş', 'Değişen', 'Açıklama', 'Eski', 'Yeni', 'Eski cam ölçüsü', 'Yeni cam ölçüsü'], ...Gunluk.metin(notAl().reverse())].map(s => s.map(v => `"${String(v).replace(/"/g, '""').replace(/^(?=[=+@])/, "'")}"`).join(';')).join('\r\n')], { type: 'text/csv' }), 'g-durum');
  addEventListener('storage', e => { if (e.key === ANAHTAR + '-gunluk') gunlukCiz(); });

  function doldur() {
    HEP.forEach(([k, , , , b]) => { const e = $('g-' + k); e.value = oku(k) / b; e.removeAttribute('aria-invalid'); e.parentElement.hidden = CITA.has(k) && !d.p.cita; }); $('g-teker').parentElement.hidden = !!d.p.cita;
    B.forEach(([k]) => { $('b-' + k).value = d.bilgi[k]; }); ozelRenk(); kolFormu(); delikFormu(); seriFormu();
  }
  const ozelRenk = () => { for (const k of ['renkAd', 'renkKod']) $('b-' + k).parentElement.hidden = d.bilgi.renk !== 'Özel renk'; $('b-kCita').parentElement.hidden = !d.p.cita; };

  /* Kollar */
  function kolFormu() {
    const acik = new Set([...document.querySelectorAll('.kolk details[open]')].map(q => q.dataset.i)), N = d.kollar.length;
    $('sekil').innerHTML = Object.entries(Hesap.SEKIL).map(([k, q]) => `<button type="button" data-sekil="${k}" aria-pressed="${q.acilar.length === N - 1 && q.acilar.every((a, i) => a === d.acilar[i])}">${q.ad}</button>`).join('');
    $('kapak-ayar').hidden = N < 2;
    const kap = (i, a, yan) => `<label class="a" for="k${i}-${a}">${Hesap.HARF[i]} kolu kapağı (${yan})<select id="k${i}-${a}" data-i="${i}" data-k="${a}">${Object.entries(KAP).map(([v, [ad, p]]) => `<option value="${v}"${v === d.kollar[i][a] ? ' selected' : ''}>${ad}, ${n(d.p[p] / 10)} cm</option>`).join('')}</select></label>`;
    $('kollar').innerHTML = d.kollar.map((k, i) => { const h = Hesap.HARF[i], num = (a, ad, v, mn, mx, st = 1) => `<label class="a" for="k${i}-${a}">${ad}<input id="k${i}-${a}" data-i="${i}" data-k="${a}" type="number" inputmode="decimal" min="${mn}" max="${mx}" step="${st}" value="${v}"></label>`;
      return `${i ? `<div class="alanlar aci"><label class="a" for="k${i}-aci">${Hesap.HARF[i - 1]} ile ${h} arası köşe açısı (°)<input id="k${i}-aci" data-i="${i}" data-k="aci" type="number" inputmode="decimal" min="60" max="179" step="any" value="${d.acilar[i - 1]}"></label>${kap(i - 1, 'kapSag', 'sol taraf')}${kap(i, 'kapSol', 'sağ taraf')}<p class="notc kose-not" data-kose="${i}"></p></div>` : ''}
      <fieldset class="kolk"><legend>${N > 1 ? h + ' kolu' : 'Balkon'}</legend><div class="alanlar">${num('L', 'Boy, dıştan dışa (cm)', k.L / 10, 30, 1200, 'any')}${num('n', 'Cam (kanat) sayısı', k.n, 1, NMAX)}
      <label class="a" for="k${i}-yon">Açılma<select id="k${i}-yon" data-i="${i}" data-k="yon">${Object.entries(Hesap.YON).map(([a, b]) => `<option value="${a}"${a === k.yon ? ' selected' : ''}>${b}</option>`).join('')}</select></label>${k.yon === 'iki' ? num('solN', 'Sola toplanan kanat', k.solN, 0, k.n) : ''}</div>
      <details data-i="${i}"${acik.has(String(i)) ? ' open' : ''}><summary>Kanatları tek tek ayarla</summary><p class="notc" style="margin:0 0 10px">Boş bırakılan cam enleri kalan yeri eşit paylaşır.</p><div class="knt">${Array.from({ length: k.n }, (_, j) => `<div><label class="a" for="k${i}e${j}">${h}${j + 1} cam eni (mm)<input id="k${i}e${j}" data-i="${i}" data-j="${j}" data-k="en" type="number" inputmode="decimal" min="100" max="2000" step="any" value="${k.en[j] || ''}" placeholder="eşit"></label><label class="sec" for="k${i}s${j}"><input type="checkbox" id="k${i}s${j}" data-i="${i}" data-j="${j}" data-k="sabit"${k.sabit.includes(j) ? ' checked' : ''}>Sabit</label></div>`).join('')}</div></details>
      ${N > 1 ? `<button type="button" data-kolsil="${i}">${h} kolunu sil</button>` : ''}</fieldset>`; }).join('');
    $('kol-ekle').disabled = N >= KOLMAX; for (const [a, v] of [['cephe', N], ['takim', d.takim], ['camsay', d.kollar.reduce((t, k) => t + k.n, 0)]]) if (document.activeElement !== $(a)) { $(a).value = v; $(a).removeAttribute('aria-invalid'); }
  }
  $('sekil').onclick = async e => {
    const q = Hesap.SEKIL[e.target.dataset.sekil]; if (!q) return;
    const hazir = Object.values(Hesap.SEKIL).some(x => es(x.acilar, d.acilar) && es(x.kollar(), d.kollar.map(k => ({ ...k, en: k.en.some(Boolean) ? k.en : [] }))));
    if (!hazir && !await sor(`${q.ad} şekline geçilsin mi?`, 'Girdiğiniz kol boyları, cam sayıları ve açılar hazır şeklin ilk değerlerine döner. Emin misiniz?', 'Evet, değiştir')) return;
    const o = kopyala(d); d.kollar = q.kollar(); d.acilar = [...q.acilar]; if (yenile(o)) { kolFormu(); delikFormu(); $('sekil').querySelector('[aria-pressed=true]')?.focus(); sahne?.git($('sahne').dataset.g || 'ic'); } };
  for (const [a, mx, ad] of [['cephe', KOLMAX, 'Cephe sayısı'], ['takim', TMAX, 'Balkon adedi']]) $(a).addEventListener('input', e => {
    const v = parseFloat(e.target.value), ok = Number.isInteger(v) && v >= 1 && v <= mx; e.target.setAttribute('aria-invalid', !ok); if (!ok) { $('uyari').textContent = `${ad} 1 ile ${mx} arasında tam sayı olmalı.`; return; }
    if (a === 'takim') d.takim = v; else { Object.assign(d, Hesap.cephe(d.kollar, d.acilar, v)); kolFormu(); delikFormu(); } gecik();
  });
  const kanatKoy = (q, v) => { q.n = v; q.en = Array.from({ length: v }, (_, x) => q.en[x] || 0); q.sabit = q.sabit.filter(x => x < v); q.solN = Math.ceil(v / 2); };
  $('camsay').addEventListener('input', e => {
    const v = parseFloat(e.target.value), N = d.kollar.length, ok = Number.isInteger(v) && v >= N && v <= N * NMAX; e.target.setAttribute('aria-invalid', !ok);
    if (!ok) { $('uyari').textContent = `Toplam cam sayısı ${N} ile ${N * NMAX} arasında olmalı; her kolda en az bir cam olur.`; return; }
    Hesap.camDagit(d.kollar, v, NMAX).forEach((a, i) => { if (a !== d.kollar[i].n) kanatKoy(d.kollar[i], a); }); kolFormu(); delikFormu(); gecik();
  });
  $('kol-ekle').onclick = () => { const bos = 180 - d.acilar.reduce((t, a) => t + 180 - a, 0); d.kollar.push(Hesap.kol(1000, 2, 'sag')); d.acilar.push(180 - (bos >= 1 ? Math.min(90, Math.floor(bos)) : 90)); kolFormu(); delikFormu(); yaz(); sakla(); $(`k${d.kollar.length - 1}-L`).focus(); };
  $('kollar').addEventListener('click', e => { const i = +e.target.dataset.kolsil; if (e.target.dataset.kolsil === undefined) return; d.kollar.splice(i, 1); d.acilar.splice(Math.max(0, i - 1), 1); d.delikler = d.delikler.filter(q => q.kanat[0] !== Hesap.HARF[i]).map(q => ({ ...q, kanat: Hesap.HARF.indexOf(q.kanat[0]) > i ? Hesap.HARF[Hesap.HARF.indexOf(q.kanat[0]) - 1] + q.kanat.slice(1) : q.kanat })); kolFormu(); delikFormu(); yaz(); sakla(); $('kol-ekle').focus(); });
  const yenile = eski => { const r = Hesap.hesapla(S()); if (r.hata) { d = eski; $('uyari').textContent = r.hata; return false; } yaz(); sakla(); return true; };
  $('kollar').addEventListener('input', e => {
    const { i, j, k } = e.target.dataset; if (!k) return; const q = d.kollar[i], v = parseFloat(e.target.value);
    const hata = (kosul, m) => { e.target.setAttribute('aria-invalid', !kosul); if (!kosul) $('uyari').textContent = m; return !kosul; };
    if (k === 'yon') { q.yon = e.target.value; kolFormu(); $(e.target.id).focus(); }
    else if (k === 'kapSol' || k === 'kapSag') q[k] = e.target.value;
    else if (k === 'sabit') q.sabit = e.target.checked ? [...q.sabit, +j] : q.sabit.filter(x => x !== +j);
    else if (k === 'en') { const bos = e.target.value === '' && e.target.validity.valid; if (hata(bos || aralik(v, 100, 2000), 'Cam eni 100 ile 2000 mm arasında olmalı; eşit bölmek için boş bırakın.')) return; q.en[j] = bos ? 0 : v; }
    else if (k === 'aci') { if (hata(aralik(v, 60, 179), 'Köşe açısı 60 ile 179 derece arasında olmalı.')) return; d.acilar[i - 1] = v; }
    else if (k === 'L') { if (hata(aralik(v, 30, 1200), 'Kol boyu 30 ile 1200 cm arasında olmalı.')) return; q.L = Math.round(v * 100) / 10; }
    else if (k === 'solN') { if (hata(Number.isInteger(v) && aralik(v, 0, q.n), `Sola toplanan kanat 0 ile ${q.n} arasında olmalı.`)) return; q.solN = v; }
    else { if (hata(Number.isInteger(v) && aralik(v, 1, NMAX), `Cam sayısı 1 ile ${NMAX} arasında olmalı.`)) return; kanatKoy(q, v); kolFormu(); delikFormu(); $(e.target.id).focus(); }
    gecik();
  });

  /* Seriler: programın kendi serisi de değiştirilebilir; değişen hâli aynı adla saklanır, fabrika ayarına dönülebilir */
  const ayni = (a, b) => PV.every(([k]) => a.p[k] === b.p[k]) && KOD.every(k => a.kod[k] === b.kod[k]);
  const seriDurum = t => { $('seri-durum').textContent = t; }, simdi = () => ({ p: { ...d.p }, kod: Object.fromEntries(KOD.map(k => [k, d.bilgi[k]])) });
  function seriIsaret() {                                     // kaydedilmemiş değişiklik varsa güncelleme düğmesi açılır
    const k = seriBul(d.bilgi.seri), fark = !k || !ayni(simdi(), k); $('seri-guncelle').disabled = !fark; $('seri-fark').hidden = !fark;
  }
  function seriFormu() {
    const o = seriler.al(), sec = d.bilgi.seri, temel = sec === TEMEL.ad; $('seri').innerHTML = [...new Set([TEMEL.ad, ...Object.keys(o), sec])].map(a => `<option${a === sec ? ' selected' : ''}>${kac(a)}</option>`).join('');
    $('seri-sil').hidden = !Object.hasOwn(o, sec); $('seri-sil').textContent = temel ? 'Fabrika ayarına dön' : 'Bu seriyi sil'; $('seri-adla').hidden = temel || !Object.hasOwn(o, sec);
    $('seri-ac').textContent = !temel ? 'Kendi kaydettiğiniz seri.' : Object.hasOwn(o, sec) ? 'Bu seriyi kendi değerlerinizle değiştirdiniz.' : TEMEL.kaynak; seriIsaret();
  }
  const seriKoy = (ad, sil) => { const o = seriler.al(); if (sil) delete o[sil]; o[ad] = simdi(); if (!seriler.koy(o)) { seriDurum('Bu tarayıcı kayda izin vermiyor.'); return false; } d.bilgi.seri = ad; seriFormu(); yaz(); sakla(); olay('Seri kaydedildi', ad); return true; };
  const yeniAd = () => { const ad = $('seri-ad').value.trim().slice(0, 60), t = !ad ? 'Önce kutuya seri adını yazın.' : ad === TEMEL.ad || Object.hasOwn(seriler.al(), ad) ? 'Bu adda bir seri var; başka ad yazın.' : ''; if (t) { seriDurum(t); $('seri-ad').focus(); return ''; } return ad; };
  $('seri').onchange = async e => {
    const ad = e.target.value, q = seriBul(ad), k = seriBul(d.bilgi.seri); if (!q) return;
    if ((!k || !ayni(simdi(), k)) && !await sor(`“${ad}” serisine geçilsin mi?`, `“${d.bilgi.seri}” serisinde yaptığınız değişiklikler kaydedilmedi, geçince kaybolur. Emin misiniz?`, 'Evet, geç')) { seriFormu(); return; }
    const o = kopyala(d); d.p = gecerliP(q.p); d.bilgi = gecerliBilgi({ ...d.bilgi, ...q.kod, seri: ad }); if (yenile(o)) doldur(); else seriFormu(); seriDurum(''); };
  $('seri-guncelle').onclick = () => { if (bozuk) return; if (seriKoy(d.bilgi.seri)) seriDurum(`“${d.bilgi.seri}” güncellendi. Yeni işler bu değerlerle açılır.`); };
  $('seri-kaydet').onclick = () => { if (bozuk) return; const ad = yeniAd(); if (ad && seriKoy(ad)) { seriDurum(`“${ad}” serisi kaydedildi.`); $('seri-ad').value = ''; } };
  $('seri-adla').onclick = () => { const eski = d.bilgi.seri, ad = yeniAd(), q = seriBul(eski); if (!ad || !q) return; const o = seriler.al(); delete o[eski]; o[ad] = q; if (!seriler.koy(o)) { seriDurum('Bu tarayıcı kayda izin vermiyor.'); return; } d.bilgi.seri = ad; seriFormu(); yaz(); sakla(); seriDurum(`“${eski}” adı “${ad}” oldu.`); olay('Serinin adı değişti', `${eski} yerine ${ad}`); $('seri-ad').value = ''; };
  $('seri-sil').onclick = async () => {
    const ad = d.bilgi.seri, temel = ad === TEMEL.ad;
    if (!await (temel ? sor('Fabrika ayarına dönülsün mü?', `“${ad}” serisinde kaydettiğiniz bütün değerler silinir, programın ilk değerleri gelir. Emin misiniz?`, 'Evet, dön') : sor(`“${ad}” silinsin mi?`, 'Kaydettiğiniz seri silinir ve geri getirilemez. Emin misiniz?', 'Evet, sil'))) return;
    const o = seriler.al(), eski = kopyala(d); delete o[ad]; seriler.koy(o); const q = seriBul(TEMEL.ad); d.p = gecerliP(q.p); Object.assign(d.bilgi, q.kod, { seri: TEMEL.ad }); olayBek = [temel ? 'Fabrika ayarına dönüldü' : 'Seri silindi', ad]; if (yenile(eski)) doldur(); else seriFormu(); seriDurum(temel ? 'Fabrika ayarlarına dönüldü.' : `“${ad}” silindi.`);
  };

  /* Kayıtlı işler */
  const isListe = () => { const o = isler.al(), a = Object.keys(o); $('isler').innerHTML = a.length ? a.map(k => `<li><span><b>${kac(k)}</b> ${kac(o[k]?.ozet || '')}</span><button type="button" data-ac="${kac(k)}">Aç</button><button type="button" data-issil="${kac(k)}">Sil</button></li>`).join('') : '<li>Henüz kayıtlı iş yok.</li>'; };
  const durumIs = t => { $('is-durum').textContent = t; };
  const ac = o => { d = gecerli(o); if (Hesap.hesapla(S()).hata) { const b = d.bilgi; d = ilk(); d.bilgi = b; } if (Array.isArray(o?.sayfalar)) sayfalar = Cikti.SAYFA.map(q => q[0]).filter(k => o.sayfalar.includes(k)); sayfaSec(); doldur(); yaz(); sakla(); };
  $('is-kaydet').onclick = async () => { const ad = ($('is-ad').value.trim() || d.bilgi.musteri.trim()).slice(0, 60); if (!ad) { durumIs('Önce işe bir ad yazın.'); $('is-ad').focus(); return; } const o = isler.al();
    if (Object.hasOwn(o, ad) && !es(gecerli(o[ad]), gecerli(d)) && !await sor(`“${ad}” değiştirilsin mi?`, 'Bu adda kayıtlı bir iş var. Ekrandaki iş onun yerine yazılır. Emin misiniz?', 'Evet, değiştir')) return;
    o[ad] = { ...kopyala(d), sayfalar, ozet: `${Cikti.sekil(R)}, ${Cikti.olcu(R)}` }; const oldu = isler.koy(o); durumIs(oldu ? `“${ad}” kaydedildi.` : 'Bu tarayıcı kayda izin vermiyor; iş dosyası olarak indirin.'); if (oldu) olay('İş kaydedildi', ad); isListe(); };
  $('isler').onclick = async e => { const { ac: a, issil: s } = e.target.dataset, o = isler.al(); if (a !== undefined) { if (!await isSor()) return; acSessiz(o[a]); $('is-ad').value = a; olay('İş açıldı', a); durumIs(`“${a}” açıldı.`); } else if (s !== undefined) { if (!await sor(`“${s}” silinsin mi?`, 'Kayıtlı iş silinir ve geri getirilemez. Emin misiniz?', 'Evet, sil')) return; delete o[s]; isler.koy(o); isListe(); olay('Kayıtlı iş silindi', s); durumIs(`“${s}” silindi.`); } };
  $('is-indir').onclick = () => indir(`cam-balkon-${PROGRAM}-is.json`, new Blob([JSON.stringify({ program: PROGRAM, ...d, sayfalar })], { type: 'application/json' }), 'is-durum');
  $('is-dosya').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const o = JSON.parse(await f.text()); if (!o || !Array.isArray(o.kollar)) throw 0; if (o.program && o.program !== PROGRAM) { durumIs('Bu dosya diğer programa ait; orada açın.'); return; } if (!await isSor()) return; acSessiz(o); $('is-ad').value = ''; olay('İş dosyası açıldı', f.name.slice(0, 80)); durumIs('İş dosyası açıldı.'); } catch { durumIs('Bu dosya bir iş dosyası değil.'); } };

  /* Cam delikleri: her satır bir delik, değerler mm */
  const kanatVar = () => d.kollar.flatMap((k, i) => Array.from({ length: k.n }, (_, j) => Hesap.HARF[i] + (j + 1)));
  function delikFormu() {
    const kv = kanatVar();
    $('delikler').innerHTML = d.delikler.map((d, i) => `<div class="dsatir" data-i="${i}"><strong>${D[d.tur].ad}</strong>
      <label class="a" for="d${i}-kanat">Kanat<select id="d${i}-kanat" data-k="kanat">${[...new Set([...kv, d.kanat])].map(k => `<option value="${k}"${k === d.kanat ? ' selected' : ''}>${k}${kv.includes(k) ? '' : ' (yok)'}</option>`).join('')}</select></label>
      ${DEL.map(([k, ad, mn, mx]) => `<label class="a" for="d${i}-${k}">${ad}<input id="d${i}-${k}" data-k="${k}" type="number" inputmode="decimal" min="${mn}" max="${mx}" step="1" value="${d[k]}"></label>`).join('')}
      <button type="button" data-sil="${i}" aria-label="${D[d.tur].ad} deliğini sil">Sil</button></div>`).join('');
  }
  function delikEkle(tur) {                                    // toplanma yerine en uzak kanadın üst kısmı; doluysa aşağı kaydır
    clearTimeout(bek); yaz(); if (bozuk) return;               // bekleyen değişiklik önce hesaplansın; hesaplanamıyorsa uyarı görünür
    const i = tur === 'kombi' ? 0 : d.kollar.length - 1, k = d.kollar[i], j = k.yon === 'sol' ? k.n - 1 : k.yon === 'iki' ? Math.min(k.n - 1, k.solN) : 0, kanat = Hesap.HARF[i] + (j + 1), cap = D[tur].cap, x = Math.round(R.kollar[i].kanatlar[j].cam / 2);
    let y = Math.max(200, R.camH - 260); while (y > 400 && d.delikler.some(q => q.kanat === kanat && Math.abs(q.y - y) < (q.cap + cap) / 2 + 60)) y -= 50;
    d.delikler.push({ tur, kanat, cap, x, y }); delikFormu(); yaz(); sakla(); $(`d${d.delikler.length - 1}-kanat`).focus();
  }

  const camAd = () => Cikti.camAdi(R.p, d.bilgi), boya = () => { const b = d.bilgi; sahne.gorunum(Cikti.renk(b).kod, ...Cikti.CAM[b.camTip], Cikti.KAPAK[b.kapak]); };
  function yaz() {
    const r = Hesap.hesapla(S()); bozuk = !!r.hata; $('yazdir').disabled = bozuk || !sayfalar.length; $('bayat').hidden = !bozuk; if (r.hata) { $('uyari').textContent = r.hata; return; }
    R = r; const p = R.p, bilgi = d.bilgi, N = R.kollar.length, ad = `${Cikti.sekil(R)} cam balkon, ${Cikti.olcu(R)}`;
    document.querySelector('h1').textContent = ad;
    $('alt').textContent = `${bilgi.seri}, ${Cikti.renk(bilgi).ad.toLocaleLowerCase('tr')} profil, ${camAd()}, ${R.adet} kanat${R.takim > 1 ? `, ${R.takim} adet balkon` : ''}`;
    const enler = [...new Set(R.camlar.map(c => c.g))], camEn = enler.length < 3 ? enler.map(n).join(' / ') : `${n(Math.min(...enler))}–${n(Math.max(...enler))}`;
    $('ozet').innerHTML = [['Cam ölçüsü', `${camEn} × ${n(R.camH)} mm`, `${R.adet} kanat${R.oynar < R.adet ? `, ${R.adet - R.oynar} sabit` : ''}`], [R.takim > 1 ? `Cam alanı, ${R.takim} balkon` : 'Net cam alanı', nk(R.camM2, 2) + ' m²', `Dıştan dışa sistem alanı ${nk(R.sistemM2, 2)} m²`], [R.takim > 1 ? `Cam ağırlığı, ${R.takim} balkon` : 'Toplam cam ağırlığı', nk(R.kg, 0) + ' kg', `En ağır cam ${nk(R.agir, 1)} kg, profil ${nk(R.profilKg, 1)} kg`], R.oynar ? ['Toplanma yeri', '≈ ' + n(Math.round(R.toplanma / 10)) + ' cm', `Yığının kapladığı en; ${n(Math.round(R.uzanma / 10))} cm içeri uzanır`] : ['Toplanma yeri', 'Yok', 'Bütün kanatlar sabit']].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}<small>${c}</small></dd></div>`).join('');
    document.querySelectorAll('[data-kose]').forEach(e => { const i = +e.dataset.kose, a = R.kollar[i - 1], b = R.kollar[i]; if (b) e.textContent = `Kasanın dış köşesinden cama: ${a.ad} kolunda ${n(a.sag.pay)} mm, ${b.ad} kolunda ${n(b.sol.pay)} mm.`; });
    $('uyari').textContent = R.uyari.join(' '); seriIsaret();
    $('c-gorunus').innerHTML = Cizim.gorunus(R); $('c-plan').innerHTML = Cizim.plan(R); $('c-delik').innerHTML = Cizim.delikli(R); $('c-delik').hidden = !R.delikler.length; $('tasma').textContent = n((p.bazaG - p.cam) / 2); $('c-kesit').innerHTML = Cizim.dusKesit(R);
    document.querySelectorAll('.kose-r').forEach(q => q.remove()); $('kesit-f').insertAdjacentHTML('afterend', Cizim.kose(R).replaceAll('class="y"', 'class="y kose-r"')); $('kose-mad').hidden = N < 2;
    const kb = document.querySelector('.gorunum [data-g=kose]'); if (kb) { kb.hidden = N < 2; if (N < 2 && kb.getAttribute('aria-pressed') === 'true') sec('ic'); }
    $('t-cam').innerHTML = R.camlar.map(c => `<tr><td>${c.kod}<td class="s"><b>${n(c.g)}</b><td class="s"><b>${n(c.y)}</b><td class="s">${nk(c.m2, 3)}<td class="s">${nk(c.kg, 1)}<td>${c.delikler.map(d => `${d.tur === 'menfez' ? 'Menfez' : 'Kombi'} Ø${n(d.cap)}`).join('<br>') || '–'}</tr>`).join('');
    $('f-cam').innerHTML = `<tr><td colspan="3">${R.adet * R.takim} cam, toplam${R.takim > 1 ? ` (${R.takim} balkon)` : ''}<td class="s">${nk(R.camM2, 2)}<td class="s">${nk(R.kg, 1)}</tr>`;
    const td = (l, v, c = '') => `<td data-l="${l}" class="${c}">${v}`;
    $('t-pro').innerHTML = R.profiller.flatMap(q => q.parcalar.map((b, i) => `<tr>${td('Profil', q.ad + (q.kod ? `<small>${kac(q.kod)}</small>` : ''))}${td('Boy', n(b.boy) + ' mm', 'boy')}${td('Adet', b.adet)}${td('Kesim', b.kesim)}${td('Stok boy', i ? 'üsttekiyle birlikte' : q.stok)}</tr>`)).join('');
    $('t-aks').innerHTML = R.aksesuar.map(q => `<tr>${td('Malzeme', kac(q.ad))}${td('Miktar', n(q.miktar) + ' ' + q.birim)}${td('Yer ve boy', q.not)}</tr>`).join('');
    const satir = d => d.map(([a, b], i) => `<li><span>${a}</span><b>${i === 0 || i === d.length - 1 ? '' : b < 0 ? '− ' : '+ '}${n(Math.abs(b))} mm</b></li>`).join('');
    $('h-boy').innerHTML = satir([['Net yükseklik', R.h], ['Tavan montaj payı', -p.tavanPayi], ['Alt ve üst kasa', -(p.altKasa + p.ustKasa)], ['Baza ile kasa arası, 2 yer', -2 * p.kasaBosluk], ['Alt ve üst baza', -2 * p.bazaH], ['Camın bazalara girişi', 2 * p.camGir], ...(p.camBoyEk ? [['Düzeltme', p.camBoyEk]] : []), ['Cam boyu', R.camH]]);
    const k = R.kollar[0], elle = k.kanatlar.filter((q, j) => d.kollar[0].en[j] > 0), bos = k.n - elle.length, pay = u => u.tip === 'duvar' ? [['Duvar tarafı: montaj payı ve yan kasa', -u.pay]] : [[`${n(u.aci)}° köşenin dış ucundan eksenine`, -p.kasaG / 2 * u.c], [`${KAP[u.kap][0]} kapak payı`, -(u.pay - p.kasaG / 2 * u.c)]], yv = v => Math.round(v * 10) / 10;
    $('h-en').innerHTML = satir([[N > 1 ? 'A kolu, dıştan dışa' : 'Balkon eni', k.L], ...[...pay(k.sol), ...pay(k.sag)].map(q => [q[0], yv(q[1])]), ...(k.n > 1 ? [[`Cam araları, ${k.n - 1} yer`, -yv(k.araTop)]] : []), ...(elle.length ? [[`Elle girilen ${elle.length} cam`, -elle.reduce((t, q) => t + q.cam, 0)]] : []), bos ? [`Kalan ÷ ${bos}${p.camEnEk ? `, ${p.camEnEk > 0 ? '+' : '−'}${n(Math.abs(p.camEnEk))} düzeltme` : ''} = cam eni`, k.cam] : ['Kalan boşluk', yv(k.artik)]]) + R.kollar.slice(1).map(q => `<li><span>${q.ad} kolunda cam eni</span><b>${[...new Set(q.kanatlar.map(x => x.cam))].map(n).join(' / ')} mm</b></li>`).join('');
    const pr = R.h - R.camH, at = p.altKasa + p.kasaBosluk + p.bazaH - p.camGir; $('zincir').innerHTML = [[at, ''], [R.camH, 'c'], [pr - at, '']].map(([w, c]) => `<i class="${c}" style="width:${w / R.h * 100}%"></i>`).join('');
    $('yer').textContent = `yaklaşık ${n(Math.ceil(R.uzanma / 10))} cm`;
    $('cam-not').textContent = `${camAd()}${bilgi.islem ? ', ' + bilgi.islem : ''}. Ölçüler mm.`;
    $('stok-not').textContent = `Stok boy: profil ${n(p.stok / 1000)} m, yan kasa ${n(p.stokYan / 1000)} m; ${n(p.testere)} mm testere payıyla hesaplandı.`;
    if (sahne) { boya(); sahne.kur(R); }
    ciktiYaz(); fotoCek();
  }
  const ciktiYaz = () => { $('cikti').innerHTML = Cikti.yap(R, d.bilgi, sayfalar, foto); };
  function fotoCek() {                                          // yazarken takılmasın diye bekleyerek
    clearTimeout(fotoBek); if (sahne) fotoBek = setTimeout(() => { foto = [sahne.foto('dis', 1260, 700), sahne.foto('ic', 820, 700)]; ciktiYaz(); }, 500);
  }

  const sakla = () => {                                       // hesaplanamayan hâl kaydedilmez; her kayıt bir geri alma adımıdır
    if (bozuk) return; const y = JSON.stringify({ ...d, sayfalar }); if (sonKayit && sonKayit !== y) { gecmis.push(sonKayit); if (gecmis.length > 60) gecmis.shift(); } sonKayit = y; $('geri').disabled = !gecmis.length;
    try { localStorage.setItem(ANAHTAR, y); } catch {}
    farkYaz();
  };
  const acSessiz = o => { sessiz = true; try { ac(o); } finally { sessiz = false; } };
  $('geri').onclick = () => { clearTimeout(bek); const y = bozuk ? sonKayit : gecmis.pop(); if (!y) return; sonKayit = null; ac(JSON.parse(y)); $('geri').focus(); };
  let hesapla = false; const gecik = (tam = true) => { hesapla ||= tam; clearTimeout(bek); bek = setTimeout(() => { const t = hesapla; hesapla = false; bek = 0; if (t) yaz(); else ciktiYaz(); sakla(); }, 180); }; // hızlı geçişte bekleyen hesap kaybolmaz
  $('form').addEventListener('input', e => {
    if (e.target.id.startsWith('b-')) {
      const k = e.target.id.slice(2), ok = e.target.validity.valid; e.target.setAttribute('aria-invalid', !ok); if (!ok) return;
      d.bilgi[k] = e.target.value; if (k === 'renk') ozelRenk(); gecik(B_URUN.some(q => q[0] === k)); return;
    }
    const t = HEP.find(q => 'g-' + q[0] === e.target.id); if (!t) return;
    const [k, ad, mn, mx, b] = t, v = parseFloat(e.target.value), ok = v >= mn && v <= mx && (!tamsayi.has(k) || Number.isInteger(v)); e.target.setAttribute('aria-invalid', !ok);
    if (!ok) { $('uyari').textContent = `${ad}: ${n(mn)} ile ${n(mx)} arasında bir değer yazın.`; return; }
    koy(k, Math.round(v * b * 1000) / 1000); if (k === 'kucukPay' || k === 'buyukPay') kolFormu(); gecik();
  });
  $('delikler').addEventListener('input', e => {
    const k = e.target.dataset.k, i = e.target.closest('.dsatir')?.dataset.i; if (!k) return;
    if (k === 'kanat') d.delikler[i].kanat = e.target.value;
    else {
      const [, ad, mn, mx] = DEL.find(q => q[0] === k), v = parseFloat(e.target.value), ok = v >= mn && v <= mx; e.target.setAttribute('aria-invalid', !ok);
      if (!ok) { $('uyari').textContent = `${ad}: ${n(mn)} ile ${n(mx)} mm arasında bir değer yazın.`; return; }
      d.delikler[i][k] = v;
    }
    gecik();
  });
  $('delikler').addEventListener('click', e => { const i = e.target.dataset.sil; if (i === undefined) return; d.delikler.splice(i, 1); delikFormu(); yaz(); sakla(); $('ekle-menfez').focus(); });
  $('ekle-menfez').onclick = () => delikEkle('menfez'); $('ekle-kombi').onclick = () => delikEkle('kombi');
  // Fare tekerleği kutudaki değeri değiştirmesin: kutudan çıkılır, sayfa kaymaya devam eder
  addEventListener('wheel', () => { const e = document.activeElement; if (e && (e.type === 'number' || e.type === 'date' || e.tagName === 'SELECT')) e.blur(); }, { capture: true, passive: true });
  $('form').addEventListener('submit', e => e.preventDefault());
  $('sifirla').onclick = async () => {
    if (!await sor('İlk ölçülere dönülsün mü?', 'Girdiğiniz ölçüler, şekil, delikler, renk ve profil payları ilk hâline döner. Firma, müşteri ve fiyat bilgileri kalır. Emin misiniz?', 'Evet, dön')) return;
    clearTimeout(bek); const b = d.bilgi; d = ilk(); for (const [k] of [...B_KISI, ...B_FIYAT]) d.bilgi[k] = b[k]; olayBek = ['İlk ölçülere dönüldü']; doldur(); yaz(); sakla(); };

  /* 3B kumandalar */
  const GORUNUM = [['ic', 'İçten'], ['dis', 'Dıştan'], ['kose', 'Köşe'], ['ray', 'Sağ uç'], ['ustten', 'Üstten']], gk = document.querySelector('.gorunum');
  gk.innerHTML = GORUNUM.map(([k, a], i) => `<button type="button" data-g="${k}" aria-pressed="${!i}">${a}</button>`).join('');
  const sec = g => { gk.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g)); $('sahne').dataset.g = g; sahne?.git(g); };
  gk.onclick = e => { const g = e.target.dataset.g; if (g) sec(g); };
  $('acik').oninput = e => sahne?.aciklik(e.target.value / 100);
  $('olcu').onchange = e => sahne?.olcu(e.target.checked);
  $('patlat').onchange = e => {
    const hedef = +e.target.checked, bas = 1 - hedef, t0 = performance.now(), hizli = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function adim(t) { const u = hizli ? 1 : Math.min(1, Math.max(0, (t - t0) / 700)); sahne?.patlat(bas + (hedef - bas) * u * u * (3 - 2 * u)); if (u < 1) requestAnimationFrame(adim); })(t0);
  };
  $('yakin').onclick = () => sahne?.yakinlas(.85); $('uzak').onclick = () => sahne?.yakinlas(1.18);

  /* İndirme: claude.ai içinde downloads yeteneği, bağımsız sitede normal indirme */
  let iner; const claudede = !!window.claude?.use;
  if (claudede) { for (const i of ['resim', 'csv', 'is-indir', 'g-indir']) $(i).hidden = true; window.claude.use('downloads').then(d => { iner = d; if (d) for (const i of ['resim', 'csv', 'is-indir', 'g-indir']) $(i).hidden = i === 'resim' && !sahne; }).catch(() => {}); }
  async function indir(ad, veri, yer = 'durum') {
    try {
      if (claudede) { await iner.save({ filename: ad, data: veri }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(veri); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch { $(yer).textContent = 'Dosya indirilemedi.'; }
  }
  const liste = () => [['Tür', 'Parça', 'En (mm)', 'Boy (mm)', 'Miktar', 'Birim', 'Not'],
    ...R.camlar.map(c => ['Cam', c.kod, c.g, c.y, R.takim, 'adet', [camAd(), d.bilgi.islem].filter(Boolean).join(', ')]),
    ...R.delikler.map(d => ['Delik', `${d.kanat} ${d.ad}`, '', '', R.takim, 'adet', `Ø ${n(d.cap)} mm; merkez içeriden bakışta sol kenardan ${n(d.x)} mm, alt kenardan ${n(d.y)} mm; temperden önce delinir`]),
    ...R.profiller.flatMap(q => q.parcalar.map(b => ['Profil', [q.kod, q.ad].filter(Boolean).join(' '), '', b.boy, b.adet, 'adet', Cikti.renk(d.bilgi).ad + '; ' + b.kesim])),
    ...R.aksesuar.map(q => ['Aksesuar', q.ad, '', '', q.miktar, q.birim, q.not]),
    ['Not', TEMEL.ad + ': profil payları yaklaşıktır; üretimden önce seri kataloğuyla doğrulayın.', '', '', '', '', '']];
  const hucre = v => typeof v === 'number' ? String(v).replace('.', ',') : v;
  $('csv').onclick = () => indir('cam-balkon-kesim-listesi.csv', new Blob(['\ufeff' + liste().map(s => s.map(v => `"${String(hucre(v)).replace(/"/g, '""')}"`).join(';')).join('\r\n')], { type: 'text/csv' }));
  $('kopya').onclick = async () => { try { await navigator.clipboard.writeText(liste().map(s => s.map(hucre).join('\t')).join('\n')); $('durum').textContent = 'Liste kopyalandı.'; } catch { $('durum').textContent = 'Kopyalanamadı.'; } };
  $('resim').onclick = async () => sahne && indir('cam-balkon.png', await sahne.resim());

  /* Yazdırma: bağımsız sitede doğrudan; claude.ai pencereyi engellediği için kendi kendine yazdıran dosya iner */
  const sayfaSec = () => { document.querySelector('.sayfasec').innerHTML = Cikti.SAYFA.map(([k, a]) => `<label class="sec" for="s-${k}"><input type="checkbox" id="s-${k}" data-s="${k}"${sayfalar.includes(k) ? ' checked' : ''}>${a}</label>`).join(''); };
  document.querySelector('.sayfasec').onchange = () => { sayfalar = [...document.querySelectorAll('[data-s]:checked')].map(q => q.dataset.s); $('yazdir').disabled = bozuk || !sayfalar.length; ciktiYaz(); sakla(); };
  $('cikti-not').textContent = claudede ? 'Her bölüm ayrı A4 sayfasına çıkar. Buradan inen dosyayı açınca yazdırma penceresi gelir; yazıcıya gönderebilir ya da PDF kaydedebilirsiniz.' : 'Her bölüm ayrı A4 sayfasına çıkar. Yazdırma penceresinde yazıcıyı ya da “PDF olarak kaydet” seçeneğini kullanın.';
  if (claudede) $('yazdir').textContent = 'Çıktı dosyasını indir';
  $('yazdir').onclick = async () => {
    if (sahne) { foto = [sahne.foto('dis', 1260, 700), sahne.foto('ic', 820, 700)]; } ciktiYaz();
    if (!claudede) { await Promise.all([...$('cikti').querySelectorAll('img')].map(i => i.decode().catch(() => {}))); window.print(); return; }
    if (!iner) { $('durum2').textContent = 'Bu görünümde dosya indirilemiyor. Zip içindeki siteyi açıp oradan yazdırın.'; return; }
    const yazi = document.querySelector('link[rel=stylesheet]').outerHTML, stil = document.querySelector('style').textContent;
    const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Cam balkon ${kac(d.bilgi.musteri)}</title>${yazi}<style>${stil}</style></head><body><main><section class="band onizle"><div class="ic"><div class="scroll kagitlar"><div id="cikti">${$('cikti').innerHTML}</div></div></div></section></main><script>addEventListener('load',()=>setTimeout(()=>print(),400))<\/script></body></html>`;
    try { await iner.save({ filename: 'cam-balkon-cikti.html', data: new Blob([html], { type: 'text/html' }) }); $('durum2').textContent = 'Dosya hazır. Açınca yazdırma penceresi gelir.'; } catch { $('durum2').textContent = 'Dosya indirilemedi.'; }
  };

  function basla(g) {
    let kayit = g?.durum || (g?.deger && { ...g.deger, delikler: g.delikler, bilgi: g.bilgi, sayfalar: g.sayfalar }); if (!kayit) try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)); } catch {}
    isListe(); acSessiz(kayit);
    setTimeout(() => {                                         // önce sayfa çizilsin, sonra sahne kurulsun
      try { sahne = Sahne($('sahne')); boya(); sahne.kur(R); sahne.git($('sahne').dataset.g || 'ic', true); fotoCek(); $('bekle').remove(); window.sahne = sahne; }
      catch (h) { console.error(h); sahne = null; $('bekle').textContent = 'Bu tarayıcıda üç boyutlu görünüm açılamadı. Teknik çizimler aşağıda.'; document.querySelector('.zum').hidden = true; $('resim').hidden = true; }
    }, 30);
  }
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ durum: { ...d, sayfalar } }));
  if (hot?.ready) hot.ready(basla); else basla(hot?.data);
}
