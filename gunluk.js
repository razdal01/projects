/* Değişiklik notları: iki hâl arasındaki farkı okunur satırlara çevirir ve listeyi çizer. Kaydı uygulama.js tutar. */
(function (kok) {
  const sayi = v => v.toLocaleString('tr-TR', { maximumFractionDigits: 2, useGrouping: false }), es = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ESIT = 'eşit', kisa = v => { v = String(v ?? '').replace(/\s*\n\s*/g, '; ').trim(); return v.length > 120 ? v.slice(0, 119) + '…' : v || 'boş'; };
  const GIZLI = new Set(['firmaTel', 'firmaAdres', 'musteriTel', 'musteriAdres']); // içeriği değil, yalnız değiştiği yazılır
  const birim = (k, ad) => /\(cm\)/.test(ad) ? ' cm' : /kg\/m/.test(ad) ? ' kg/m' : /\(kg/.test(ad) ? ' kg' : k === 'teker' ? '' : ' mm';

  /* T: { sayilar: [[anahtar, etiket, , , bölen]], urun, kisi, fiyat, harf, yon, kap, delik } → [{ k, g, ad, e, y }] */
  function fark(a, b, T) {
    const L = [], koy = (k, g, ad, e, y) => { if (e !== y) L.push({ k, g, ad, e, y }); }, oku = (d, k) => k in d.p ? d.p[k] : d[k];
    koy('seri', 'Ayar', 'Profil serisi', kisa(a.bilgi.seri), kisa(b.bilgi.seri));
    for (const [k, ad, , , bol] of T.sayilar) koy(k, k in b.p ? 'Ayar' : 'Ölçü', ad.replace(/ \((cm|mm|kg\/m)\)$/, ''), sayi(oku(a, k) / bol) + birim(k, ad), sayi(oku(b, k) / bol) + birim(k, ad));
    koy('takim', 'Ölçü', 'Balkon adedi', sayi(a.takim), sayi(b.takim));
    const kol = (d, i) => d.kollar.length > 1 ? `${T.harf[i]} kolu, ` : '';
    if (a.kollar.length !== b.kollar.length) {
      const oz = d => d.kollar.map((q, i) => `${T.harf[i]} ${sayi(q.L / 10)} cm, ${q.n} cam`).join('; ') + (d.acilar.length ? `; köşe ${d.acilar.map(x => sayi(x) + '°').join(', ')}` : '');
      koy('sekil', 'Ölçü', 'Balkonun kolları', oz(a), oz(b));
    } else {
      b.kollar.forEach((y, i) => {
        const e = a.kollar[i], on = kol(b, i), al = (k, ad, f) => koy(`k${i}${k}`, 'Ölçü', on + ad, f(e), f(y));
        al('L', 'boy', q => sayi(q.L / 10) + ' cm'); al('n', 'cam sayısı', q => sayi(q.n)); al('yon', 'açılma', q => T.yon[q.yon]);
        if (e.yon === 'iki' && y.yon === 'iki' && e.n === y.n) al('solN', 'sola toplanan kanat', q => sayi(q.solN));
        for (const [u, yan, var_] of [['kapSol', 'sol ucundaki kapak', i > 0], ['kapSag', 'sağ ucundaki kapak', i < b.kollar.length - 1]]) if (var_) al(u, yan, q => T.kap[q[u]][0]);
        for (let j = 0; j < Math.min(e.n, y.n); j++) { const c = T.harf[i] + (j + 1); koy(`k${i}e${j}`, 'Ölçü', c + ' cam eni', e.en[j] ? sayi(e.en[j]) + ' mm' : ESIT, y.en[j] ? sayi(y.en[j]) + ' mm' : ESIT); koy(`k${i}s${j}`, 'Ölçü', c + ' kanadı', e.sabit.includes(j) ? 'sabit' : 'açılır', y.sabit.includes(j) ? 'sabit' : 'açılır'); }
      });
      b.acilar.forEach((y, i) => koy('aci' + i, 'Ölçü', `${T.harf[i]} ile ${T.harf[i + 1]} arası köşe açısı`, sayi(a.acilar[i]) + '°', sayi(y) + '°'));
    }
    const del = q => `${q.kanat} camında, Ø${sayi(q.cap)} mm, soldan ${sayi(q.x)}, alttan ${sayi(q.y)} mm`, dad = q => `${T.delik[q.tur].ad} deliği`;
    if (a.delikler.length === b.delikler.length) b.delikler.forEach((q, i) => koy('delik' + i, 'Ölçü', dad(q), del(a.delikler[i]), del(q)));
    else {
      const kalan = [...a.delikler]; for (const q of b.delikler) { const i = kalan.findIndex(x => es(x, q)); if (i < 0) koy('delik' + b.delikler.indexOf(q), 'Ölçü', dad(q), 'yok', del(q)); else kalan.splice(i, 1); }
      kalan.forEach((q, i) => koy('delsil' + i + Date.now(), 'Ölçü', dad(q), del(q), 'silindi'));
    }
    for (const [B, g] of [[T.urun, 'Ayar'], [T.kisi, 'Bilgi'], [T.fiyat, 'Bilgi']]) for (const [k, ad] of B) if (a.bilgi[k] !== b.bilgi[k]) { if (GIZLI.has(k)) L.push({ k, g, ad, gizli: 1, e: kisa(a.bilgi[k]) === 'boş' ? 'boş' : 'dolu', y: 'değişti' }); else koy(k, g, ad.replace(/[;(].*$/, '').trim(), kisa(a.bilgi[k]), kisa(b.bilgi[k])); }
    return L;
  }
  const camOzeti = R => R.kollar.map(k => `${R.kollar.length > 1 ? k.ad + ' ' : ''}${[...new Set(k.kanatlar.map(q => q.cam))].map(sayi).join('/')}`).join(', ') + ` × ${sayi(R.camH)} mm`;

  const kac = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const gun = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), saat = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const ok = (e, y) => `${kac(e)} <span aria-label="yerine">→</span> <b>${kac(y)}</b>`;
  /* L: en yenisi başta */
  const ciz = L => { let g = ''; return L.map(x => { const y = gun(x.t), bas = y !== g ? `<h3>${y}</h3>` : ''; g = y;
    return `${bas}<div class="gs"><time>${saat(x.t)}</time><div><p><strong>${kac(x.ad)}</strong>${x.not ? `<br>${kac(x.not)}` : x.gizli ? ' değişti' : x.e !== undefined ? `: ${ok(x.e, x.y)}` : x.y ? `: ${kac(x.y)}` : ''}</p>${x.cam ? `<p class="gc">Cam ölçüsü: ${ok(...x.cam)}</p>` : ''}${x.is ? `<p class="gi">İş: ${kac(x.is)}</p>` : ''}</div>${x.not ? `<button type="button" data-notsil="${kac(x.id)}" aria-label="Bu notu sil">Sil</button>` : ''}</div>`; }).join(''); };
  const metin = L => L.map(x => [`${gun(x.t)} ${saat(x.t)}`, x.is || '', x.ad, x.not || (x.gizli ? 'değişti' : x.e !== undefined ? '' : x.y || ''), x.gizli ? '' : x.e || '', x.gizli || x.e === undefined ? '' : x.y, x.cam?.[0] || '', x.cam?.[1] || '']);
  const api = { fark, camOzeti, ciz, metin };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Gunluk = api;
})(typeof self !== 'undefined' ? self : this);
