/* Müşteriye verilecek A4 sayfaları. Kullanıcının yazdığı her metin kac() ile kaçırılır. */
(function () {
  const n = Cizim.sayi, kac = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const nk = (v, k) => v.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k });
  // [3B profil rengi], [cam tonu, koyuluk]
  const RENK = { 'Antrasit': ['#495258'], 'Beyaz': ['#f2f3f1'], 'Siyah': ['#1c1e20'], 'Gümüş (mat eloksal)': ['#b9bdbf'], 'Kahverengi': ['#54392b'], 'Bronz': ['#7a6147'], 'Altın meşe': ['#a8692f'], 'Krem': ['#e9dfc4'], 'Ham alüminyum': ['#a9aeb0'], 'Gri (RAL 7040)': ['#8f979b'], 'Koyu yeşil (RAL 6005)': ['#1f4238'], 'Bordo (RAL 3005)': ['#5a1f28'], 'Ceviz': ['#5f3d26'], 'Özel renk': [null] };
  const KAPAK = { 'Siyah': '#1b1d1f', 'Gri': '#8a9194', 'Beyaz': '#eceeec' };
  const CAM = { 'Şeffaf': ['#bfe0d6', .085], 'Füme': ['#3c4144', .42], 'Bronz': ['#7a5636', .36], 'Yeşil': ['#4f9a7c', .3], 'Mavi': ['#4a83ad', .3], 'Buzlu': ['#eef4f3', .72] };
  const SAYFA = [['ozet', 'Müşteri sayfası'], ['cam', 'Cam ölçüleri'], ['kesim', 'Kesim ölçüleri'], ['cizim', 'Teknik çizim']];

  const renk = b => b.renk === 'Özel renk' ? { ad: b.renkAd.trim() || 'Özel renk', kod: /^#[0-9a-f]{6}$/i.test(b.renkKod) ? b.renkKod : '#495258' } : { ad: b.renk, kod: RENK[b.renk][0] };
  const camAdi = (p, b) => { const t = (p.cam - p.bosluk) / 2, c = b.camTip.toLocaleLowerCase('tr'); return p.bosluk ? `${n(p.cam)} mm ${c} ısıcam (${n(t)}+${n(p.bosluk)}+${n(t)})` : `${n(p.cam)} mm ${c} cam`; };
  const sekil = R => { const a = R.acilar, dik = a.every(q => q === 90); return ['Düz', dik ? 'L' : 'Açılı köşeli', dik ? 'U' : 'Cumba'][a.length] || `${a.length + 1} cepheli ${dik ? '' : 'cumba '}`.trim(); };
  /* Art arda aynı boylar: 100, 5 adet 200, 100 */
  const boylar = R => { const l = []; R.kollar.forEach(k => { const s = l.at(-1); if (s && s[0] === k.L) s[1]++; else l.push([k.L, 1]); }); return l.map(([v, a]) => (a > 1 ? a + ' adet ' : '') + n(v / 10)).join(', '); };
  const olcu = R => R.kollar.length > 4 ? `${boylar(R)} cm; yükseklik ${n(R.h / 10)} cm` : [...R.kollar.map(k => k.L), R.h].map(v => n(v / 10)).join(' × ') + ' cm';
  /* B1, B2, B3 yerine B1–B3 */
  const kodlar = l => { const o = []; l.forEach(k => { const h = k[0], no = +k.slice(1), s = o.at(-1); if (s && s[0] === h && s[2] === no - 1) s[2] = no; else o.push([h, no, no]); }); return o.map(([h, a, b]) => b - a > 1 ? `${h}${a}–${h}${b}` : b > a ? `${h}${a}, ${h}${b}` : h + a).join(', '); };
  const sayiOku = t => { t = t.replace(/tl|₺|\s/gi, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); return /^\d+(\.\d+)?$/.test(t) ? +t : NaN; };
  /* Ek kalemler: her satır "açıklama = tutar" */
  const ekKalem = b => (b.ekler || '').split('\n').map(l => { const i = l.lastIndexOf('='); return i < 1 ? null : [l.slice(0, i).trim(), sayiOku(l.slice(i + 1))]; }).filter(q => q && q[0] && q[1] > 0);

  const satirla = R => { const l = []; let t = 1e9; R.kollar.forEach((k, i) => { if (t + k.L > 6500) { l.push([i, i]); t = k.L; } else { l.at(-1)[1] = i; t += k.L; } }); return l; };

  function fiyat(R, b) {
    const m = parseFloat(b.m2), ek = ekKalem(b); if (!(m > 0) && !ek.length) return null;
    const satir = m > 0 ? [[`Cam balkon, ${R.takim > 1 ? R.takim + ' adet, toplam ' : ''}${nk(R.sistemM2, 2)} m² × ${nk(m, 2)} TL`, R.sistemM2 * m]] : [], d = parseFloat(b.delikF);
    if (d > 0 && R.delikler.length) satir.push([`Cam deliği, ${R.delikler.length * R.takim} × ${nk(d, 2)} TL`, R.delikler.length * R.takim * d]);
    satir.push(...ek.map(q => [kac(q[0]), q[1]]));
    const kurus = v => Math.round(v * 100) / 100; satir.forEach(q => q[1] = kurus(q[1]));
    let t = satir.reduce((s, q) => s + q[1], 0); const i = parseFloat(b.iskonto), k = parseFloat(b.kdv);
    if (i > 0) { const v = kurus(t * i / 100); satir.push([`İskonto %${n(i)}`, -v]); t -= v; }
    if (k > 0) { const v = kurus(t * k / 100); satir.push([`KDV %${n(k)}`, v]); t += v; }
    return { satir, toplam: kurus(t) };
  }

  function yap(R, b, secili, foto) {
    const p = R.p, cm = v => n(v / 10) + ' cm', t = b.tarih ? b.tarih.split('-').reverse().join('.') : new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const camAd = camAdi(p, b), rk = renk(b), N = R.kollar.length, dl = l => `<dl>${l.filter(q => q[1]).map(([a, v]) => `<div><dt>${a}</dt><dd>${kac(v)}</dd></div>`).join('')}</dl>`;
    const bas = `<div class="bas"><div><b>${kac(b.firma) || 'Cam balkon'}</b>${[b.firmaTel, b.firmaAdres].filter(Boolean).map(kac).join('<br>')}</div><div>${b.no ? 'Teklif no: ' + kac(b.no) + '<br>' : ''}${kac(t)}${b.musteri ? '<br>Müşteri: ' + kac(b.musteri) : ''}</div></div>`;
    const kunye = `<p>${[b.seri, rk.ad.toLocaleLowerCase('tr') + ' profil', camAd].filter(Boolean).map(kac).join(', ')}. ${sekil(R)} balkon, ${olcu(R)}.${R.takim > 1 ? ` <b>${R.takim} adet balkon; miktarlar hepsinin toplamıdır.</b>` : ''}</p>`;
    const sayfa = (ic, alt) => `<section class="sayfa">${bas}${ic}${alt ? `<p class="alt">${alt}</p>` : ''}</section>`;
    const tur = d => `${d.tur === 'menfez' ? 'Menfez' : 'Kombi'} Ø ${n(d.cap)}`, f = fiyat(R, b), cik = {};

    cik.ozet = () => sayfa(`<h2>Cam balkon teklifi</h2>${foto ? `<div class="foto${f && (f.satir.length > 3 || b.notlar) ? ' kisa' : ''}"><img src="${foto[0]}" alt="Dıştan görünüm"><img src="${foto[1]}" alt="İçten görünüm"></div>` : ''}
      <div class="kutu"><div><h3>Müşteri</h3>${dl([['Ad', b.musteri || ' '], ['Telefon', b.musteriTel || ' '], ['Adres', b.musteriAdres || ' '], ['Teslim süresi', b.teslim]])}
      <h3>Ölçüler</h3>${dl([['Şekil', sekil(R)], ...(R.takim > 1 ? [['Adet', R.takim + ' balkon']] : []), ...(N > 2 ? [['Kollar, soldan sağa', boylar(R) + ' cm']] : R.kollar.map(k => [N > 1 ? k.ad + ' kolu' : 'En', cm(k.L)])), ...(N > 1 ? [['Köşe açısı', new Set(R.acilar).size === 1 && N > 2 ? `${N - 1} köşe, ${n(R.acilar[0])}°` : R.acilar.map(a => n(a) + '°').join(', ')]] : []), ['Yükseklik', cm(R.h)], ['Toplam alan', nk(R.sistemM2, 2) + ' m²']])}</div>
      <div><h3>Ürün</h3>${dl([['Seri', b.seri], ['Profil rengi', rk.ad], ['Cam', camAd], ['Cam işlemi', b.islem], ['Kanat', N > 1 && N < 5 ? R.kollar.map(k => `${k.ad}: ${k.n}`).join(', ') : `${R.adet} adet`], ['Açılma', R.oynar === R.adet ? 'İçeri katlanır, hepsi açılır' : R.oynar ? `${R.oynar} kanat açılır, ${R.adet - R.oynar} kanat sabit` : 'Sabit, açılmaz'],  ['Cam delikleri', R.delikler.map(tur).join(', ')]])}</div></div>
      ${f ? `<h3>Fiyat</h3><table class="sik"><tbody>${f.satir.map(([a, v]) => `<tr><td>${a}<td class="s">${v < 0 ? '−' : ''}${nk(Math.abs(v), 2)} TL</tr>`).join('')}</tbody><tfoot><tr class="topl"><td>Toplam<td class="s">${nk(f.toplam, 2)} TL</tr></tfoot></table>` : ''}
      ${b.notlar ? `<h3>Not</h3><p class="notlar">${kac(b.notlar)}</p>` : ''}<div class="imza"><span>Firma yetkilisi</span><span>Müşteri</span></div>`, 'Görsel temsilidir. Kesin ölçü yerinde alınır.');

    cik.cam = () => {
      const g = new Map();                                   // aynı ölçüdeki deliksiz camlar tek satır
      R.camlar.forEach(c => { const a = c.delikler.length ? c.kod : c.g + 'x' + c.y, q = g.get(a); if (q) { q.kod.push(c.kod); q.m2 += c.m2; } else g.set(a, { ...c, kod: [c.kod] }); });
      return sayfa(`<h2>Cam ölçüleri</h2>${kunye}<table class="buyuk" style="margin-top:14px"><thead><tr><th>Kanat<th class="s">En (mm)<th class="s">Boy (mm)<th class="s">Adet<th class="s">m²</tr></thead><tbody>${[...g.values()].map(c => `<tr><td>${kodlar(c.kod)}<td class="s"><b>${n(c.g)}</b><td class="s"><b>${n(c.y)}</b><td class="s">${c.kod.length * R.takim}<td class="s">${nk(c.m2 * R.takim, 2)}</tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Toplam<td class="s">${R.adet * R.takim}<td class="s">${nk(R.camM2, 2)}</tr></tfoot></table>
      <p style="margin-top:12px">${kac([camAd, b.islem].filter(Boolean).join(', '))}. Toplam ağırlık yaklaşık ${nk(R.kg, 0)} kg.</p>
      ${R.delikler.length ? `<h3>Delikler</h3><table><thead><tr><th>Cam<th>Delik<th class="s">Sol kenardan<th class="s">Alt kenardan</tr></thead><tbody>${R.delikler.map(d => `<tr><td>${d.kanat}<td>${tur(d)} mm<td class="s">${n(d.x)} mm<td class="s">${n(d.y)} mm</tr>`).join('')}</tbody></table><p style="margin:8px 0 14px">Ölçüler delik merkezine, içeriden bakışa göredir. Delikler temperden önce açılır.</p><div class="dcl">${Cizim.delikli(R)}</div>` : ''}`, 'Kollar ve kanatlar içeriden bakışta soldan sağa sayılır: A kolu en solda, A1 onun en solundaki kanattır.');
    };

    cik.kesim = () => {
      const kodVar = R.profiller.some(q => q.kod);
      return sayfa(`<h2>Kesim ölçüleri</h2>${kunye}<h3>Profil</h3><table class="${R.profiller.reduce((t, q) => t + q.parcalar.length, 0) > 7 ? 'orta' : 'buyuk'}"><thead><tr>${kodVar ? '<th>Kod' : ''}<th>Profil<th class="s">Boy (mm)<th class="s">Adet<th>Kesim<th class="s">Stok boy</tr></thead><tbody>${R.profiller.flatMap(q => q.parcalar.map((c, i) => `<tr>${kodVar ? `<td>${kac(q.kod)}` : ''}<td>${q.ad}<td class="s"><b>${n(c.boy)}</b><td class="s">${c.adet}<td style="font-size:14px">${c.kesim}<td class="s">${i ? '' : q.stok}</tr>`)).join('')}</tbody></table>
      <p style="margin-top:6px">Gönyeli parçada boy dış kenardır. Stok boy: kasa ve baza ${n(p.stok)} mm, yan kasa ${n(p.stokYan)} mm; testere payı ${n(p.testere)} mm. Profil ağırlığı yaklaşık ${nk(R.profilKg, 1)} kg.</p>
      <h3>Aksesuar</h3><table class="aks${R.aksesuar.length > 14 ? ' kucuk' : ''}"><tbody>${R.aksesuar.map(q => `<tr><td>${kac(q.ad)}<td style="white-space:nowrap">${n(q.miktar)} ${q.birim}<td>${kac(q.not)}</tr>`).join('')}</tbody></table>`, 'Kesimden önce boyları profil üreticisinin tablosuyla karşılaştırın.');
    };
    cik.cizim = () => sayfa(`<h2>Teknik çizim</h2><p>Ölçüler mm.</p><h3>İçten görünüş</h3>${satirla(R).map((a, i, l) => `<div class="grn${l.length > 1 ? ' cok' : ''}">${Cizim.gorunus(R, a)}</div>`).join('')}<h3>Plan</h3><div class="pln">${Cizim.plan(R)}</div>`);
    return SAYFA.filter(q => secili.includes(q[0])).map(q => cik[q[0]]()).join('');
  }
  window.Cikti = { KAPAK, renk, camAdi, sekil, olcu, RENK, CAM, SAYFA, yap, kac, fiyat };
})();
