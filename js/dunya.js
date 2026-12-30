// 3D dünya: tek bir kamera yolculuğu. t = bölüm numarası (0 açılış, 1 harita, 2 kartlar, 3 orman, 4 kılıçlar, 5 plak, 6 son)
import * as T from '../lib/three.module.min.js';
import { HARF, ILLER } from './veri.js';
import * as S from './shader.js';

const V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const back = x => { x = clamp(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), f), lerp(hash(i, j + 1), hash(i + 1, j + 1), f), g); };

// KAMERA: t anı, p konum, l baktığı yer, f açı, s öznenin yana kayması, m telefonda uzaklaşma
const CAM = [
  { t: 0, p: [0, 5, 60], l: [0, 9.5, 0], f: 40, s: 0, m: 1.05 },
  { t: .45, p: [3, 4, 32], l: [0, 9, 0], f: 44, s: 0, m: 1.05 },
  { t: .8, p: [0, 7, 2], l: [0, 8, -60], f: 54, s: 0, m: 1 },
  { t: 1.08, p: [-34, 14, -66], l: [-22, 3, -140], f: 48, s: .05, m: 1.2 },
  { t: 1.4, p: [-22, 34, -86], l: [-4, 0, -150], f: 46, s: .17, m: 2.1 },
  { t: 1.72, p: [26, 31, -98], l: [10, 0, -152], f: 44, s: .17, m: 2.1 },
  { t: 1.95, p: [26, 54, -140], l: [14, 62, -230], f: 50, s: .06, m: 1 },
  { t: 2.18, p: [17, 82, -196], l: [0, 116, -370], f: 58, s: -.02, m: 1 },
  { t: 2.42, p: [10, 98, -256], l: [0, 119, -372], f: 60, s: -.13, m: 1 },
  { t: 2.75, p: [2, 114, -326], l: [0, 120, -388], f: 52, s: -.16, m: 1.15 },
  { t: 3, p: [0, 120, -372], l: [0, 120, -390], f: 80, s: 0, m: 1 },
  { t: 3, p: [1, 3.4, -536], l: [-2, 3.2, -600], f: 56, s: 0, m: 1 },
  { t: 3.3, p: [2.4, 2.6, -572], l: [-3, 2.8, -620], f: 52, s: .12, m: 1 },
  { t: 3.62, p: [-1.2, 2.4, -611], l: [0, 3.4, -640], f: 46, s: .17, m: 1.1 },
  { t: 3.82, p: [0, 2.3, -626], l: [0, 2.6, -642], f: 48, s: .06, m: 1 },
  { t: 4, p: [0, 2.2, -641], l: [0, 2.4, -660], f: 66, s: 0, m: 1 },
  { t: 4, p: [0, 3, -822], l: [0, 16, -900], f: 60, s: 0, m: 1 },
  { t: 4.3, p: [-9, 4.5, -848], l: [0, 19, -900], f: 54, s: -.14, m: 1.15 },
  { t: 4.7, p: [15, 9, -860], l: [0, 22, -900], f: 54, s: -.16, m: 1.25 },
  { t: 5, p: [6, 46, -868], l: [0, 62, -960], f: 64, s: 0, m: 1 },
  { t: 5, p: [0, 2.6, -1090], l: [0, 12, -1200], f: 50, s: 0, m: 1.1 },
  { t: 5.35, p: [-16, 6, -1118], l: [0, 13, -1200], f: 48, s: .15, m: 1.35 },
  { t: 5.7, p: [10, 14, -1112], l: [0, 13, -1200], f: 46, s: .15, m: 1.35 },
  { t: 6, p: [0, 5, -1096], l: [0, 20, -1200], f: 46, s: 0, m: 1.2 },
];
// IŞIK VE HAVA
const base = { sun: [0, .1, -1], sunC: '#ffd9a0', size: .05, glow: 1, cloud: .5, cloudC: '#ffffff', stars: 0, ecl: 0, fog: .0035, wave: 2, key: '#fff', ki: 2, kd: [0, .5, -1], hs: '#8899ff', hg: '#332211', hi: .6, exp: 1, rays: 0, bloom: .7, sea: '#04202c', tc: '#ffffff', ta: 0, ts: 1, tv: [0, 0, 0], tt: .3, tw: 0 };
const mood = o => ({ ...base, ...o });
const M = {
  gunbatimi: mood({ top: '#1b2f66', mid: '#d0526a', hor: '#ff8a3c', sun: [0, .105, -1], sunC: '#ffc070', size: .085, cloud: .62, cloudC: '#ff7d6a', sea: '#0a2738', fog: .0019, wave: 2.1, key: '#ffb070', ki: 2.4, kd: [.1, .35, -1], hs: '#c26a8a', hg: '#ff8a4a', hi: 1.1, rays: 1.5, bloom: .75, tc: '#ffc27a', ta: .8, ts: .09, tv: [1, .5, 2], tt: .6, tw: .6 }),
  gunduz: mood({ top: '#0d57b0', mid: '#4fb2ea', hor: '#c9eef2', sun: [.55, .62, .35], sunC: '#fff2d0', size: .04, glow: .7, cloud: .42, cloudC: '#ffffff', sea: '#045c78', fog: .0026, wave: 1.1, key: '#fff0d2', ki: 3.6, kd: [-.65, .75, .4], hs: '#a8dcff', hg: '#4a8a80', hi: 1.25, exp: 1.02, bloom: .3 }),
  lila: mood({ top: '#1c0a52', mid: '#7a3fd0', hor: '#ff9fc0', sun: [0, .24, -1], sunC: '#ffd27a', size: .0, glow: 1.3, cloud: .75, cloudC: '#c58aff', stars: .8, sea: '#7a4ac0', fog: .0045, wave: .5, key: '#ffe6b0', ki: 4, kd: [-.4, .6, 1], hs: '#d0a8ff', hg: '#ff8ab8', hi: 1.4, exp: .9, rays: .5, bloom: .7, tc: '#ffe9a8', ta: .9, ts: .16, tv: [0, 2.5, 1], tt: .8, tw: .9 }),
  gece: mood({ top: '#02050c', mid: '#060d1a', hor: '#0b1826', sun: [.1, .33, -1], sunC: '#c9dcff', size: .03, glow: .3, cloud: .4, cloudC: '#1a2a40', stars: .5, fog: .021, key: '#5f86c4', ki: .55, kd: [-.5, .7, .1], hs: '#2b4468', hg: '#0c1420', hi: .95, exp: 1.45, bloom: .8, tc: '#dfe9ff', ta: .95, ts: .085, tv: [-1.4, -2.4, .5], tt: .5 }),
  cehennem: mood({ top: '#070102', mid: '#3a0606', hor: '#c22a0c', sun: [0, .36, -1], sunC: '#ff5a24', size: .2, glow: .75, cloud: .7, cloudC: '#5a1410', ecl: 1, fog: .0085, key: '#ffc9a0', ki: 2, kd: [-.75, .5, .55], hs: '#7a1c18', hg: '#ff4a14', hi: 1, exp: 1, rays: 1, bloom: .85, tc: '#ff7a2c', ta: 1.6, ts: .085, tv: [1.2, 3.2, .8], tt: 1.1, tw: .7 }),
  plak: mood({ top: '#070a24', mid: '#5a1c5c', hor: '#ff6a3c', sun: [0, .1, -1], sunC: '#ff9a4a', size: .0, glow: 1.5, cloud: .5, cloudC: '#c2405a', stars: .9, sea: '#0a1030', fog: .003, wave: 1.2, key: '#ff9a60', ki: 3, kd: [0, .4, -1], hs: '#7a4a9a', hg: '#ff6a3c', hi: 1, exp: 1, rays: .9, bloom: .9, tc: '#ffb070', ta: .8, ts: .1, tv: [0, 1.2, 0], tt: .8, tw: .8 }),
};
M.son = { ...M.plak, top: '#04050f', mid: '#1c1034', hor: '#8a2f34', glow: .6, exp: .6, rays: .4, stars: 1.6 };
const HAVA = [[0, 'gunbatimi'], [.72, 'gunbatimi'], [1.12, 'gunduz'], [1.78, 'gunduz'], [2.12, 'lila'], [3, 'lila'], [3, 'gece'], [4, 'gece'], [4, 'cehennem'], [5, 'cehennem'], [5, 'plak'], [5.65, 'plak'], [6, 'son']];
const PERDE = [[3, '#d9c4ff', .1], [4, '#ffb868', .09], [5, '#1a0306', .09]];

