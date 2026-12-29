{
  const $ = i => document.getElementById(i), V = Hesap.VARSAYILAN, n = Cizim.sayi, ANAHTAR = 'cam-balkon-v1';
  const nk = (v, k) => v.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k });
  // [anahtar, etiket, en az, en çok, bölen]: ana ölçüler cm, paylar mm girilir
  const ANA = [['a', 'A kolu, sol (cm)', 60, 600, 10], ['b', 'B kolu, sağ (cm)', 60, 600, 10], ['h', 'Yükseklik (cm)', 100, 300, 10], ['na', 'A kolunda kanat', 1, 10, 1], ['nb', 'B kolunda kanat', 1, 10, 1], ['parapet', 'Parapet, görsel için (cm)', 0, 130, 10]];
  const PAY = [['duvarPayi', 'Duvar montaj payı', 0, 40, 1], ['tavanPayi', 'Tavan montaj payı', 0, 40, 1], ['kasaG', 'Kasa genişliği', 45, 90, 1], ['altKasa', 'Alt kasa yüksekliği', 35, 100, 1], ['ustKasa', 'Üst kasa yüksekliği', 35, 100, 1], ['yan', 'Yan profil', 5, 60, 1], ['bazaG', 'Baza genişliği', 20, 40, 1], ['bazaH', 'Baza yüksekliği', 30, 80, 1], ['camGir', 'Camın bazaya girişi', 8, 25, 1], ['kasaBosluk', 'Baza ile kasa arası', 0, 20, 1], ['kanatAra', 'Kanat arası', 0, 12, 1], ['koseBosluk', 'Köşe payı', 14, 40, 1]];
  const HEP = [...ANA, ...PAY], tamsayi = new Set(['na', 'nb']);
  const alan = ([k, ad, mn, mx, b]) => `<label class="a" for="g-${k}">${ad}<input id="g-${k}" type="number" inputmode="decimal" min="${mn}" max="${mx}" step="${tamsayi.has(k) ? 1 : b === 10 ? .1 : .5}"></label>`;
  $('ana').innerHTML = ANA.map(alan).join(''); $('pay').innerHTML = PAY.map(alan).join('');

  let deger = { ...V }, delikler = [], R, sahne = null;
  const doldur = () => HEP.forEach(([k, , , , b]) => { const e = $('g-' + k); e.value = deger[k] / b; e.removeAttribute('aria-invalid'); });
  const gecerli = o => { const y = { ...V }; if (o && typeof o === 'object') HEP.forEach(([k, , mn, mx, b]) => { const v = o[k]; if (typeof v === 'number' && v >= mn * b && v <= mx * b && (!tamsayi.has(k) || Number.isInteger(v))) y[k] = v; }); return y; };

  /* Cam delikleri: her satır bir delik, değerler mm */
  const ALAN = [['cap', 'Delik çapı', 20, 300], ['x', 'Sol kenardan', 10, 5000], ['y', 'Alt kenardan', 10, 5000]];
  const kanatVar = () => [...Array.from({ length: deger.na }, (_, i) => 'A' + (i + 1)), ...Array.from({ length: deger.nb }, (_, i) => 'B' + (i + 1))];
  const gecerliDelik = l => (Array.isArray(l) ? l : []).filter(d => d && Object.hasOwn(Hesap.DELIK, d.tur) && /^[AB]([1-9]|10)$/.test(d.kanat) && ALAN.every(([k, , mn, mx]) => typeof d[k] === 'number' && d[k] >= mn && d[k] <= mx)).map(({ tur, kanat, cap, x, y }) => ({ tur, kanat, cap, x, y }));
  function delikFormu() {
    const kv = kanatVar();
    $('delikler').innerHTML = delikler.map((d, i) => `<div class="dsatir" data-i="${i}"><strong>${Hesap.DELIK[d.tur].ad}</strong>
      <label class="a" for="d${i}-kanat">Kanat<select id="d${i}-kanat" data-k="kanat">${[...new Set([...kv, d.kanat])].map(k => `<option value="${k}"${k === d.kanat ? ' selected' : ''}>${k}${kv.includes(k) ? '' : ' (yok)'}</option>`).join('')}</select></label>
      ${ALAN.map(([k, ad, mn, mx]) => `<label class="a" for="d${i}-${k}">${ad}<input id="d${i}-${k}" data-k="${k}" type="number" inputmode="decimal" min="${mn}" max="${mx}" step="1" value="${d[k]}"></label>`).join('')}
      <button type="button" data-sil="${i}" aria-label="${Hesap.DELIK[d.tur].ad} deliğini sil">Sil</button></div>`).join('');
  }
  function delikEkle(tur) {                                    // köşe kanadının üst kısmı; doluysa aşağı kaydır
    const kol = tur === 'kombi' ? 'A' : 'B', cap = Hesap.DELIK[tur].cap, kanat = kol + deger['n' + kol.toLowerCase()], x = Math.round(R[kol].cam / 2);
    let y = Math.max(200, R.camH - 260);
    while (y > 400 && delikler.some(d => d.kanat === kanat && Math.abs(d.y - y) < (d.cap + cap) / 2 + 60)) y -= 50;
    delikler.push({ tur, kanat, cap, x, y }); delikFormu(); yaz(); sakla(); $(`d${delikler.length - 1}-kanat`).focus();
  }

  function yaz() {
    R = Hesap.hesapla(deger, delikler); const p = R.p, cm = v => n(v / 10);
    document.querySelector('h1').textContent = `L cam balkon, ${cm(p.a)} × ${cm(p.b)} × ${cm(p.h)} cm`;
    $('alt').textContent = `Fırtına serisi, antrasit profil, 8 mm şeffaf cam, ${p.na === p.nb ? `kol başına ${p.na}` : `A kolunda ${p.na}, B kolunda ${p.nb}`} katlanır kanat`;
    const camEn = R.A.cam === R.B.cam ? n(R.A.cam) : `${n(R.A.cam)} / ${n(R.B.cam)}`;
    $('ozet').innerHTML = [['Cam ölçüsü', `${camEn} × ${n(R.camH)} mm`, `${R.adet} kanat`], ['Net cam alanı', nk(R.camM2, 2) + ' m²', `Dıştan dışa sistem alanı ${nk(R.sistemM2, 2)} m²`], ['Toplam cam ağırlığı', nk(R.kg, 0) + ' kg', `En ağır kanat ${nk(Math.max(...R.camlar.map(c => c.kg)), 1)} kg`], ['Toplanma yeri', '≈ ' + n(R.toplanma / 10) + ' cm', `Duvar dibinde kapladığı en; ${cm(R.uzanma)} cm içeri uzanır`]].map(q => q[0] === 'Toplanma yeri' && !R.toplanma ? ['Toplanma yeri', 'Yok', 'Bütün kanatlar sabit'] : q).map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}<small>${c}</small></dd></div>`).join('');
    $('uyari').textContent = R.uyari.join(' ');
    $('c-gorunus').innerHTML = Cizim.gorunus(R); $('c-plan').innerHTML = Cizim.plan(R); $('c-delik').innerHTML = Cizim.delikli(R); $('c-delik').hidden = !R.delikler.length; $('tasma').textContent = n((p.bazaG - p.cam) / 2); $('c-kesit').innerHTML = Cizim.dusKesit(R); $('c-kose').innerHTML = Cizim.kose(R);
    $('t-cam').innerHTML = R.camlar.map(c => `<tr><td>${c.kod}<td class="s"><b>${n(c.g)}</b><td class="s"><b>${n(c.y)}</b><td class="s">${nk(c.m2, 3)}<td class="s">${nk(c.kg, 1)}<td>${c.delikler.map(d => `${d.tur === 'menfez' ? 'Menfez' : 'Kombi'} Ø${n(d.cap)}`).join('<br>') || '–'}</tr>`).join('');
    $('f-cam').innerHTML = `<tr><td colspan="3">${R.adet} cam, toplam<td class="s">${nk(R.camM2, 2)}<td class="s">${nk(R.kg, 1)}</tr>`;
    const td = (l, v, c = '') => `<td data-l="${l}" class="${c}">${v}`;
    $('t-pro').innerHTML = R.profiller.flatMap(q => q.parcalar.map((b, i) => `<tr>${td('Profil', q.ad)}${td('Boy', n(b.boy) + ' mm', 'boy')}${td('Adet', b.adet)}${td('Kesim', q.kesim)}${td('6 m boy', i ? 'üsttekiyle birlikte' : q.stok)}</tr>`)).join('');
    $('t-aks').innerHTML = R.aksesuar.map(q => `<tr>${td('Malzeme', q.ad)}${td('Miktar', n(q.miktar) + ' ' + q.birim)}${td('Yer ve boy', q.not)}</tr>`).join('');
    const satir = d => d.map(([a, b], i) => `<li><span>${a}</span><b>${i === 0 || i === d.length - 1 ? '' : b < 0 ? '− ' : '+ '}${n(Math.abs(b))} mm</b></li>`).join('');
    $('h-boy').innerHTML = satir([['Net yükseklik', p.h], ['Tavan montaj payı', -p.tavanPayi], ['Alt ve üst kasa', -(p.altKasa + p.ustKasa)], ['Baza ile kasa arası, 2 yer', -2 * p.kasaBosluk], ['Alt ve üst baza', -2 * p.bazaH], ['Camın bazalara girişi', 2 * p.camGir], ['Cam boyu', R.camH]]);
    const k = R.A, ek = [['A kolu, dıştan dışa', p.a], ['Duvar montaj payı', -p.duvarPayi], ['Yan profil', -p.yan], ['Köşe ekseni ve köşe payı', -(p.kasaG / 2 + p.koseBosluk)], [`Kanat araları, ${k.n - 1} yer`, -(k.n - 1) * p.kanatAra], [`Kalan ÷ ${k.n} = cam eni`, k.cam]];
    $('h-en').innerHTML = satir(ek) + (p.a !== p.b || p.na !== p.nb ? `<li><span>B kolunda aynı hesapla cam eni</span><b>${n(R.B.cam)} mm</b></li>` : '');
    const pr = p.h - R.camH; $('zincir').innerHTML = [[p.altKasa + p.kasaBosluk + p.bazaH - p.camGir, ''], [R.camH, 'c'], [pr - (p.altKasa + p.kasaBosluk + p.bazaH - p.camGir), '']].map(([w, c]) => `<i class="${c}" style="width:${w / p.h * 100}%"></i>`).join('');
    $('yer').textContent = `yaklaşık ${n(Math.ceil(R.uzanma / 10))} cm`;
    if (sahne) sahne.kur(R);
  }

  const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ ...deger, delikler })); } catch {} };
  let bek;
  $('form').addEventListener('input', e => {
    const t = HEP.find(q => 'g-' + q[0] === e.target.id); if (!t) return;
    const [k, ad, mn, mx, b] = t, v = parseFloat(e.target.value), ok = v >= mn && v <= mx && (!tamsayi.has(k) || Number.isInteger(v));
    e.target.setAttribute('aria-invalid', !ok);
    if (!ok) { $('uyari').textContent = `${ad}: ${n(mn)} ile ${n(mx)} arasında bir değer yazın.`; return; }
    deger[k] = Math.round(v * b * 10) / 10; clearTimeout(bek); bek = setTimeout(() => { if (k === 'na' || k === 'nb') delikFormu(); yaz(); sakla(); }, 180);
  });
  $('delikler').addEventListener('input', e => {
    const k = e.target.dataset.k, i = e.target.closest('.dsatir')?.dataset.i; if (!k) return;
    if (k === 'kanat') delikler[i].kanat = e.target.value;
    else {
      const [, ad, mn, mx] = ALAN.find(q => q[0] === k), v = parseFloat(e.target.value), ok = v >= mn && v <= mx; e.target.setAttribute('aria-invalid', !ok);
      if (!ok) { $('uyari').textContent = `${ad}: ${n(mn)} ile ${n(mx)} mm arasında bir değer yazın.`; return; }
      delikler[i][k] = v;
    }
    clearTimeout(bek); bek = setTimeout(() => { yaz(); sakla(); }, 180);
  });
  $('delikler').addEventListener('click', e => { const i = e.target.dataset.sil; if (i === undefined) return; delikler.splice(i, 1); delikFormu(); yaz(); sakla(); $('ekle-menfez').focus(); });
  $('ekle-menfez').onclick = () => delikEkle('menfez'); $('ekle-kombi').onclick = () => delikEkle('kombi');
  $('form').addEventListener('submit', e => e.preventDefault());
  $('sifirla').onclick = () => { deger = { ...V }; doldur(); delikFormu(); yaz(); sakla(); };

  /* 3B kumandalar */
  const GORUNUM = [['dis', 'Dıştan'], ['ic', 'İçten'], ['kose', 'Köşe'], ['ray', 'Duvar dibi'], ['ustten', 'Üstten']], gk = document.querySelector('.gorunum');
  gk.innerHTML = GORUNUM.map(([k, a], i) => `<button type="button" data-g="${k}" aria-pressed="${!i}">${a}</button>`).join('');
  const sec = g => { gk.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g)); sahne?.git(g); };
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
  if (claudede) { for (const i of ['resim', 'csv']) $(i).hidden = true; window.claude.use('downloads').then(d => { iner = d; if (d) for (const i of ['resim', 'csv']) $(i).hidden = i === 'resim' && !sahne; }).catch(() => {}); }
  async function indir(ad, veri) {
    try {
      if (claudede) { await iner.save({ filename: ad, data: veri }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(veri); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch { $('durum').textContent = 'Dosya indirilemedi.'; }
  }
  const liste = () => [['Tür', 'Parça', 'En (mm)', 'Boy (mm)', 'Miktar', 'Birim', 'Not'],
    ...R.camlar.map(c => ['Cam', c.kod, c.g, c.y, 1, 'adet', '8 mm şeffaf temperli, rodajlı']),
    ...R.delikler.map(d => ['Delik', `${d.kanat} ${d.ad}`, '', '', 1, 'adet', `Ø ${n(d.cap)} mm; merkez içeriden bakışta sol kenardan ${n(d.x)} mm, alt kenardan ${n(d.y)} mm; temperden önce delinir`]),
    ...R.profiller.flatMap(q => q.parcalar.map(b => ['Profil', q.ad, '', b.boy, b.adet, 'adet', 'Antrasit; ' + q.kesim])),
    ...R.aksesuar.map(q => ['Aksesuar', q.ad, '', '', q.miktar, q.birim, q.not]),
    ['Not', 'Profil payları yaklaşıktır; üretimden önce seri kataloğuyla doğrulayın.', '', '', '', '', '']];
  const hucre = v => typeof v === 'number' ? String(v).replace('.', ',') : v;
  $('csv').onclick = () => indir('cam-balkon-kesim-listesi.csv', new Blob(['\ufeff' + liste().map(s => s.map(v => `"${String(hucre(v)).replace(/"/g, '""')}"`).join(';')).join('\r\n')], { type: 'text/csv' }));
  $('kopya').onclick = async () => { try { await navigator.clipboard.writeText(liste().map(s => s.map(hucre).join('\t')).join('\n')); $('durum').textContent = 'Liste kopyalandı.'; } catch { $('durum').textContent = 'Kopyalanamadı.'; } };
  $('resim').onclick = async () => sahne && indir('cam-balkon.png', await sahne.resim());

  function basla(d) {
    let kayit = d?.deger && { ...d.deger, delikler: d.delikler }; if (!kayit) try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)); } catch {}
    deger = gecerli(kayit); delikler = gecerliDelik(kayit?.delikler); doldur(); delikFormu(); yaz();
    setTimeout(() => {                                         // önce sayfa çizilsin, sonra sahne kurulsun
      try { sahne = Sahne($('sahne')); sahne.kur(R); sahne.git('dis', true); $('bekle').remove(); window.sahne = sahne; }
      catch (h) { console.error(h); sahne = null; $('bekle').textContent = 'Bu tarayıcıda üç boyutlu görünüm açılamadı. Teknik çizimler aşağıda.'; document.querySelector('.zum').hidden = true; $('resim').hidden = true; }
    }, 30);
  }
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ deger, delikler }));
  if (hot?.ready) hot.ready(basla); else basla(hot?.data);
}
