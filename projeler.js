// PROJELER: yazıları ve linkleri buradan değiştir.
// İlk beş proje sırayla 3D bölümlere bağlı (harita, kartlar, orman, kılıçlar, plak), sıralarını bozma.
// Altına eklediğin projeler sayfanın sonundaki listede görünür.
// repo: GitHub'daki depo adı (listede iki kez çıkmasın diye)   renk: düğmenin rengi
const PROJELER = [
  {
    repo: 'turkiye-kesfi', ad: 'Türkiye Keşfi', tur: '3D gezi haritası', renk: '#ffd34a',
    link: 'https://razdal01.github.io/turkiye-kesfi/',
    yazi: "81 ilde 4.000'den fazla gezilecek yer. Haritadan seç, gittiklerini işaretle, gezi rotanı çıkar.",
    dugme: 'Haritayı aç',
  },
  {
    repo: 'draft', ad: '$20 Draft', tur: 'Açık artırma oyunu', renk: '#ffc61a',
    link: 'https://razdal01.github.io/draft/',
    yazi: '2-4 kişi, sınırlı bütçe. Teklif ver, pas geç, futbolculardan film karakterlerine kendi kadronu kur.',
    dugme: 'Oyna',
  },
  {
    repo: 'kapiyi-ac', ad: 'Kapıyı Aç', tur: '3D korku oyunu', renk: '#ffb45c',
    link: 'https://github.com/razdal01/kapiyi-ac/releases/latest',
    yazi: 'Karlı bir gece, bir fener ve senin seçimlerin. Kulaklığını tak, ışığı kapat.',
    dugme: 'Windows için indir',
  },
  {
    repo: 'slayers', ad: 'SlayerS', tur: 'Web tarayıcı', renk: '#ff7a3c',
    link: 'https://github.com/razdal01/slayers',
    yazi: "Kendi web tarayıcı projem. Henüz yayında değil, şimdilik GitHub'daki deposu açılıyor.",
    dugme: "GitHub'da gör",
  },
  {
    repo: 'razdal01.github.io', ad: 'RazdaL', tur: 'Bio sayfam', renk: '#ff9a5c',
    link: 'https://razdal01.github.io/',
    yazi: 'İlk web sitem. Müziğim ve sosyal hesaplarım tek kartta.',
    dugme: 'Sayfaya git',
  },
];

// Burada adı geçen depolar sondaki listeye kendiliğinden eklenmez.
const GIZLE = ['projects'];