export async function kur(canvas, etiketKutu, ilerleme) {
  const q = new URLSearchParams(location.search).get('kalite');
  const zayif = q ? q === '1' : matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  const sakin = matchMedia('(prefers-reduced-motion:reduce)');
  const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
  R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  R.setClearColor(0, 0);
  const sahne = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 2600), ayna = new T.PerspectiveCamera();
  ayna.layers.set(1); sahne.fog = new T.FogExp2(0, .003);
  const tex = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

  // Ortak uniform'lar
  const U = {}; for (const k of ['Top', 'Mid', 'Hor', 'SunCol', 'CloudCol', 'Sea']) U['u' + k] = { value: new T.Color() };
  U.uSunDir = { value: V(0, .1, -1) }; for (const k of ['SunSize', 'Glow', 'Cloud', 'Stars', 'Ecl', 'Time', 'Flash', 'Wave', 'Fog', 'Shore', 'RefOn', 'Beat']) U['u' + k] = { value: 0 };
  U.uRefM = { value: new T.Matrix4() }; U.uRef = { value: null };

  const gok = new T.Mesh(new T.SphereGeometry(1, 32, 24), new T.ShaderMaterial({ uniforms: U, vertexShader: S.skyV, fragmentShader: S.skyF, side: T.BackSide, depthWrite: false }));
  gok.frustumCulled = false; gok.renderOrder = 9; sahne.add(gok);

  const gunes = new T.DirectionalLight('#fff', 2), yari = new T.HemisphereLight('#fff', '#000', 1);
  const fener = new T.SpotLight('#ffe9c4', 0, 70, .36, .85, .8), sicak = new T.PointLight('#ff9a3c', 0, 40, 1.5);
  fener.castShadow = true; fener.shadow.mapSize.set(zayif ? 512 : 1024, zayif ? 512 : 1024); fener.shadow.camera.near = 1; fener.shadow.bias = -.002; fener.shadow.radius = 3;
  for (const l of [gunes, yari, fener, sicak]) { l.layers.enable(1); sahne.add(l); } sahne.add(gunes.target, fener.target);

  // Havayı uygula
  const kc = ['top', 'mid', 'hor', 'sunC', 'cloudC', 'key', 'hs', 'hg', 'sea', 'tc'], kv = ['sun', 'kd', 'tv'];
  for (const m of Object.values(M)) { for (const k of kc) m[k] = C(m[k]); for (const k of kv) m[k] = V(...m[k]); m.sun.normalize(); m.kd.normalize(); }
  const H = {}; for (const k of kc) H[k] = new T.Color(); for (const k of kv) H[k] = V(0, 0, 0);
  const nk = Object.keys(base).filter(k => typeof base[k] === 'number');
  function hava(t) {
    let i = 0; while (i < HAVA.length - 2 && t >= HAVA[i + 1][0]) i++;
    const a = M[HAVA[i][1]], b = M[HAVA[i + 1][1]], k = ss(HAVA[i][0], HAVA[i + 1][0] + 1e-6, t);
    for (const c of kc) H[c].copy(a[c]).lerp(b[c], k); for (const c of kv) H[c].copy(a[c]).lerp(b[c], k); for (const c of nk) H[c] = lerp(a[c], b[c], k); uygula();
  }
  function uygula() {
    U.uTop.value.copy(H.top); U.uMid.value.copy(H.mid); U.uHor.value.copy(H.hor); U.uSunCol.value.copy(H.sunC); U.uCloudCol.value.copy(H.cloudC); U.uSea.value.copy(H.sea); U.uSunDir.value.copy(H.sun).normalize();
    U.uSunSize.value = H.size; U.uGlow.value = H.glow; U.uCloud.value = H.cloud; U.uStars.value = H.stars; U.uEcl.value = H.ecl; U.uWave.value = H.wave; U.uFog.value = H.fog;
    sahne.fog.color.copy(H.hor).multiplyScalar(.9); sahne.fog.density = H.fog;
    gunes.color.copy(H.key); gunes.intensity = H.ki; yari.color.copy(H.hs); yari.groundColor.copy(H.hg); yari.intensity = H.hi;
  }
  // Metalin yansıttığı ortam, her bölümün kendi göğünden
  const pm = new T.PMREMGenerator(R), es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(50, 32, 24), new T.ShaderMaterial({ uniforms: U, vertexShader: S.envV, fragmentShader: S.skyF.replace('vec3(24.)', 'vec3(7.)'), side: T.BackSide })));
  const ortam = {}; for (const [k, t] of [['gunbatimi', 0], ['lila', 2.5], ['gece', 3.5], ['cehennem', 4.5]]) { hava(t); ortam[k] = pm.fromScene(es, .02).texture; }
  await ilerleme(.12);

  const grup = (a, b, f) => { const g = new T.Group(); g.userData = { a, b }; sahne.add(g); f(g); return g; };
  const yansit = g => g.traverse(o => o.layers.enable(1));
  const sekil = ch => { const P = new T.ShapePath(); for (const [k, ...a] of HARF[ch].p) k === 'M' ? P.moveTo(...a) : k === 'L' ? P.lineTo(...a) : k === 'Q' ? P.quadraticCurveTo(...a) : P.bezierCurveTo(...a); return P.toShapes(); };
  const harfGeo = (ch, boy, derin, bev) => { const g = new T.ExtrudeGeometry(sekil(ch), { depth: derin / boy, bevelEnabled: true, bevelThickness: bev / boy, bevelSize: bev / boy, bevelSegments: 4, curveSegments: 14 }); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); const s = boy / (b.max.y - b.min.y), en = (b.max.x - b.min.x) * s; g.scale(s, s, s); return [g, en]; };
  const birlestir = list => { // [geometri, renk]
    const pos = [], nor = [], col = []; for (const [g0, c] of list) { const g = g0.index ? g0.toNonIndexed() : g0, n = g.attributes.position.count; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); const old = g.attributes.color; if (old) col.push(...old.array); else for (let i = 0; i < n; i++) col.push(c.r, c.g, c.b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g; };
  const D = new T.Object3D(), etiket = [];
  const etiketle = (ad, p, a, b, cls = '') => { const e = document.createElement('span'); e.textContent = ad; if (cls) e.className = cls; etiketKutu.append(e); etiket.push({ e, p, a, b, on: false }); };

  // ---- DENİZ ----
  const dg = new T.BufferGeometry(); { const n = zayif ? 110 : 190, m = zayif ? 128 : 240, p = [], ix = []; for (let i = 0; i <= n; i++) { const r = i ? .6 * Math.pow(2300 / .6, (i - 1) / (n - 1)) : 0; for (let j = 0; j < m; j++) { const a = j / m * 6.28318; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i < n) { const A = i * m + j, B = i * m + (j + 1) % m; ix.push(A, B, A + m, B, B + m, A + m); } } } dg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); dg.setIndex(ix); }
  const sr = rnd(4);
  const kiyi = tex(1024, 512, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.lineJoin = 'round'; const s = w / 160; for (let k = 22; k >= 0; k--) { const v = Math.round(255 * (1 - k / 23)); c.fillStyle = c.strokeStyle = `rgb(${v},${v},${v})`; c.lineWidth = k * 6; for (const il of ILLER) for (const q of il.p) { c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo((q[i] + 80) * s, (40 - q[i + 1]) * s); c.closePath(); c.fill(); if (k) c.stroke(); } } }, false);
  kiyi.flipY = false; U.uShoreT = { value: kiyi };
  const deniz = new T.Mesh(dg, new T.ShaderMaterial({ uniforms: U, vertexShader: S.seaV, fragmentShader: S.seaF.replaceAll('IT)', zayif ? '9)' : '15)'), side: T.DoubleSide })); deniz.frustumCulled = false; sahne.add(deniz);

  // ---- 0: DEV HARFLER ----
  const harfler = []; const g0 = grup(-1, 1.02, g => {
    const mat = new T.MeshStandardMaterial({ color: '#4a2450', metalness: 1, roughness: .34, envMap: ortam.gunbatimi, envMapIntensity: 1.15 });
    [...'RAZDAL'].forEach((ch, i) => { const [geo, w] = harfGeo(ch, 17, 4.6, .38); const m = new T.Mesh(geo, mat); m.userData.w = w; g.add(m); harfler.push(m); }); yansit(g);
  });
  const dizHarf = dik => { const sira = dik ? [[0, 1, 2], [3, 4, 5]] : [[0, 1, 2, 3, 4, 5]]; sira.forEach((r, k) => { let x = -r.reduce((s, i) => s + harfler[i].userData.w + 1.3, -1.3) / 2; for (const i of r) { const u = harfler[i].userData; u.x = x + u.w / 2; u.y = dik ? (k ? -1.4 : 17.2) : -1.6; u.k = k; x += u.w + 1.3; } }); };

  // ---- 1: TÜRKİYE ----
  const iller = [], rota = [], balon = [], igne = []; const g1 = grup(.72, 2.12, g => {
    g.position.set(0, 0, -150);
    const ren = ['#1fa187', '#6cc070', '#e9cf6a', '#ee9a4d', '#d1603d'].map(C), tmp = new T.Color(), merkez = {};
    for (const il of ILLER) {
      const shp = il.p.map(q => { const s = new T.Shape(); for (let i = 0; i < q.length; i += 2) i ? s.lineTo(q[i], q[i + 1]) : s.moveTo(q[i], q[i + 1]); return s; });
      let cx = 0, cy = 0; const q = il.p.reduce((a, b) => b.length > a.length ? b : a); for (let i = 0; i < q.length; i += 2) { cx += q[i]; cy += q[i + 1]; } cx /= q.length / 2; cy /= q.length / 2;
      const kuzey = Math.exp(-(((cy - 15) / 5) ** 2)) * .8, h = 1.1 + 2.6 * ss(-30, 55, cx) + noise(cx * .13 + 9, cy * .16 + 4) * 1.7 + kuzey;
      const geo = new T.ExtrudeGeometry(shp, { depth: h, bevelEnabled: true, bevelThickness: .16, bevelSize: .1, bevelOffset: -.16, bevelSegments: 2 }); geo.rotateX(-Math.PI / 2);
      const v = clamp((h - 1.4) / 4 + (hash(cx, cy) - .5) * .16) * 3.999, j = Math.floor(v); tmp.copy(ren[j]).lerp(ren[j + 1], v - j);
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: tmp.clone(), roughness: .62, metalness: .05, envMap: ortam.gunbatimi, envMapIntensity: .12 })); m.userData = { cx, cy, h }; merkez[il.ad] = m; g.add(m); iller.push(m);
    }
    const YER = [['Istanbul', 'İstanbul'], ['Izmir', 'Efes'], ['Antalya', 'Aspendos'], ['Ankara', 'Anıtkabir'], ['Nevsehir', 'Kapadokya'], ['Adiyaman', 'Nemrut'], ['Agri', 'İshak Paşa'], ['Trabzon', 'Sümela']];
    const kirmizi = new T.MeshStandardMaterial({ color: '#ff1f2e', roughness: .2, emissive: '#ff1020', emissiveIntensity: .55 }), isik = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(vec3(1.6,.25,.2)*pow(1.-y,2.2)*.8,1.);}' });
    const kure = new T.SphereGeometry(.95, 24, 16).translate(0, 3.2, 0), koni = new T.ConeGeometry(.78, 2.7, 24).rotateX(Math.PI).translate(0, 1.4, 0), huzme = new T.CylinderGeometry(.16, .16, 15, 12, 1, true).translate(0, 7.5, 0), goz = new T.SphereGeometry(.36, 16, 12).translate(0, 3.35, .72), beyaz = new T.MeshBasicMaterial({ color: '#fff' });
    YER.forEach(([k, ad], i) => { const u = merkez[k].userData, n = new T.Group(); n.position.set(u.cx, u.h, -u.cy); n.add(new T.Mesh(kure, kirmizi), new T.Mesh(koni, kirmizi), new T.Mesh(huzme, isik), new T.Mesh(goz, beyaz)); g.add(n); igne.push(n); etiketle(ad, V(u.cx, u.h + 5.6, -150 - u.cy), 1.3 + i * .035, 1.83, 'yer'); });
    const altin = new T.MeshBasicMaterial({ color: C('#ffd34a').multiplyScalar(1.7) });
    for (let i = 0; i < igne.length - 1; i++) { const a = igne[i].position, b = igne[i + 1].position, c = a.clone().add(b).multiplyScalar(.5); c.y += 4 + a.distanceTo(b) * .3; const m = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, c, b), 48, .13, 6), altin); g.add(m); rota.push(m); }
    const pr = [[.01, 0], [.35, 0], [.55, .5], [1.35, 1.7], [1.75, 2.9], [1.7, 3.8], [1.2, 4.7], [.01, 5.1]].map(a => new T.Vector2(...a)), prof = new T.SplineCurve(pr).getPoints(20), bc = [['#ff3b4e', '#fff1d6'], ['#ffb21f', '#7a2be0'], ['#00a7c7', '#ffffff'], ['#ff6b2c', '#ffe08a']];
    for (let i = 0; i < 9; i++) { const lg = new T.LatheGeometry(prof, 32).toNonIndexed(), col = [], [a, b] = bc[i % 4].map(C), p = lg.attributes.position; for (let j = 0; j < p.count; j += 3) { const an = Math.atan2(p.getZ(j) + p.getZ(j + 1) + p.getZ(j + 2), p.getX(j) + p.getX(j + 1) + p.getX(j + 2)), c = Math.floor((an + Math.PI) / 6.2832 * 16) % 2 ? a : b; for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); } lg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const sp = new T.BoxGeometry(.6, .5, .6).translate(0, -1, 0); const m = new T.Mesh(birlestir([[lg], [sp, C('#7a4520')]]), new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: T.DoubleSide })); const u = merkez.Nevsehir.userData, r = 3 + i * 1.9, an = i * 2.4; m.userData = { x: u.cx + Math.cos(an) * r, z: -u.cy + Math.sin(an) * r * .8, y: 5 + (i * 37 % 10) * .75, f: i }; m.scale.setScalar(.75 + (i % 3) * .18); g.add(m); balon.push(m); }
    yansit(g);
  });
  await ilerleme(.3);

  // ---- 2: KART GİRDABI ----
  let yildiz, para, tunel; const g2 = grup(1.86, 3, g => {
    const A = V(20, 84, -200), B = V(0, 120, -392);
    tunel = new T.Group(); tunel.position.copy(A); tunel.lookAt(B); g.add(tunel);
    const sh = new T.Shape(), w = 5, h = 7, r = .5; sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const on = new T.ShapeGeometry(sh, 6), uv = on.attributes.uv, po = on.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getX(i) / w + .5, po.getY(i) / h + .5); const arka = on.clone().rotateY(Math.PI).translate(0, 0, -.06);
    const star2 = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .5 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); };
    const KART = [['Künefe', 5, '#ff7a1f', '#ffd23f'], ['Messi', 5, '#12a5e8', '#c9f0ff'], ['Kratos', 5, '#d3122a', '#ffb39a'], ['Mario', 5, '#ff2f3d', '#ffd9b0'], ['Joker', 5, '#14a05a', '#c9ff7a'], ['Tetris', 5, '#2f4bff', '#7af0ff'], ['Lahmacun', 4, '#e0452b', '#ffd98a'], ['Batman', 5, '#23233a', '#ffd21f'], ['Arda Güler', 4, '#ffffff', '#c7a9ff'], ['Creeper', 4, '#2dbb3f', '#d6ff9a'], ['Loki', 4, '#0d7a4f', '#ffe07a'], ['Simit', 4, '#b8651c', '#ffe3ad']];
    const arkaT = tex(256, 358, (c, W, HH) => { c.fillStyle = '#2a1266'; c.fillRect(0, 0, W, HH); c.strokeStyle = '#ffc61a'; c.lineWidth = 8; c.strokeRect(18, 18, W - 36, HH - 36); c.fillStyle = '#ffc61a'; star2(c, W / 2, HH / 2, 66); c.fill(); }), arkaM = new T.MeshBasicMaterial({ map: arkaT }); const ra = rnd(91), her = zayif ? 9 : 16, L = A.distanceTo(B);
    KART.forEach(([ad, fiyat, a, b], ki) => {
      const t = tex(360, 504, (c, W, HH) => {
        c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillRect(0, 0, W, HH); const gr = c.createLinearGradient(0, 0, W, HH); gr.addColorStop(0, a); gr.addColorStop(1, b); c.save(); c.beginPath(); c.roundRect(18, 18, W - 36, 350, 22); c.clip(); c.fillStyle = gr; c.fillRect(0, 0, W, HH); c.globalAlpha = .16; c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { c.save(); c.translate(W / 2, 250); c.rotate(i * .698); c.beginPath(); c.moveTo(0, 0); c.lineTo(-52, -480); c.lineTo(52, -480); c.fill(); c.restore(); } c.globalAlpha = 1; c.font = '330px Anton'; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.28)'; c.fillText(ad[0], W / 2 + 12, 356); c.fillStyle = ad === 'Arda Güler' ? '#4a22a8' : '#fff'; c.fillText(ad[0], W / 2, 344); c.restore();
        c.fillStyle = '#1d1440'; let fs = 74; do c.font = fs + 'px Anton'; while (c.measureText(ad).width > W - 44 && (fs -= 2)); c.fillText(ad, W / 2, 462); c.fillStyle = '#ffc61a'; star2(c, 70, 74, 52); c.fill(); c.fillStyle = '#2b1d00'; c.font = '34px Anton'; c.fillText('$' + fiyat, 70, 88);
      });
      const mo = new T.InstancedMesh(on, new T.MeshBasicMaterial({ map: t, color: '#f0e8ff' }), her), ma = new T.InstancedMesh(arka, arkaM, her);
      for (let i = 0; i < her; i++) { const n = i * 12 + ki, u = (n + ra()) / (her * 12), z = 6 + u * (L - 34), an = n * 2.399, R0 = 11 + ra() * 13; D.position.set(Math.cos(an) * R0, Math.sin(an) * R0, z); D.up.set(0, 1, 0); D.lookAt(Math.cos(an) * R0 * .25, Math.sin(an) * R0 * .25, z - 26); D.rotateZ((ra() - .5) * .9); D.rotateY((ra() - .5) * .7); D.scale.setScalar(.75 + ra() * .7); D.updateMatrix(); mo.setMatrixAt(i, D.matrix); ma.setMatrixAt(i, D.matrix); }
      mo.frustumCulled = ma.frustumCulled = false; tunel.add(mo, ma);
    });
    const ys = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 8 : 15; ys[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
    const altin = new T.MeshStandardMaterial({ color: '#ffb400', metalness: 1, roughness: .2, envMap: ortam.lila, envMapIntensity: 1.7, emissive: '#ff8a00', emissiveIntensity: .3, fog: false }); yildiz = new T.Group(); yildiz.position.copy(B);
    yildiz.add(new T.Mesh(new T.ExtrudeGeometry(ys, { depth: 2.6, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.2, bevelSegments: 5 }).translate(0, 0, -1.3), altin)); const koyu = new T.MeshStandardMaterial({ color: '#2a0f5c', metalness: .5, roughness: .25, envMap: ortam.lila, fog: false }); let x = -5.4; for (const ch of '$20') { const [geo, gw] = harfGeo(ch, 7, 1, .16), m = new T.Mesh(geo, koyu); m.position.set(x + gw / 2, -4.4, 3.2); x += gw + .45; yildiz.add(m); } g.add(yildiz);
    para = new T.InstancedMesh(new T.CylinderGeometry(.85, .85, .2, 28).rotateX(Math.PI / 2), altin, zayif ? 60 : 150); para.frustumCulled = false; g.add(para);
  });
  await ilerleme(.45);

  // ---- 3: KARLI ORMAN ----
  const kar = (x, z) => { const a = Math.abs(x - Math.sin(z * .06) * 1.2), y = ss(3, 13, a), v = ss(-634, -650, z) + 0; return noise(x * .09, z * .09) * 3.4 * y + noise(x * .35, z * .35) * .32 + y * 1.4 * (1 - v) - .2; };
  let kapi, isikH, adam, kapiIsik; const g3 = grup(2.98, 4, g => {
    const n = zayif ? 90 : 170, geo = new T.PlaneGeometry(190, 180, n, n).rotateX(-Math.PI / 2).translate(0, 0, -600), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, kar(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
    const bump = tex(256, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const x = i % w, y = i / w | 0, f = s => { const a = x / w * s, b = y / h * s, i0 = Math.floor(a), j0 = Math.floor(b), u = a - i0, v = b - j0, H2 = (i, j) => hash((i % s) + s, (j % s) + 3); return lerp(lerp(H2(i0, j0), H2(i0 + 1, j0), u), lerp(H2(i0, j0 + 1), H2(i0 + 1, j0 + 1), u), v); }; const v = (f(16) * .5 + f(40) * .3 + f(100) * .2) * 255; d.data.set([v, v, v, 255], i * 4); } c.putImageData(d, 0, 0); }, false); bump.wrapS = bump.wrapT = T.RepeatWrapping; bump.repeat.set(34, 34);
    const yer = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#d4e2f5', roughness: .82, bumpMap: bump, bumpScale: 5 })); yer.receiveShadow = true; g.add(yer);
    const ra = rnd(12), kat = []; const govde = new T.CylinderGeometry(.16, .34, 2.4, 7).translate(0, 1.1, 0); kat.push([govde, C('#1d120d')]);
    for (let k = 0; k < 7; k++) { const rr = 2.35 * (1 - k / 7.6), hh = 2.1 - k * .12, cg = new T.ConeGeometry(rr, hh, 26, 3, true).toNonIndexed(), a = cg.attributes.position, off = k * .7; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), an = Math.round(Math.atan2(z, x) / (6.28318 / 26) + 40), e = (1 - (y + hh / 2) / hh), j = (an % 2 ? .8 : 1.02) + hash(an, k) * .2; a.setXYZ(i, x * lerp(1, j, e) + off * 0, y + 2 + k * 1.02 - e * (an % 2 ? .0 : .5), z * lerp(1, j, e)); } cg.computeVertexNormals(); const col = []; const N0 = cg.attributes.normal; for (let i = 0; i < a.count; i++) { const s = ss(.25, .8, hash(Math.floor(i / 3), k) * .55 + (1 - (a.getY(i) - 1 - k * 1.02) / 2.4) * .5) * ss(0, .4, N0.getY(i)); const c = C('#0c241d').lerp(C('#c4d6ea'), s * .8); col.push(c.r, c.g, c.b); } cg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); kat.push([cg]); }
    const cam_ = new T.InstancedMesh(birlestir(kat), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide }), zayif ? 170 : 400); let c = 0, guard = 0; while (c < cam_.count && guard++ < 9000) { const x = (ra() - .5) * (guard % 2 ? 46 : 120), z = -528 - ra() * 150, yol = Math.abs(x - Math.sin(z * .06) * 1.2); const s = 1 + ra() * (yol < 11 ? .45 : 1.5); if (yol < 2.3 * s + 3 || (z < -628 && Math.abs(x) < 13) || (z < -600 && z > -640 && yol < 2.2 * s + 4)) continue; D.position.set(x, kar(x, z) - .2, z); D.rotation.set((ra() - .5) * .07, ra() * 6.3, (ra() - .5) * .07); D.scale.set(s, s * (1 + ra() * .45), s); D.updateMatrix(); cam_.setMatrixAt(c++, D.matrix); } cam_.count = c; cam_.castShadow = cam_.receiveShadow = true; cam_.frustumCulled = false; g.add(cam_);
    // Kulübe
    const kb = new T.Group(); kb.position.set(0, kar(0, -640) - .1, -640); g.add(kb); const od = [], kar_ = [], cyl = (x0, x1, y, z, r) => { const cg = new T.CylinderGeometry(r, r, x1 - x0, 9).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, y, z); return cg; }, renk = i => C(['#3b2416', '#46301e', '#33200f'][i % 3]);
    for (let i = 0; i < 10; i++) { const y = .3 + i * .56, dy = y > .2 && y < 4.7; if (dy) { const win = y > 1.8 && y < 3.6; if (win) { od.push([cyl(-7.4, -5.4, y, 0, .32), renk(i)], [cyl(-3, -1.35, y, 0, .32), renk(i)], [cyl(1.35, 3, y, 0, .32), renk(i)], [cyl(5.4, 7.4, y, 0, .32), renk(i)]); } else od.push([cyl(-7.4, -1.35, y, 0, .32), renk(i)], [cyl(1.35, 7.4, y, 0, .32), renk(i + 1)]); } else od.push([cyl(-7.4, 7.4, y, 0, .32), renk(i)]); for (const sx of [-6.7, 6.7]) od.push([new T.CylinderGeometry(.32, .32, 9, 9).rotateX(Math.PI / 2).translate(sx, y + .28, -4), renk(i + 2)]); }
    for (let i = 0; i < 6; i++) od.push([cyl(-6.6 + i * 1.15, 6.6 - i * 1.15, 5.9 + i * .56, 0, .32), renk(i)]);
    for (const s of [-1, 1]) { od.push([new T.BoxGeometry(9.8, .25, 11).rotateZ(-s * .46).translate(s * 4.1, 7.55, -3.6), C('#2a1a10')]); kar_.push([new T.BoxGeometry(9.9, .55, 11.2).rotateZ(-s * .46).translate(s * 4.15, 7.98, -3.6), C('#dfeaf8')]); od.push([new T.BoxGeometry(.28, 4.7, .8).translate(s * 1.38, 2.35, .05), C('#5a3a22')]); for (const x of [4.2]) od.push([new T.BoxGeometry(.12, 1.9, .3).translate(s * x, 2.7, .1), C('#5a3a22')], [new T.BoxGeometry(2.5, .12, .3).translate(s * x, 2.7, .1), C('#5a3a22')], [new T.BoxGeometry(2.7, .18, .7).translate(s * x, 1.65, .1), C('#5a3a22')]); }
    od.push([new T.BoxGeometry(3.2, .32, .9).translate(0, 4.75, .1), C('#5a3a22')], [new T.BoxGeometry(3.6, .3, 1.6).translate(0, 0, .8), C('#3b2416')]);
    const ahsap = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, bumpMap: bump, bumpScale: 1 }), kulube = new T.Mesh(birlestir([...od, ...kar_]), ahsap); kulube.receiveShadow = true; kb.add(kulube);
    kapiIsik = new T.MeshBasicMaterial({ color: '#000', fog: false }); const ic = new T.Mesh(new T.PlaneGeometry(13, 5.4).translate(0, 2.7, -2.6), kapiIsik); kb.add(ic);
    const camI = new T.MeshBasicMaterial({ color: C('#ff9a3a').multiplyScalar(1.5), fog: false }); for (const s of [-1, 1]) kb.add(new T.Mesh(new T.PlaneGeometry(2.4, 1.9).translate(s * 4.2, 2.7, -.05), camI));
    kapi = new T.Group(); kapi.position.set(-1.24, .15, .12); const kp = []; for (let i = 0; i < 5; i++) kp.push([new T.BoxGeometry(.47, 4.4, .16).translate(.25 + i * .497, 2.2, 0), C(['#6b2a1c', '#7a3122', '#5f2418'][i % 3])]); for (const y of [.8, 3.6]) kp.push([new T.BoxGeometry(2.4, .3, .1).translate(1.24, y, .12), C('#2a1410')]); kp.push([new T.SphereGeometry(.12, 12, 8).translate(2.2, 2.1, .22), C('#e8b04a')]); const km = new T.Mesh(birlestir(kp), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 })); km.receiveShadow = km.castShadow = true; kapi.add(km); kb.add(kapi);
    isikH = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a;varying vec2 v;void main(){float w=mix(.13,.48,1.-v.y);float e=smoothstep(w,w*.35,abs(v.x-.5));gl_FragColor=vec4(vec3(1.5,.68,.2)*e*pow(v.y,1.4)*a,1.);}' })); isikH.scale.set(9.5, 15, 1); isikH.rotation.x = -Math.PI / 2; isikH.position.set(0, .55, 7.8); kb.add(isikH);
    adam = new T.Group(); const sy = C('#0d0c10'), ap = [[new T.CylinderGeometry(.3, .5, 1.5, 12).translate(0, 1.35, 0), sy], [new T.SphereGeometry(.34, 14, 10).scale(1, .7, .8).translate(0, 2.05, 0), sy], [new T.SphereGeometry(.2, 14, 12).scale(1, 1.2, 1).translate(0, 2.45, 0), C('#8a6a58')], [new T.CylinderGeometry(.21, .24, .2, 12).translate(0, 2.66, 0), C('#15110f')], [new T.CylinderGeometry(.11, .1, .8, 8).translate(-.17, .4, 0), sy], [new T.CylinderGeometry(.11, .1, .8, 8).translate(.17, .4, 0), sy], [new T.CylinderGeometry(.09, .08, 1, 8).rotateZ(.35).translate(.52, 1.5, .1), sy], [new T.CylinderGeometry(.09, .08, 1, 8).rotateZ(-.2).translate(-.45, 1.45, 0), sy]]; const am = new T.Mesh(birlestir(ap), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); am.castShadow = true; adam.add(am, new T.Mesh(new T.SphereGeometry(.13, 12, 8).translate(.72, 1, .15), new T.MeshBasicMaterial({ color: C('#ffa040').multiplyScalar(4) }))); adam.scale.setScalar(1.15); g.add(adam);
    ['tık', 'tık', 'tık'].forEach((s, i) => etiketle(s, V(-4.6 + i * 4.6, 8.4 + (i % 2) * 2.4, -639), 3.47 + i * .05, 3.7 + i * .02, 'tik'));
  });
  await ilerleme(.6);

  // ---- 4: KILIÇ TARLASI ----
  const lava = (x, z) => noise(x * .06 + 50, z * .06) * 5 * ss(5, 26, Math.abs(x)) + noise(x * .3, z * .3) * .5 - .4 + 5 * Math.exp(-((x * x + (z + 900) ** 2) / 120));
  let buyuk, runeM, kaya; const g4 = grup(3.99, 5, g => {
    const n = zayif ? 90 : 160, geo = new T.PlaneGeometry(320, 300, n, n).rotateX(-Math.PI / 2).translate(0, 0, -900), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, lava(p.getX(i), p.getZ(i))); geo.computeVertexNormals(); g.add(new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U, vertexShader: S.lavaV, fragmentShader: S.lavaF })));
    // Kılıç: ucu y=0, kabzası yukarıda
    const kilic = (b, w, d) => { const y1 = b * .09, y2 = b * .74, yuz = (a, b_, c) => [...a, ...b_, ...c], pt = []; const kes = (y, k) => [[-w * k, y, 0], [0, y, d * k], [w * k, y, 0], [0, y, -d * k]], a = kes(y1, .8), c = kes(y2, 1), u = [0, 0, 0]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; pt.push(...yuz(u, a[j], a[i]), ...yuz(a[i], a[j], c[j]), ...yuz(a[i], c[j], c[i])); } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pt, 3)); bg.computeVertexNormals(); const s = b / 44, me = C('#8f93a3'), al = C('#8a5a2a');
      const list = [[bg, me], [new T.BoxGeometry(5.6 * s, 2.6 * s, 2.6 * s).translate(0, y2, 0), al], [new T.CylinderGeometry(.55 * s, .95 * s, 6.4 * s, 8).rotateZ(1.32).translate(-5 * s, y2 - .7 * s, 0), al], [new T.CylinderGeometry(.55 * s, .95 * s, 6.4 * s, 8).rotateZ(-1.32).translate(5 * s, y2 - .7 * s, 0), al], [new T.OctahedronGeometry(1.15 * s).translate(0, y2, 1.1 * s), C('#ff3010')], [new T.CylinderGeometry(.75 * s, .85 * s, 8 * s, 12).translate(0, y2 + 4.6 * s, 0), C('#2a0e0c')], [new T.OctahedronGeometry(1.7 * s, 1).translate(0, y2 + 9.6 * s, 0), al]]; for (const q of [-1, 1]) list.push([new T.OctahedronGeometry(1.05 * s, 1).translate(q * 8.2 * s, y2 - 1.6 * s, 0), al]); for (let i = 0; i < 6; i++) list.push([new T.TorusGeometry(.86 * s, .13 * s, 6, 14).rotateX(Math.PI / 2).translate(0, y2 + (1.6 + i * 1.1) * s, 0), C('#5a2a18')]); return birlestir(list); };
    const celik = new T.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .5, envMap: ortam.cehennem, envMapIntensity: 1.6, side: T.DoubleSide });
    buyuk = new T.Group(); buyuk.position.set(0, -1, -900); buyuk.add(new T.Mesh(kilic(46, 2.6, .75), celik)); runeM = new T.MeshBasicMaterial({ color: '#000' }); [...'SLAYERS'].forEach((ch, i) => { const [geo] = harfGeo(ch, 2.5, .12, .02); for (const y of [-1, 1]) { const m = new T.Mesh(geo, runeM); m.position.set(0, 28.6 - i * 3.15, y * .62); if (y < 0) m.rotation.y = Math.PI; buyuk.add(m); } }); g.add(buyuk);
    const ra = rnd(55), N = zayif ? 130 : 330, kk = new T.InstancedMesh(kilic(7, .42, .12), celik, N); let c = 0; while (c < N) { const a = ra() * 6.283, r = 9 + Math.sqrt(ra()) * 95, x = Math.cos(a) * r, z = -900 + Math.sin(a) * r; if (Math.abs(x) < 3.4 && z > -885 || Math.hypot(x + 9, z + 848) < 4 || Math.hypot(x - 15, z + 860) < 4 || Math.hypot(x - 4, z + 852) < 4) { if (z > -800) continue; else continue; } const s = .7 + ra() * 1.1; D.position.set(x, lava(x, z) - 1.5 * s, z); D.rotation.set((ra() - .5) * .75, ra() * 6.3, (ra() - .5) * .75); D.scale.setScalar(s); D.updateMatrix(); kk.setMatrixAt(c++, D.matrix); } kk.frustumCulled = false; g.add(kk);
    const kg = new T.IcosahedronGeometry(1, 2), kp = kg.attributes.position; for (let i = 0; i < kp.count; i++) { const x = kp.getX(i), y = kp.getY(i), z = kp.getZ(i), s = .7 + noise(x * 2 + 7, y * 2 + z * 3 + 9) * .6; kp.setXYZ(i, x * s, y * s, z * s); } kg.computeVertexNormals(); kaya = new T.InstancedMesh(kg, new T.MeshStandardMaterial({ color: '#2a1a1a', roughness: .8, flatShading: true }), 60); kaya.frustumCulled = false; g.add(kaya);
  });
  await ilerleme(.72);

  // ---- 5: DEV PLAK ----
  let plak, cubuk; const g5 = grup(4.99, 9, g => {
    const et = tex(512, 512, (c, w) => { const gr = c.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#ffcf6a'); gr.addColorStop(.6, '#ff5a2c'); gr.addColorStop(1, '#c2124a'); c.fillStyle = gr; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(42,10,21,.5)'; c.lineWidth = 3; for (const r of [232, 222]) { c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke(); } c.fillStyle = '#2a0a15'; c.textAlign = 'center'; c.font = '118px Anton'; c.fillText('RazdaL', 256, 190); c.font = '44px Anton'; c.fillText('@razdalreal', 256, 380); });
    plak = new T.Mesh(new T.CircleGeometry(26, 160), new T.ShaderMaterial({ uniforms: { ...U, uLabel: { value: et } }, vertexShader: S.plakV, fragmentShader: S.plakF, side: T.DoubleSide })); plak.position.set(0, 16, -1200); g.add(plak);
    cubuk = new T.InstancedMesh(new T.BoxGeometry(.9, 1, .9).translate(0, .5, 0), new T.MeshBasicMaterial(), 210); const a = C('#ff4a2a'), b = C('#ffb03a'), d = C('#e0208a'), m = new T.Color(); let i = 0; for (let k = 0; k < 3; k++) for (let j = 0; j < 70; j++) { const u = j / 69 * 2 - 1; m.copy(b).lerp(k === 1 ? a : d, Math.abs(u)); cubuk.setColorAt(i++, m.multiplyScalar(1.25 - k * .2)); } cubuk.frustumCulled = false; g.add(cubuk); yansit(g);
  });

  // ---- TOZ: kıvılcım, kar, altın tozu ----
  const TN = zayif ? 2200 : 6000, tg = new T.BufferGeometry(); { const r = rnd(3), p = new Float32Array(TN * 3), a = new Float32Array(TN); for (let i = 0; i < TN; i++) { p[i * 3] = r(); p[i * 3 + 1] = r(); p[i * 3 + 2] = r(); a[i] = r(); } tg.setAttribute('position', new T.BufferAttribute(p, 3)); tg.setAttribute('aR', new T.BufferAttribute(a, 1)); }
  const TU = { uOff: { value: V(0, 0, 0) }, uBox: { value: V(60, 40, 60) }, uSpotP: { value: V(0, 0, 0) }, uSpotD: { value: V(0, 0, -1) }, uTime: U.uTime, uSize: { value: 1 }, uTurb: { value: .3 }, uPx: { value: 800 }, uSpot: { value: 0 }, uCol: { value: new T.Color() }, uA: { value: 0 }, uTw: { value: 0 } };
  const toz = new T.Points(tg, new T.ShaderMaterial({ uniforms: TU, vertexShader: S.tozV, fragmentShader: S.tozF, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); toz.frustumCulled = false; toz.renderOrder = 20; sahne.add(toz);

  // ---- SON İŞLEME ----
  const HF = { type: T.HalfFloatType, depthBuffer: false }, kare = new T.Mesh(new T.PlaneGeometry(2, 2)), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), oS = new T.Scene(); kare.frustumCulled = false; oS.add(kare);
  const pas = (f, u) => new T.ShaderMaterial({ uniforms: u, vertexShader: S.quadV, fragmentShader: f, depthTest: false, depthWrite: false });
  const rtS = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: zayif ? 0 : 4 }), rtA = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }); U.uRef.value = rtA.texture;
  const NB = zayif ? 5 : 6, dn = [], up = []; for (let i = 0; i < NB; i++) { dn.push(new T.WebGLRenderTarget(4, 4, HF)); up.push(new T.WebGLRenderTarget(4, 4, HF)); }
  const mD = pas(S.downF, { tex: { value: null }, px: { value: new T.Vector2() }, first: { value: 0 } }), mU = pas(S.upF, { tex: { value: null }, base: { value: null }, px: { value: new T.Vector2() }, k: { value: .85 } });
  const F = { tex: { value: rtS.texture }, bloom: { value: up[0].texture }, rayT: { value: dn[1].texture }, uTime: U.uTime, uExp: { value: 1 }, uBloom: { value: .5 }, uVeil: { value: 0 }, uVeilC: { value: V(0, 0, 0) }, uRays: { value: 0 }, uCA: { value: .02 }, uAsp: { value: 1 }, uSunS: { value: new T.Vector2() } }, mF = pas(S.sonF.replaceAll('RAY', zayif ? '16' : '32'), F);
  const ciz = (m, rt) => { kare.material = m; R.setRenderTarget(rt); R.render(oS, oc); };

  let W = 0, HH = 0, olcek = 1, dik = false;
  let bk = '';
  function boyut() {
    W = innerWidth; HH = canvas.clientHeight || innerHeight; dik = W / HH < .85; const k = [W, HH, olcek, devicePixelRatio].join(); if (k === bk) return; bk = k; const pr = Math.min(devicePixelRatio || 1, zayif ? 1.5 : 1.75) * olcek, w = Math.max(2, Math.round(W * pr)), h = Math.max(2, Math.round(HH * pr));
    R.setPixelRatio(1); R.setSize(w, h, false); rtS.setSize(w, h); const a = zayif ? .35 : .5; rtA.setSize(Math.round(w * a), Math.round(h * a)); let x = w, y = h; for (let i = 0; i < NB; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); dn[i].setSize(x, y); up[i].setSize(x, y); }
    TU.uPx.value = h; F.uAsp.value = W / HH; dizHarf(dik);
  }
  addEventListener('resize', boyut); boyut();

  // Kamera eğrisi
  const pv = V(0, 0, 0), lv = V(0, 0, 0), K = {};
  function kamera(t) {
    let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++; const a = CAM[i], b = CAM[i + 1], h = b.t - a.t || 1e-6, u = clamp((t - a.t) / h), z = i && CAM[i - 1].t < a.t ? CAM[i - 1] : null, y = i + 2 < CAM.length && CAM[i + 2].t > b.t ? CAM[i + 2] : null;
    const her = (A, B, Z, Y) => { const ma = Z === null ? (B - A) / h : (B - Z) / (b.t - z.t), mb = Y === null ? (B - A) / h : (Y - A) / (y.t - a.t), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * A + (u3 - 2 * u2 + u) * h * ma + (-2 * u3 + 3 * u2) * B + (u3 - u2) * h * mb; };
    for (let k = 0; k < 3; k++) { pv.setComponent(k, her(a.p[k], b.p[k], z ? z.p[k] : null, y ? y.p[k] : null)); lv.setComponent(k, her(a.l[k], b.l[k], z ? z.l[k] : null, y ? y.l[k] : null)); }
    const e = ss(0, 1, u); K.f = lerp(a.f, b.f, e); K.s = lerp(a.s, b.s, e); K.m = lerp(a.m, b.m, e);
  }
  const yon = V(0, 0, 0), tmp = V(0, 0, 0), yans = V(0, 0, 0), fare = { x: 0, y: 0, hx: 0, hy: 0 }, fn = V(0, 0, 0); let cakis = 0, sonraki = 4, flash = 0, sonGece = false;
  addEventListener('pointermove', e => { fare.hx = e.clientX / innerWidth * 2 - 1; fare.hy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const muzik = (i, t) => .5 + .5 * Math.sin(t * 2.1 + i * .7) * Math.sin(t * 1.3 + i * .31) + .35 * Math.sin(t * 5.2 + i * 1.9);

  let zaman = 0; const dunya = { t: 0, perde: 0, olay: null };
  dunya.kare = (t, dt) => {
    dunya.t = t; const hiz = sakin.matches ? .25 : 1; zaman += dt * hiz; const z = zaman; U.uTime.value = z; hava(t); kamera(t);
    fare.x += (fare.hx - fare.x) * Math.min(1, dt * 4); fare.y += (fare.hy - fare.y) * Math.min(1, dt * 4);
    const por = clamp((1.25 - W / HH) / .75); if (por) pv.sub(lv).multiplyScalar(lerp(1, K.m, por)).add(lv); if (t < .5 && dik) lv.y += 6 * (1 - ss(.3, .5, t));
    const yaw = tmp.subVectors(lv, pv), uz = Math.min(yaw.length(), 40); cam.position.copy(pv); const sag = V(-yaw.z, 0, yaw.x).normalize(); const py = sakin.matches ? 0 : 1;
    cam.position.addScaledVector(sag, fare.x * uz * .028 * py); cam.position.y += (-fare.y * uz * .016 + Math.sin(z * .6) * .05) * py; if (t < 1.9 || t >= 5) cam.position.y = Math.max(cam.position.y, 2.2);
    cam.lookAt(lv); cam.aspect = W / HH; cam.fov = 2 * Math.atan(Math.tan(K.f * Math.PI / 360) * clamp(1.2 / cam.aspect, 1, 1.7)) * 180 / Math.PI;
    const s = W / HH > 1.05 ? K.s : 0, sy = dik ? Math.abs(K.s) * .95 : 0; cam.setViewOffset(W, HH, -s * W, sy * HH, W, HH); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    gunes.position.copy(cam.position).addScaledVector(H.kd, 60); gunes.target.position.copy(cam.position);
    for (const g of [g0, g1, g2, g3, g4, g5]) g.visible = t >= g.userData.a && t < g.userData.b;
    deniz.visible = t < 2.5 || t >= 5; const yk = deniz.visible && (t < 2.05 || t >= 5); U.uRefOn.value = yk ? 1 : 0;

    if (g0.visible) { const a = ss(.3, .95, t); harfler.forEach((m, i) => { const u = m.userData, d = u.x < 0 ? -1 : 1, b = Math.sin(z * .8 + i * .9) * .28; if (dik) { m.position.set(u.x * (1 + a * 1.4), u.y + b + (u.k ? -a * 26 : a * 30), 0); m.rotation.set(0, 0, d * a * .3); } else { m.position.set(u.x + d * a * a * 34, u.y + b - a * a * (4 + Math.abs(u.x) * .1), 0); m.rotation.set(0, -d * a * .7, -d * a * .22 + Math.sin(z * .6 + i) * .008); } }); }
    U.uShore.value = ss(1, 1.36, t) * (1 - ss(1.95, 2.1, t));
    if (g1.visible) {
      for (const m of iller) { const u = m.userData, k = clamp((t - .86 - (u.cx + 58) / 118 * .3 - hash(u.cx, u.cy) * .05) / .2); m.position.y = -8 + 7.8 * back(k); m.visible = k > 0; }
      igne.forEach((n, i) => { const k = back((t - 1.26 - i * .035) / .1); n.visible = k > .01; n.scale.setScalar(Math.max(k, .001) * 1.05); n.rotation.y = Math.sin(z + i) * .3; });
      rota.forEach((m, i) => { const k = clamp((t - 1.36 - i * .05) / .06); m.visible = k > 0; m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * k / 36) * 36); });
      for (const m of balon) { const u = m.userData, k = ss(1.24 + u.f * .015, 1.6 + u.f * .015, t); m.visible = k > 0; m.position.set(u.x + Math.sin(z * .15 + u.f) * .7, 2 + u.y * k + Math.sin(z * .5 + u.f * 2) * .3, u.z); }
    }
    if (g2.visible) {
      tunel.rotation.z += 0; tunel.up.set(Math.sin((t - 2.5) * 1.1 + Math.sin(z * .12) * .12), Math.cos((t - 2.5) * 1.1 + Math.sin(z * .12) * .12), 0); tunel.lookAt(0, 120, -392);
      yildiz.lookAt(cam.position); yildiz.rotateY(Math.sin(z * .7) * .3 + (1 - ss(2, 2.45, t)) * 5); yildiz.rotateZ(Math.sin(z * .5) * .06); yildiz.scale.setScalar(1 + Math.sin(z * 1.6) * .015);
      for (let i = 0; i < para.count; i++) { const a = i * 2.399, r = 5 + hash(i, 2) * 30, y = ((hash(i, 5) * 70 - z * (3 + hash(i, 7) * 4)) % 70 + 70) % 70 - 35; D.position.set(Math.cos(a) * r, 120 + y, -380 + Math.sin(a) * r * .8 + hash(i, 9) * 26); D.rotation.set(z * (1 + hash(i, 3)) + i, z * 1.4 + i, 0); D.scale.setScalar(.5 + hash(i, 4) * .7); D.updateMatrix(); para.setMatrixAt(i, D.matrix); } para.instanceMatrix.needsUpdate = true;
    }
    let acik = 0; const gece = t >= 3 && t < 4; TU.uSpot.value = gece ? 1 : 0;
    if (gece) {
      acik = ss(3.7, 3.88, t); kapi.rotation.y = -acik * 1.95; const tit = t > 3.35 && t < 3.44 ? (Math.sin(t * 900) > -.2 ? .05 : 1) : 1, son = 1 - ss(3.74, 3.86, t) * .8;
      adam.visible = t > 3.05 && t < 3.395 || t > 3.44 && t < 3.7; if (t < 3.4) { adam.position.set(.1, 0, -597); } else adam.position.set(4.3, 0, -633); adam.position.y = kar(adam.position.x, adam.position.z); adam.lookAt(cam.position.x, adam.position.y, cam.position.z);
      fener.position.copy(cam.position).add(tmp.set(.5, -.5, 0)); fn.subVectors(lv, cam.position).normalize(); fn.addScaledVector(sag, fare.x * .34 + Math.sin(z * .9) * .015 + K.s * -.1); fn.y += -fare.y * .2 + Math.sin(z * 1.3) * .012 - .03; fn.normalize(); fener.target.position.copy(fener.position).addScaledVector(fn, 20); fener.intensity = 26 * tit * son;
      TU.uSpotP.value.copy(fener.position); TU.uSpotD.value.copy(fn); sicak.position.set(0, 3, -637.6); sicak.intensity = 8 + acik * 130; kapiIsik.color.copy(tmp.set(4.5, 2.1, .7) && C('#ff9a3c')).multiplyScalar(.25 + acik * 5); isikH.material.uniforms.a.value = acik * .9; R.shadowMap.needsUpdate = true;
    } else { fener.intensity = 0; sicak.intensity = 0; if (sonGece) R.shadowMap.needsUpdate = false; } sonGece = gece;
    if (gece && dunya.olay) dunya.olay(t);
    flash = 0; if (g4.visible) {
      if (!sakin.matches) { if (z > sonraki) { cakis = z; sonraki = z + 6 + Math.random() * 6; } const y = z - cakis; flash = y < .9 ? Math.exp(-y * 5) * (y < .1 ? y * 10 : 1) : 0; }
      const k = ss(4.1, 4.75, t); runeM.color.setRGB(5, 1.1, .16).multiplyScalar(.08 + k * (.85 + .15 * Math.sin(z * 2))); for (let i = 0; i < 60; i++) { const a = i * 2.399 + z * (.03 + hash(i, 1) * .04), r = 14 + hash(i, 2) * 40; D.position.set(Math.cos(a) * r, 6 + hash(i, 3) * 44 + Math.sin(z * .4 + i) * 1.2 + k * 5, -900 + Math.sin(a) * r); D.rotation.set(z * .2 + i, i * 2, z * .13); D.scale.setScalar(.4 + hash(i, 4) ** 3 * 3.4); D.updateMatrix(); kaya.setMatrixAt(i, D.matrix); } kaya.instanceMatrix.needsUpdate = true;
    } U.uFlash.value = flash;
    if (g5.visible) { plak.rotation.z = -z * .7; plak.rotation.y = 0; const br = ss(5, 5.3, t); U.uBeat.value = .5 + .5 * Math.sin(z * 5.2) ** 8; let i = 0; for (let k = 0; k < 3; k++) for (let j = 0; j < 70; j++) { const a = Math.PI * (j / 69) , r = 32 + k * 9, h = (2.2 + Math.max(0, muzik(Math.abs(j - 34.5) * .55 + k * 9, z)) * (9 - k * 2.6)) * br * (.6 + .4 * Math.sin(a)); D.position.set(Math.cos(a) * r, -1.6, -1200 + Math.sin(a) * r * .8); D.rotation.set(0, -a, 0); D.scale.set(1, Math.max(h, .01), 1); D.updateMatrix(); cubuk.setMatrixAt(i++, D.matrix); } cubuk.instanceMatrix.needsUpdate = true; }

    TU.uCol.value.copy(H.tc); TU.uA.value = H.ta; TU.uSize.value = H.ts; TU.uTurb.value = H.tt; TU.uTw.value = H.tw; TU.uOff.value.addScaledVector(H.tv, dt * hiz); toz.visible = H.ta > .01; if (gece) TU.uBox.value.set(34, 24, 40); else TU.uBox.value.set(80, 50, 80);

    // Perde: bölümler arası geçiş
    let pr = 0; for (const [m, c, w] of PERDE) { const k = 1 - ss(0, w, Math.abs(t - m)); if (k > pr) { pr = k; const x = C(c).convertLinearToSRGB(); F.uVeilC.value.set(x.r, x.g, x.b); } } if (dunya.perde > pr) { pr = dunya.perde; F.uVeilC.value.set(.03, .015, .03); } F.uVeil.value = pr;
    F.uExp.value = H.exp * 1.05; F.uBloom.value = H.bloom; F.uCA.value = .035 + pr * .3;
    if (gece) tmp.set(0, 2.6, -641); else tmp.copy(cam.position).addScaledVector(U.uSunDir.value, 500); if (g2.visible && t > 2.1) tmp.set(0, 120, -392); if (t >= 5) tmp.copy(plak.position); cam.getWorldDirection(yon); const on = clamp(yans.subVectors(tmp, cam.position).normalize().dot(yon) * 3 - 1.4); tmp.project(cam); F.uSunS.value.set(tmp.x * .5 + .5, tmp.y * .5 + .5); F.uRays.value = (gece ? acik * 1.3 : H.rays) * on;

    // Etiketler
    for (const e of etiket) { const g = t > e.a && t < e.b; if (g !== e.on) { e.on = g; e.e.classList.toggle('on', g); } if (g) { tmp.copy(e.p).project(cam); e.e.style.visibility = !dik && W > 900 && e.a > 1 && e.a < 2 && t > 1.28 && tmp.x < -.12 ? 'hidden' : ''; e.e.style.transform = `translate(-50%,-50%) translate(${((tmp.x * .5 + .5) * W).toFixed(1)}px,${((-tmp.y * .5 + .5) * HH).toFixed(1)}px)`; } }

    // Suyun aynası
    if (yk) {
      ayna.matrixAutoUpdate = true; ayna.position.copy(cam.position); ayna.position.y *= -1; cam.getWorldDirection(yon); tmp.copy(cam.position).add(yon); tmp.y *= -1; ayna.up.set(0, 1, 0); ayna.lookAt(tmp); ayna.projectionMatrix.copy(cam.projectionMatrix); ayna.projectionMatrixInverse.copy(cam.projectionMatrixInverse); ayna.updateMatrixWorld();
      U.uRefM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(ayna.projectionMatrix).multiply(ayna.matrixWorldInverse);
      U.uRef.value = null; R.setRenderTarget(rtA); R.clear(); R.render(sahne, ayna); U.uRef.value = rtA.texture;
    }
    R.setRenderTarget(rtS); R.clear(); R.render(sahne, cam);
    let src = rtS; for (let i = 0; i < NB; i++) { mD.uniforms.tex.value = src.texture; mD.uniforms.px.value.set(1 / src.width, 1 / src.height); mD.uniforms.first.value = i ? 0 : 1; ciz(mD, dn[i]); src = dn[i]; }
    for (let i = NB - 2; i >= 0; i--) { mU.uniforms.tex.value = src.texture; mU.uniforms.base.value = dn[i].texture; mU.uniforms.px.value.set(1 / src.width, 1 / src.height); ciz(mU, up[i]); src = up[i]; }
    ciz(mF, null);
  };
  // Takılmasın diye her bölümü bir kez önceden çiz
  const duraklar = [.1, 1.5, 2.5, 3.5, 4.5, 5.5]; const eo = olcek; olcek = .15; boyut(); for (let i = 0; i < duraklar.length; i++) { dunya.kare(duraklar[i], .016); await ilerleme(.76 + i * .04); } olcek = eo; boyut();
  // Yavaş bilgisayarda çözünürlüğü kendiliğinden düşür
  let top = 0, say = 0, once = 0, bitti = !!q; dunya.olc = dt => {
    if (bitti || ++say < 30) return; top += dt; if (say < 90) return; const ort = top / 61; say = top = 0;
    if (once && ort > once * .93) { olcek = Math.min(1, olcek / .8); bitti = true; boyut(); return; } // düşürmek işe yaramadı: ekran zaten 30 Hz
    if (ort > .024 && olcek > .5) { once = ort; olcek *= .8; boyut(); } else once = 0;
  };
  return dunya;
}
