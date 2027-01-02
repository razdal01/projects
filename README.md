# projects

## Cam balkon programları

`programlar/` içindeki iki program birbirinden bağımsızdır ve çift tıklayınca tarayıcıda açılır:

- `cam-balkon-gold.html`: Gold serisi, tek cam.
- `cam-balkon-orion.html`: Kupa Orion, 28 mm ısıcam.

`programlar/degisiklikler.html`: yapılan değişikliklerin ve bekleyen işlerin notları (elle yazılır).

İki program aynı kaynaktan `node derle.js` ile üretilir. Kaynağı değiştirince yeniden çalıştırın.

- `seriler.js`: profil serileri; ölçü, pay, ağırlık ve kodlar.
- `hesap.js`: düz, L, U ve açılı balkon için cam, profil ve aksesuar hesabı (mm); delik denetimi; plan geometrisi.
- `cizim.js`: SVG teknik çizimler.
- `sahne.js`: üç boyutlu sahne (three.js r160, `vendor/`).
- `cikti.js`: müşteriye verilen A4 sayfaları.
- `gunluk.js`: kullanıcının değiştirdiklerinin notu; iki hâl arasındaki farkı bulur ve listeler. Kayıt `…-gunluk` anahtarında, `degisiklikler.html` de onu okur.
- `uygulama.js`: form, kayıtlı işler, listeler ve indirme.

Çok cepheli balkonda kollar A'dan başlayarak adlanır (en çok 24 kol). `takim` aynı balkondan kaç adet yapılacağıdır; miktarlar ve fiyat onunla çarpılır.

Köşede her kolun ucu ayrı kapak alır (`kapSol`, `kapSag`: `kucuk` ya da `buyuk`). Paylar `kucukPay` ve `buyukPay`, köşe ekseninden cama, 90° için.
