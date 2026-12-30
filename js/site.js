const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const ok = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path d="M3 12h17M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6"/>'; return s; };
const sinir = (x, a, b) => Math.min(b, Math.max(a, x));

// Bölümler ve sondaki liste, projeler.js'ten
const yanlar = ['', 'sag', '', 'sag', ''];
const satir = (ad, tur, link, renk) => { const li = el('li'), a = el('a'); a.href = link; a.style.setProperty('--renk', renk); a.append(el('strong', '', ad), el('span', '', tur), ok()); li.append(a); $('liste').append(li); };
PROJELER.forEach((p, i) => {
  satir(p.ad, p.tur, p.link, p.renk);
  if (i > 4) return;
  const s = el('section', 'bolum ' + yanlar[i]), k = el('div', 'sabit'), y = el('div', 'yazi'), h = el('h2'), g = el('a', 'git', p.dugme);
  s.id = 'p-' + p.repo.replace(/\W/g, '-'); y.style.setProperty('--renk', p.renk); h.setAttribute('aria-label', p.ad); let n = 0;
  p.ad.split(' ').forEach((kel, j) => { if (j) h.append(' '); const w = el('span', 'kel'); w.setAttribute('aria-hidden', 'true'); for (const c of kel) { const o = el('span', 'h'), ic = el('i', '', c); ic.style.setProperty('--n', n++); o.append(ic); w.append(o); } h.append(w); });
  g.href = p.link; g.append(ok()); y.append(el('span', 'tur', p.tur), h, el('p', '', p.yazi), g); k.append(y); s.append(k); $('bolumler').append(s);
  const m = el('a', '', p.ad); m.href = '#' + s.id; $('menu').append(m);
});
const tum = el('a', '', 'Hepsi'); tum.href = '#son'; $('menu').append(tum);

// GitHub'da yeni açılan herkese açık depolar listeye kendiliğinden eklenir
fetch('https://api.github.com/users/razdal01/repos?per_page=100&sort=created').then(r => r.ok ? r.json() : []).then(list => {
  const known = new Set([...PROJELER.map(p => p.repo), ...GIZLE].map(n => n.toLowerCase()));
  for (const r of list) if (!r.fork && !r.archived && !known.has(r.name.toLowerCase())) satir(r.name, r.description || 'Yeni proje', /^https?:\/\//.test(r.homepage || '') ? r.homepage : r.has_pages ? 'https://razdal01.github.io/' + r.name + '/' : r.html_url, '#ffffff');
}).catch(() => {});

const bol = [...document.querySelectorAll('.bolum'), $('son')], yazi = [...document.querySelectorAll('.yazi')], mn = [...$('menu').children], giris = document.querySelector('.giris'), cizgi = $('cizgi').firstChild;
const N = bol.length - 1; let ust = [], boy = [], enCok = 1;
const olc = () => { const y = scrollY; ust = bol.map(b => b.getBoundingClientRect().top + y); boy = bol.map(b => b.offsetHeight); enCok = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
const konum = () => { const y = scrollY; let i = N; while (i && y < ust[i]) i--; return i === N ? N : i + sinir((y - ust[i]) / boy[i], 0, 1); };
new ResizeObserver(olc).observe(document.body); addEventListener('resize', olc); olc();

let durdu = false, dunya = null, ses = null, sesAcik = false, t = 0;
// Bir bölümün yazısının göründüğü an
const hedef = i => i === 0 ? 0 : i >= N ? ust[N] : ust[i] + boy[i] * .5;
function atla(y) { const uzak = Math.abs(y - scrollY) > innerHeight * 1.5; if (dunya && uzak) dunya.perde = 1; scrollTo({ top: y, behavior: 'instant' }); if (uzak) t = konum(); }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const i = bol.findIndex(b => '#' + b.id === a.hash); if (i < 0) return; e.preventDefault(); atla(hedef(i)); });
// Klavyeyle gezerken odaklanan bölüme git
document.addEventListener('focusin', e => { const y = e.target.closest('.yazi'); if (y && !y.classList.contains('on')) atla(hedef(bol.indexOf(y.closest('.bolum')))); });
$('ses').onclick = async () => { sesAcik = !sesAcik; if (!ses) ses = (await import('./ses.js')).sesKur(); ses.ac(sesAcik); $('ses').textContent = sesAcik ? 'Sesi kapat' : 'Sesi aç'; $('ses').setAttribute('aria-pressed', sesAcik); };

const PEN = [[.28, .74], [.26, .74], [.14, .72], [.22, .74], [.2, .75]];
function arayuz() {
  const i = Math.floor(t), k = t - i; giris.classList.toggle('git', t > .2);
  yazi.forEach((y, j) => { const on = i === j + 1 && k > PEN[j][0] && k < PEN[j][1]; if (y.classList.contains('on') !== on) y.classList.toggle('on', on); });
  mn.forEach((m, j) => m.classList.toggle('on', i === j + 1)); cizgi.style.transform = `scaleX(${sinir(scrollY / enCok, 0, 1)})`;
}
function duz() { document.body.classList.add('duz'); document.body.classList.remove('yukleniyor'); yazi.forEach(y => y.classList.add('on')); olc(); }

try {
  await Promise.all(['Künefe', 'Arda Güler ş'].map(s => document.fonts.load('40px Anton', s)));
  const { kur } = await import('./dunya.js');
  dunya = await kur($('dunya'), $('etiketler'), async x => { $('yukle').querySelector('i').style.transform = `scaleX(${x})`; await new Promise(r => setTimeout(r, 0)); });
  olc(); t = konum(); document.body.classList.remove('yukleniyor');
  $('dunya').addEventListener('webglcontextlost', () => { durdu = true; duz(); });
  let once = performance.now();
  const dongu = simdi => {
    if (durdu) return;
    const ham = (simdi - once) / 1000, dt = Math.min(.05, ham); once = simdi; const h = konum(); t += (h - t) * (1 - Math.exp(-dt * 5.5)); if (Math.abs(h - t) < 1e-5) t = h;
    if (dunya.perde > 0) dunya.perde = Math.max(0, dunya.perde - dt * 1.4);
    arayuz(); dunya.kare(t, dt); if (ham < .5) dunya.olc(ham); if (ses && sesAcik) ses.kare(t);
    requestAnimationFrame(dongu);
  };
  requestAnimationFrame(dongu);
  window.dunya = { git: x => { const i = Math.floor(x); scrollTo({ top: i >= N ? ust[N] : ust[i] + boy[i] * (x - i), behavior: 'instant' }); t = konum(); return t; } };
} catch (e) { console.error('3D açılamadı, sade görünüme geçildi:', e); duz(); }
