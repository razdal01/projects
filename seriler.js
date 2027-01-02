/* Profil serileri. Ölçüler mm, ağırlıklar kg/m. Yeni seri eklemek için bir kayıt daha yazmak yeterli. */
(function (kok) {
  const ortak = { duvarPayi: 5, tavanPayi: 5, camEnEk: 0, camBoyEk: 0, bazaEk: 0, kasaEk: 0, yanEk: 0, citaEk: 0, testere: 5, vidaAra: 400, teker: 2 };
  const SERI = {
    gold: {
      ad: 'Gold serisi', aciklama: 'Tek camlı katlanır sistem, 8 veya 10 mm cam.',
      kaynak: 'Profil kodları, ağırlıklar, stok boyları ve kanat sınırları Balcosan Gold kataloğundandır. Katalog kesim payı vermediği için profil ölçüleri ve paylar yaklaşıktır.',
      p: { ...ortak, tip: 0, cita: 0, cam: 8, bosluk: 0, kasaG: 52, altKasa: 61, ustKasa: 61, yan: 22, yanG: 22, bazaG: 28, bazaH: 46, camGir: 20, kasaBosluk: 5, kanatAra: 3, ilkEk: 0, kucukPay: 25, buyukPay: 15, citaG: 14, citaGir: 10,
        stok: 6500, stokYan: 6000, maxEn: 700, maxBoy: 2800, maxH: 3500, maxKg: 45, kgKasa: 1.54, kgBaza: .97, kgYan: .5, kgCita: 0 },
      kod: { kKasa: '401', kBaza: '402', kYan: '404', kCita: '' }, renk: 'Antrasit', islem: 'temperli, dört kenarı rodajlı'
    },
    orion: {
      ad: 'Kupa Orion', aciklama: 'Isıcamlı katlanır sistem, 28 mm cam (4+20+4).',
      kaynak: 'Profil ölçüleri, kodlar, ağırlıklar ve sınırlar Kupa 2020 teknik kataloğundandır. Cam payları katalogdaki 1/2 ölçekli montaj kesitinden ölçüldü. Köşe kapak payları (küçük 2,5 cm, büyük 1,5 cm) ile baza ve çıta boylarını Kupa kesim programıyla doğrulayın.',
      p: { ...ortak, tip: 1, cita: 1, cam: 28, bosluk: 20, kasaG: 47.4, altKasa: 66.6, ustKasa: 66.6, yan: 28, yanG: 18.6, bazaG: 37, bazaH: 37.4, camGir: 18.3, kasaBosluk: 2.3, kanatAra: 12.5, ilkEk: 25.6, kucukPay: 25, buyukPay: 15, citaG: 14.4, citaGir: 10.2,
        stok: 6500, stokYan: 6500, maxEn: 750, maxBoy: 3000, maxH: 3000, maxKg: 0, kgKasa: 1.7, kgBaza: .848, kgYan: .554, kgCita: .42 },
      kod: { kKasa: 'KPO-RP-01', kBaza: 'KPO-BP-02', kYan: 'KPO-YKP-03', kCita: 'KPO-AÇP-05' }, renk: 'Antrasit', islem: 'iki camı temperli ısıcam'
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SERI; else kok.SERI = SERI;
})(typeof self !== 'undefined' ? self : this);
