/* Müşteriye verilecek A4 sayfaları. Kullanıcının yazdığı her metin kac() ile kaçırılır. */
(function () {
  const n = Cizim.sayi, kac = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const nk = (v, k) => v.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k });
  // [3B profil rengi], [cam tonu, koyuluk]
  const RENK = { 'Antrasit': ['#495258'], 'Beyaz': ['#f2f3f1'], 'Siyah': ['#1c1e20'], 'Gümüş (mat eloksal)': ['#b9bdbf'], 'Kahverengi': ['#54392b'], 'Bronz': ['#7a6147'], 'Altın meşe': ['#a8692f'], 'Krem': ['#e9dfc4'] };
  const CAM = { 'Şeffaf': ['#bfe0d6', .085], 'Füme': ['#3c4144', .42], 'Bronz': ['#7a5636', .36], 'Yeşil': ['#4f9a7c', .3], 'Mavi': ['#4a83ad', .3], 'Buzlu': ['#eef4f3', .72] };
  const SAYFA = [['ozet', 'Müşteri sayfası'], ['cam', 'Cam ölçüleri'], ['kesim', 'Kesim ölçüleri'], ['cizim', 'Teknik çizim']];

  function fiyat(R, b) {
    const m = parseFloat(b.m2); if (!(m > 0)) return null;
    const satir = [[`Cam balkon, ${nk(R.sistemM2, 2)} m² × ${nk(m, 2)} TL`, R.sistemM2 * m]], d = parseFloat(b.delikF);
    if (d > 0 && R.delikler.length) satir.push([`Cam deliği, ${R.delikler.length} × ${nk(d, 2)} TL`, R.delikler.length * d]);
    const kurus = v => Math.round(v * 100) / 100; satir.forEach(q => q[1] = kurus(q[1]));
    let t = satir.reduce((s, q) => s + q[1], 0); const i = parseFloat(b.iskonto), k = parseFloat(b.kdv);
    if (i > 0) { const v = kurus(t * i / 100); satir.push([`İskonto %${n(i)}`, -v]); t -= v; }
    if (k > 0) { const v = kurus(t * k / 100); satir.push([`KDV %${n(k)}`, v]); t += v; }
    return { satir, toplam: kurus(t) };
  }

  function yap(R, b, secili, foto) {
    const p = R.p, cm = v => n(v / 10) + ' cm', t = b.tarih ? b.tarih.split('-').reverse().join('.') : new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const camAd = `${n(p.cam)} mm ${b.camTip.toLocaleLowerCase('tr')} cam`, dl = l => `<dl>${l.filter(q => q[1]).map(([a, v]) => `<div><dt>${a}</dt><dd>${kac(v)}</dd></div>`).join('')}</dl>`;
    const bas = `<div class="bas"><div><b>${kac(b.firma) || 'Cam balkon'}</b>${[b.firmaTel, b.firmaAdres].filter(Boolean).map(kac).join('<br>')}</div><div>${b.no ? 'Teklif no: ' + kac(b.no) + '<br>' : ''}${kac(t)}${b.musteri ? '<br>Müşteri: ' + kac(b.musteri) : ''}</div></div>`;
    const kunye = `<p>${[b.seri, b.renk.toLocaleLowerCase('tr') + ' profil', camAd].filter(Boolean).map(kac).join(', ')}. L balkon ${n(p.a / 10)} × ${n(p.b / 10)} × ${n(p.h / 10)} cm.</p>`;
    const sayfa = (ic, alt) => `<section class="sayfa">${bas}${ic}${alt ? `<p class="alt">${alt}</p>` : ''}</section>`;
    const tur = d => `${d.tur === 'menfez' ? 'Menfez' : 'Kombi'} Ø ${n(d.cap)}`, f = fiyat(R, b), cik = {};

    cik.ozet = () => sayfa(`<h2>Cam balkon teklifi</h2>${foto ? `<div class="foto"><img src="${foto[0]}" alt="Dıştan görünüm"><img src="${foto[1]}" alt="İçten görünüm"></div>` : ''}
      <div class="kutu"><div><h3>Müşteri</h3>${dl([['Ad', b.musteri || ' '], ['Telefon', b.musteriTel || ' '], ['Adres', b.musteriAdres || ' '], ['Teslim süresi', b.teslim]])}
      <h3>Ölçüler</h3>${dl([['Sol kol', cm(p.a)], ['Sağ kol', cm(p.b)], ['Yükseklik', cm(p.h)], ['Toplam alan', nk(R.sistemM2, 2) + ' m²']])}</div>
      <div><h3>Ürün</h3>${dl([['Seri', b.seri], ['Profil rengi', b.renk], ['Cam', camAd], ['Cam işlemi', b.islem], ['Kanat', `Solda ${p.na}, sağda ${p.nb}`], ['Açılma', R.A.oynar === R.A.n && R.B.oynar === R.B.n ? 'İçeri katlanır, iki duvarda toplanır' : `Açılan kanat: solda ${R.A.oynar}, sağda ${R.B.oynar}`], ['Cam delikleri', R.delikler.map(tur).join(', ')]])}</div></div>
      ${f ? `<h3>Fiyat</h3><table class="sik"><tbody>${f.satir.map(([a, v]) => `<tr><td>${a}<td class="s">${v < 0 ? '−' : ''}${nk(Math.abs(v), 2)} TL</tr>`).join('')}</tbody><tfoot><tr class="topl"><td>Toplam<td class="s">${nk(f.toplam, 2)} TL</tr></tfoot></table>` : ''}
      ${b.notlar ? `<h3>Not</h3><p class="notlar">${kac(b.notlar)}</p>` : ''}<div class="imza"><span>Firma yetkilisi</span><span>Müşteri</span></div>`, 'Görsel temsilidir. Kesin ölçü yerinde alınır.');

    cik.cam = () => {
      const g = new Map();                                   // aynı ölçüdeki deliksiz camlar tek satır
      R.camlar.forEach(c => { const a = c.delikler.length ? c.kod : c.g + 'x' + c.y, q = g.get(a); if (q) { q.kod.push(c.kod); q.m2 += c.m2; } else g.set(a, { ...c, kod: [c.kod] }); });
      return sayfa(`<h2>Cam ölçüleri</h2>${kunye}<table class="buyuk" style="margin-top:14px"><thead><tr><th>Kanat<th class="s">En (mm)<th class="s">Boy (mm)<th class="s">Adet<th class="s">m²</tr></thead><tbody>${[...g.values()].map(c => `<tr><td>${c.kod.join(', ')}<td class="s"><b>${n(c.g)}</b><td class="s"><b>${n(c.y)}</b><td class="s">${c.kod.length}<td class="s">${nk(c.m2, 2)}</tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Toplam<td class="s">${R.adet}<td class="s">${nk(R.camM2, 2)}</tr></tfoot></table>
      <p style="margin-top:12px">${kac([camAd, b.islem].filter(Boolean).join(', '))}. Toplam ağırlık yaklaşık ${nk(R.kg, 0)} kg.</p>
      ${R.delikler.length ? `<h3>Delikler</h3><table><thead><tr><th>Cam<th>Delik<th class="s">Sol kenardan<th class="s">Alt kenardan</tr></thead><tbody>${R.delikler.map(d => `<tr><td>${d.kanat}<td>${tur(d)} mm<td class="s">${n(d.x)} mm<td class="s">${n(d.y)} mm</tr>`).join('')}</tbody></table><p style="margin:8px 0 14px">Ölçüler delik merkezine, içeriden bakışa göredir. Delikler temperden önce açılır.</p><div class="dcl">${Cizim.delikli(R)}</div>` : ''}`, 'A sol kol, B sağ koldur; 1 numara duvar dibindeki kanattır.');
    };

    cik.kesim = () => {
      const kod = a => a.includes('kasa') ? b.kKasa : a.includes('baza') ? b.kBaza : b.kYan, kodVar = b.kKasa || b.kBaza || b.kYan;
      return sayfa(`<h2>Kesim ölçüleri</h2>${kunye}<h3>Profil</h3><table class="buyuk"><thead><tr>${kodVar ? '<th>Kod' : ''}<th>Profil<th class="s">Boy (mm)<th class="s">Adet<th>Kesim<th class="s">Stok boy</tr></thead><tbody>${R.profiller.flatMap(q => q.parcalar.map((c, i) => `<tr>${kodVar ? `<td>${kac(kod(q.ad))}` : ''}<td>${q.ad}<td class="s"><b>${n(c.boy)}</b><td class="s">${c.adet}<td style="font-size:14px">${q.kesim}<td class="s">${i ? '' : q.stok}</tr>`)).join('')}</tbody></table>
      <p style="margin-top:6px">Gönyeli parçada boy dış kenardır. Stok boy: kasa ve baza ${n(p.stok)} mm, yan profil ${n(p.stokYan)} mm; testere payı ${n(p.testere)} mm.</p>
      <h3>Aksesuar</h3><table><tbody>${R.aksesuar.map(q => `<tr style="font-size:13px"><td style="padding-block:4px">${q.ad}<td style="padding-block:4px;white-space:nowrap">${n(q.miktar)} ${q.birim}<td style="padding-block:4px">${q.not}</tr>`).join('')}</tbody></table>`, 'Kesimden önce boyları profil üreticisinin tablosuyla karşılaştırın.');
    };
    cik.cizim = () => sayfa(`<h2>Teknik çizim</h2><p>Ölçüler mm.</p><h3>İçten görünüş</h3>${Cizim.gorunus(R)}<h3>Plan</h3><div style="width:98mm;margin:auto">${Cizim.plan(R)}</div>`);
    return SAYFA.filter(q => secili.includes(q[0])).map(q => cik[q[0]]()).join('');
  }
  window.Cikti = { RENK, CAM, SAYFA, yap, kac, fiyat };
})();
