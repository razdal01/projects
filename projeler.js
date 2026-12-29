// PROJELER: yeni proje eklemek için bir satır kopyala, değiştir, kaydet.
// repo  : GitHub'daki depo adı (aynı proje altta ikinci kez çıkmasın diye)
// cizim : cizim.js içindeki resmin adı (harita, yildiz, muzik, kilic)
const PROJELER = [
  {
    repo: 'turkiye-kesfi', ad: 'Türkiye Keşfi', cizim: 'harita',
    link: 'https://razdal01.github.io/turkiye-kesfi/',
    yazi: "81 ilde 4.000'den fazla gezilecek yer. Haritadan seç, gittiklerini işaretle, gezi rotanı çıkar.",
    dugme: 'Haritayı aç',
  },
  {
    repo: 'draft', ad: '$20 Draft', cizim: 'yildiz',
    link: 'https://razdal01.github.io/draft/',
    yazi: '2-4 kişilik açık artırma oyunu. Bütçeni böl, teklif ver, futbolculardan film karakterlerine kendi kadronu kur.',
    dugme: 'Oyna',
  },
  {
    repo: 'razdal01.github.io', ad: 'RazdaL', cizim: 'muzik',
    link: 'https://razdal01.github.io/',
    yazi: 'Bio sayfam ve ilk web sitem. Müziğim ve sosyal hesaplarım tek kartta.',
    dugme: 'Sayfaya git',
  },
  {
    repo: 'slayers', ad: 'SlayerS', cizim: 'kilic',
    link: 'https://github.com/razdal01/slayers',
    yazi: "Web tarayıcı projem. Henüz yayında değil, şimdilik GitHub'daki deposu açılıyor.",
    dugme: "GitHub'da gör",
  },
];

// Burada adı geçen depolar "yeni eklediklerim" listesinde gösterilmez.
const GIZLE = ['projects'];
