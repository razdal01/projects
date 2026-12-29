const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

// Kutunun boyuna göre tuvali yeniden boyutlandırır, pikseller hep kare kalır
function fit(cv, size, paint) {
  let key = '';
  new ResizeObserver(() => {
    const px = size(), W = Math.ceil(cv.clientWidth / px), H = Math.ceil(cv.clientHeight / px);
    if (!W || !H || key === W + 'x' + H) return;
    key = W + 'x' + H; cv.width = W; cv.height = H; paint(cv.getContext('2d'), W, H);
  }).observe(cv);
}

for (const p of PROJELER) {
  const s = el('a'); s.href = p.link; s.append(el('span', '', p.ad)); $('signs').append(s);
  const a = el('a', 'card ' + p.cizim), art = el('div', 'art'), cv = el('canvas'), txt = el('div', 'txt');
  a.href = p.link; cv.setAttribute('aria-hidden', 'true');
  art.append(cv); txt.append(el('h2', '', p.ad), el('p', '', p.yazi), el('span', 'btn', p.dugme)); a.append(art, txt); $('cards').append(a);
  if (CIZ[p.cizim]) fit(cv, () => 3, CIZ[p.cizim]);
}

// Manzara: rüzgâr saniyede 10 kare, ekranda değilken durur
let draw = null, seen = true, last = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)');
fit($('field'), () => innerWidth < 700 ? 3 : 4, (c, W, H) => { draw = field(c, W, H); draw(last / 1000); });
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }).observe($('field'));
requestAnimationFrame(function tick(t) {
  if (draw && seen && !still.matches && t - last > 100) { last = t; draw(t / 1000); }
  requestAnimationFrame(tick);
});

// GitHub'da yeni açılan herkese açık depoları kendiliğinden ekler
fetch('https://api.github.com/users/razdal01/repos?per_page=100&sort=created')
  .then(r => r.ok ? r.json() : [])
  .then(list => {
    const known = new Set([...PROJELER.map(p => p.repo), ...GIZLE].map(n => n.toLowerCase()));
    for (const r of list) {
      if (r.fork || r.archived || known.has(r.name.toLowerCase())) continue;
      const li = el('li'), a = el('a');
      a.href = /^https?:\/\//.test(r.homepage || '') ? r.homepage : r.has_pages ? 'https://razdal01.github.io/' + r.name + '/' : r.html_url;
      a.append(el('strong', '', r.name), el('span', '', r.description || '')); li.append(a); $('freshList').append(li);
    }
    $('fresh').hidden = !$('freshList').children.length;
  })
  .catch(() => {}); // GitHub'a ulaşılamazsa elle yazılan projeler yine görünür
