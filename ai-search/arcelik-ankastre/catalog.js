// Arçelik built-in (ankastre) products, read from arcelik.com.tr on 17 Dec 2026: the category listings (fırın, ocak, davlumbaz,
// aspiratör, mikrodalga) and each product page's JSON-LD (price, list price, stock, color) and technical table.
// Left out: the 6 ready-made sets, the dishwashers and the fridges (the site's bot protection refused those pages).
// One row per product: cat¦code¦model¦type¦url¦price¦list price¦in stock (1/0)¦site color¦width cm¦specs (|-separated, per cat):
//   firin: volume|functions|steam|wi-fi|meat probe|A Fry|telescopic rails|energy|catalytic walls|display
//   ocak: type|zones|surface|width|frame|controls
//   davlumbaz / aspirator: type|width|max airflow|min noise|energy|controls|speeds|motor
//   mikrodalga: build|litres|power|grill|kind
// Photos are Arçelik's, by product code: /media/resize/<code>_MDM2_LOW_1.png/…, or the file named in PHOTO below.
// Spec values shortened for the chat (display names, "(60 cm ile Aynı Alana Montaj Kolaylığı)"); a hood type the site left empty
// is taken from its sibling models (ADE → Eğimli, ADT → T Tipi, P 27 → Piramit).
window.ROWS = `
firin¦7768270262¦AFC 541 B¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-541-b-ankastre-firin¦41999¦45499¦0¦Siyah¦59.0¦72 L|13|Mevcut Değil|Wi-Fi|||1 Seviye Tam Açılır|A+||LED Display - Touch Control
firin¦7768270264¦AFC 541 G¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-541-g-ankastre-firin¦40999¦44499¦0¦Gri Cam Yüzey (Grion)¦59.0¦72 L|13|Mevcut Değil|Wi-Fi|||1 Seviye Tam Açılır|A+||LED Display - Touch Control
firin¦7768270252¦AFC 220 G1¦Ankastre Standart Fırın¦/ankastre-standart-firin/afc-220-g1-ankastre-firin¦20999¦¦0¦Gri Cam Yüzey (Grion)¦59.0¦72 L|6|Mevcut Değil|||||A||Mekanik Programlanabilir Saat
firin¦7768270254¦AFC 222 HBD1¦Ankastre Standart Fırın¦/ankastre-standart-firin/afc-222-hbd1-ankastre-firin¦20499¦¦0¦Harmony Beyaz¦59.0¦72 L|6|Mevcut Değil|||||A||Mekanik Programlanabilir Saat
firin¦7768280121¦AFC 331 B¦Ankastre Fırın¦/ankastre-firin/afc-331-b-ankastre-firin¦28499¦30499¦0¦Beyaz¦59.0¦72 L|6|Mevcut Değil|||||A||LED Display - Touch Control
firin¦7768280120¦AFC 331 S¦Ankastre Fırın¦/ankastre-firin/afc-331-s-ankastre-firin¦26999¦28999¦1¦Siyah¦59.0¦72 L|6|Mevcut Değil|||||A||LED Display - Touch Control
firin¦7768280113¦AFC 121 SR¦Ankastre Fırın¦/ankastre-firin/afc-121-sr-ankastre-firin¦17499¦¦0¦Siyah¦59.0¦66 L|6|Mevcut Değil|||||A||
firin¦7768280106¦AFC 691 B¦Yapay Zeka Destekli Kameralı Ankastre Fırın¦/yapay-zeka-destekli-kamerali-ankastre-firin/afc-691-b-ankastre-firin¦61899¦¦0¦Beyaz¦59.0¦72 L|15|SteamWell Plus Otomatik Buhar Destekli Pişirme|Wi-Fi|Var||1 Seviye Tam Açılır|A+||Dokunmatik Ekran
firin¦7779420292¦AFC 472 B¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-472-b-ankastre-firin¦51799¦58799¦0¦Beyaz¦59.0¦72 L|15|SteamWell Plus Otomatik Buhar Destekli Pişirme|Wi-Fi|Var|Var|2 Seviye|A++|Var|Dokunmatik Ekran
firin¦7779320240¦AFC 472 G¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-472-g-ankastre-firin¦57499¦¦1¦Gri Cam Yüzey (Grion)¦59.0¦72 L|15|SteamWell Plus Otomatik Buhar Destekli Pişirme|Wi-Fi|Var|Var|2 Seviye|A++|Var|Dokunmatik Ekran
firin¦7779420296¦AFC 341 S¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-341-s-ankastre-firin¦31999¦34499¦1¦Siyah¦59.0¦72 L|8|SteamGood Buhar Destekli Pişirme||||1 Seviye|A||LED Display - Touch Control
firin¦7779420294¦AFC 331 G¦Ankastre Standart Fırın¦/ankastre-standart-firin/afc-331-g-ankastre-firin¦27999¦29999¦0¦Gri Cam Yüzey (Grion)¦59.0¦72 L|6|Mevcut Değil|||||A||LED Display - Touch Control
firin¦7779420289¦AFC 362 G¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-362-g-ankastre-firin¦38499¦40999¦1¦Gri Cam Yüzey (Grion)¦59.0¦72 L|9|SteamWell Buhar Destekli Pişirme|Wi-Fi||Var|1 Seviye|A+|Var|LED Display - Touch Control
firin¦859991734730¦AFC 45 MD S¦45 cm Mikrodalga Ankastre Fırın¦/45-cm-mikrodalga--ankastre-firin/afc-45-md-s-ankastre-firin¦39399¦41899¦1¦¦60.0¦|||||||||
firin¦859991734750¦AFC 45 MD B¦45 cm Mikrodalga Ankastre Fırın¦/45-cm-mikrodalga--ankastre-firin/afc-45-md-b-ankastre-firin¦40199¦42699¦1¦¦60.0¦|||||||||
firin¦7768270204¦AFC 330 G¦Ankastre Standart Fırın¦/ankastre-standart-firin/afc-330-g-ankastre-firin¦27999¦29999¦0¦Gri Cam Yüzey (Grion)¦59.0¦72 L|6|Mevcut Değil|||||A||LED Display - Touch Control
firin¦7768270195¦AFC 120 S¦Ankastre Standart Fırın¦/ankastre-standart-firin/afc-120-s-ankastre-firin¦14849¦¦0¦Siyah¦59.0¦80 L|4|Mevcut Değil|||||A||
firin¦7779420287¦AFC 362 B¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-362-b-ankastre-firin¦38999¦41499¦1¦Beyaz¦59.0¦72 L|9|SteamWell Buhar Destekli Pişirme|Wi-Fi||Var|1 Seviye|A+|Var|LED Display - Touch Control
firin¦7779420288¦AFC 362 S¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-362-s-ankastre-firin¦37499¦39999¦1¦Siyah¦59.0¦72 L|9|SteamWell Buhar Destekli Pişirme|Wi-Fi||Var|1 Seviye|A+|Var|LED Display - Touch Control
firin¦7768270256¦AFC 341 B1¦Buhar Destekli Fırın¦/buhar-destekli-firin/afc-341-b1-ankastre-firin¦33499¦35999¦1¦Beyaz¦59.0¦72 L|8|SteamGood Buhar Destekli Pişirme||||1 Seviye|A||LED Display - Touch Control
ocak¦7763680103¦OCD K 651 EB¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-eb-ankastre-ocak¦21499¦21999¦1¦Beyaz¦65.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7757189027¦OI 602-1 YS¦İndüksiyonlu Ocak¦/induksiyonlu-ocak/oi-602-1-ys-ankastre-ocak¦34999¦38399¦0¦Siyah¦58.0¦İndüksiyonlu Ocak|4 Gözü İndüksiyon (1 Flexi Bölme)|Cam|60 cm||Dokunmatik Kontrol / Sağ Ön
ocak¦7763680120¦OCD K 651 DWYB¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-dwyb-ankastre-ocak¦35099¦36599¦1¦Beyaz¦65.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7761970110¦OI 90213 S¦İndüksiyonlu Ocak¦/induksiyonlu-ocak/oi-90213-s-ankastre-ocak¦129299¦149299¦0¦Siyah¦91.0¦İndüksiyonlu Ocak|11 bölge, 3 flexi bölme|Cam|90 cm||Dokunmatik Kontrol / Ön
ocak¦7757180102¦DOI 802 S¦Entegre Davlumbazlı Ocak¦/entegre-davlumbazli-ocak/doi-802-s-ankastre-ocak¦104799¦124799¦0¦Siyah¦82.0¦İndüksiyonlu Ocak|4 Gözü İndüksiyon (2 Flexi Bölme)|Cam|80 cm||Dokunmatik Kontrol / Ön
ocak¦7757180101¦DOI 602 S¦Entegre Davlumbazlı Ocak¦/entegre-davlumbazli-ocak/doi-602-s-ankastre-ocak¦98199¦118199¦1¦Siyah¦60.0¦İndüksiyonlu Ocak|4 Gözü İndüksiyon (2 Flexi Bölme)|Cam|60 cm||Dokunmatik Kontrol / Ön
ocak¦7762670102¦OV 647 TSI¦Vitroseramik Ocak¦/vitroseramik-ocak/ov-647-tsi-ankastre-ocak¦64899¦¦1¦Siyah¦58.0¦Vitroseramik Ocak|4 Gözü Vitroseramik|Cam|60 cm||Dokunmatik Kontrol / Ön
ocak¦7762770103¦OV 6024 B¦Vitroseramik Ocak¦/vitroseramik-ocak/ov-6024-b-ankastre-ocak¦54499¦55999¦0¦Beyaz¦58.0¦Vitroseramik Ocak|4 Gözü Vitroseramik|Cam|60 cm||Dokunmatik Kontrol / Ön
ocak¦7785070161¦OMD D 752 DWI¦Gazlı Metal Tablalı Ocak¦/gazli-metal-tablali-ocak/omd-d-752-dwi-ankastre-ocak¦40999¦42499¦1¦İnoks¦75.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Paslanmaz Çelik|75 cm|Çerçevesiz|Düğmeden Kontrol / Ön
ocak¦7763680122¦OCD K 651 DWYS¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-dwys-ankastre-ocak¦34099¦35599¦1¦Siyah¦65.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Cam|65 cm|Dark Inox|Düğmeden Kontrol / Yan
ocak¦7763680132¦OCD K 752 EWS¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-752-ews-ankastre-ocak¦32499¦33999¦1¦Siyah¦75.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Cam|75 cm|Çerçevesiz|Düğmeden Kontrol / Ön
ocak¦7763680130¦OCD K 752 EWB¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-752-ewb-ankastre-ocak¦33599¦35099¦1¦Beyaz¦75.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Cam|75 cm|Çerçevesiz|Düğmeden Kontrol / Ön
ocak¦7763680131¦OCD K 752 EWG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-752-ewg-ankastre-ocak¦33099¦34599¦1¦Gri Cam Yüzey (Grion)¦75.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Cam|75 cm|Çerçevesiz|Düğmeden Kontrol / Ön
ocak¦7763680121¦OCD K 651 DWYG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-dwyg-ankastre-ocak¦34599¦36099¦1¦Gri Cam Yüzey (Grion)¦65.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763570201¦OXD T 602 ES¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/oxd-t-602-es-ankastre-ocak¦32099¦33599¦1¦Siyah¦60.0¦Elektrikli ve Gazlı Ocak|3 Gözü Gazlı + 1 Gözü Vitroseramik|Cam|60 cm|Çerçevesiz|Düğmeden Kontrol / Ön
ocak¦7763670175¦OCD T 651 DWG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-651-dwg-ankastre-ocak¦27599¦29599¦1¦Gri Cam Yüzey (Grion)¦65.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763670148¦OCD T 651 DWB¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-651-dwb-ankastre-ocak¦28099¦30099¦1¦Beyaz¦65.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7724070105¦OV 302 S¦Domino Ocak¦/domino-ocak/ov-302-s-ankastre-ocak¦26499¦27999¦1¦Siyah¦29.0¦Vitroseramik Ocak|2 Gözü Vitroseramik|Cam|30 cm||Dokunmatik Kontrol / Ön
ocak¦7783270120¦OMD D 611 DWI¦Gazlı Metal Tablalı Ocak¦/gazli-metal-tablali-ocak/omd-d-611-dwi-ankastre-ocak¦24599¦26599¦0¦İnoks¦61.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Paslanmaz Çelik|61 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763680101¦OCD K 651 ES¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-es-ankastre-ocak¦19999¦20499¦1¦Siyah¦65.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|65 cm|Dark Inox|Düğmeden Kontrol / Yan
ocak¦7763680102¦OCD K 651 EG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-eg-ankastre-ocak¦21099¦21599¦1¦Gri Cam Yüzey (Grion)¦65.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763670153¦OCD T 651 ES¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-651-es-ankastre-ocak¦18499¦20499¦1¦Siyah¦65.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763670160¦OCD T 651 EG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-651-eg-ankastre-ocak¦19099¦21099¦1¦Gri Cam Yüzey (Grion)¦65.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763670152¦OCD T 651 EB¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-651-eb-ankastre-ocak¦19099¦21099¦1¦Beyaz¦65.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7756388608¦OV 802 ST¦Vitroseramik Ocak¦/vitroseramik-ocak/ov-802-st-ankastre-ocak¦58099¦59599¦1¦Siyah¦78.0¦Vitroseramik Ocak|4 Gözü Vitroseramik|Cam|80 cm||Dokunmatik Kontrol / Ön
ocak¦7763580121¦OCD T 601-1 EHBD¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-601-1-ehbd-ankastre-ocak¦10499¦¦1¦Harmony Beyaz¦59.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|60 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763680148¦OCD K 651 EWB¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-ewb-ankastre-ocak¦22999¦24499¦1¦Beyaz¦65.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763680146¦OCD K 752-3 DWKYG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-752-3-dwkyg-ankastre-ocak¦56499¦57999¦1¦Gri Cam Yüzey (Grion)¦76.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Cam|75 cm|Çerçevesiz|Düğmeden Kontrol / Ön
ocak¦7763680160¦OCD T 601-2 EB¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-601-2-eb-ankastre-ocak¦13999¦¦1¦Beyaz¦59.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|60 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦8770671100¦OCD D 902 DWS¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-d-902-dws-ankastre-ocak¦58599¦60099¦1¦Siyah¦90.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Cam|90 cm||Düğmeden Kontrol / Ön
ocak¦8770751100¦OCD D 902 DWG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-d-902-dwg-ankastre-ocak¦59099¦60599¦1¦Gri Cam Yüzey (Grion)¦90.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Cam|90 cm||Düğmeden Kontrol / Ön
ocak¦7763680150¦OCD K 651 EWS¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-ews-ankastre-ocak¦22099¦23599¦1¦Siyah¦65.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Cam|65 cm|Dark Inox|Düğmeden Kontrol / Yan
ocak¦7763680145¦OCD K 752-3 DWKYB¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-752-3-dwkyb-ankastre-ocak¦57499¦58999¦1¦Beyaz¦76.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Cam|75 cm|Çerçevesiz|Düğmeden Kontrol / Ön
ocak¦7763680144¦OCD K 752-3 DWKYS¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-752-3-dwkys-ankastre-ocak¦55599¦57099¦1¦Siyah¦76.0¦Gazlı Ocak|5 Gözü Gazlı (1'i WOK)|Cam|75 cm|Dark Inox|Düğmeden Kontrol / Ön
ocak¦7763680161¦OCD T 601-2 EG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-601-2-eg-ankastre-ocak¦13499¦¦1¦Gri Cam Yüzey (Grion)¦59.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|60 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7757180110¦OI 6022 S¦İndüksiyonlu Ocak¦/induksiyonlu-ocak/oi-6022-s-ankastre-ocak¦29999¦31199¦0¦Siyah¦59.0¦İndüksiyonlu Ocak|4 Gözü İndüksiyon|Cam|60 cm||Dokunmatik Kontrol / Ön
ocak¦7763580130¦OCD T 601 ESR¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-t-601-esr-ankastre-ocak¦10499¦¦0¦Siyah¦59.0¦Gazlı Ocak|4 Gözü Gazlı|Cam|60 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7757182146¦OI 603 S¦İndüksiyonlu Ocak¦/induksiyonlu-ocak/oi-603-s-ankastre-ocak¦30099¦¦0¦Siyah¦59.0¦İndüksiyonlu Ocak|3 Gözü İndüksiyon|Cam|60 cm||Dokunmatik Kontrol / Sağ Ön
ocak¦7768870119¦OMD D 611 EID¦Gazlı Metal Tablalı Ocak¦/gazli-metal-tablali-ocak/omd-d-611-eid-ankastre-ocak¦10999¦¦0¦İnoks¦61.0¦Gazlı Ocak|4 Gözü Gazlı|Paslanmaz Çelik|61 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7784570114¦OMD D 611-1 ES¦Gazlı Metal Tablalı Ocak¦/gazli-metal-tablali-ocak/omd-d-611-1-es-ankastre-ocak¦10499¦¦0¦Siyah¦61.0¦Gazlı Ocak|4 Gözü Gazlı|Metal|61 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7784670114¦OMD D 611-1 EB¦Gazlı Metal Tablalı Ocak¦/gazli-metal-tablali-ocak/omd-d-611-1-eb-ankastre-ocak¦10999¦¦0¦Beyaz¦61.0¦Gazlı Ocak|4 Gözü Gazlı|Metal|61 cm|Çerçevesiz|Düğmeden Kontrol / Yan
ocak¦7763680149¦OCD K 651 EWG¦Gazlı Cam Tablalı Ocak¦/gazli-cam-tablali-ocak/ocd-k-651-ewg-ankastre-ocak¦22599¦24099¦0¦Gri Cam Yüzey (Grion)¦65.0¦Gazlı Ocak|4 Gözü Gazlı (1'i WOK)|Cam|65 cm|Çerçevesiz|Düğmeden Kontrol / Yan
davlumbaz¦7704330122¦ADE 6062 B1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-6062-b1-ankastre-davlumbaz¦19499¦20499¦1¦Alt Alüminyum dekor¦60.0¦Eğimli Davlumbaz|60 cm|445 m³/h|44 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7704331102¦ADE 606-2 G¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-606-2-g-ankastre-davlumbaz¦18999¦19999¦1¦Alt Alüminyum dekor¦60.0¦Eğimli Davlumbaz|60 cm|445 m³/h|44 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7704330123¦ADE 6062 S1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-6062-s1-ankastre-davlumbaz¦18499¦19499¦1¦Alt Alüminyum dekor¦60.0¦Eğimli Davlumbaz|60 cm|445 m³/h|44 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7704330106¦ADE 606-2 I¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-606-2-i-ankastre-davlumbaz¦20999¦21999¦1¦Alt Alüminyum dekor¦60.0¦Eğimli Davlumbaz|60 cm|445 m³/h|44 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7705330110¦ADE 9062 B1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-9062-b1-ankastre-davlumbaz¦32499¦33499¦0¦Alt Alüminyum dekor¦90.0¦Eğimli Davlumbaz|90 cm|441 m³/h|43 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7705330111¦ADE 9062 S1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-9062-s1-ankastre-davlumbaz¦31499¦32499¦1¦Alt Alüminyum dekor¦90.0¦Eğimli Davlumbaz|90 cm|441 m³/h|43 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7704330124¦ADE 6064 B1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-6064-b1-ankastre-davlumbaz¦16499¦17499¦1¦Beyaz¦60.0¦Eğimli Davlumbaz|60 cm|445 m³/h|44 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7704330116¦ADE 606-4 G¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-606-4-g-ankastre-davlumbaz¦15999¦16999¦0¦Gümüş¦60.0¦Eğimli Davlumbaz|60 cm|445 m³/h|44 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7704330120¦ADE 6041 B1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-6041-b1-ankastre-davlumbaz¦13499¦14499¦0¦Beyaz¦60.0¦Eğimli Davlumbaz|60 cm|500 m³/h|43 dBA|B|Elektronik - Dokunmatik|3|Standart Motor
davlumbaz¦7704330234¦ADE 604-1 G¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-604-1-g-ankastre-davlumbaz¦12999¦13999¦0¦Gümüş¦60.0¦Eğimli Davlumbaz|60 cm|500 m³/h|43 dBA|B|Elektronik - Dokunmatik|3|Standart Motor
davlumbaz¦7704330232¦ADE 604-1 S¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-604-1-s-ankastre-davlumbaz¦12499¦13499¦0¦Siyah¦60.0¦Eğimli Davlumbaz|60 cm|500 m³/h|43 dBA|B|Elektronik - Dokunmatik|3|Standart Motor
davlumbaz¦7705330101¦ADE 904 S¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-904-s-ankastre-davlumbaz¦23999¦24999¦1¦Siyah¦90.0¦Eğimli Davlumbaz|90 cm|410 m³/h|44 dBA|C|Elektronik - Dokunmatik|3|Standart Motor
davlumbaz¦7704330121¦ADE 605 HB1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-605-hb1-ankastre-davlumbaz¦11499¦¦1¦Beyaz¦60.0¦Eğimli Davlumbaz|60 cm|420 m³/h|49 dBA|B|Mekanik - Push Button|3|Standart Motor
davlumbaz¦7704330127¦ADE 605 G1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-605-g1-ankastre-davlumbaz¦11299¦¦0¦Gümüş¦60.0¦Eğimli Davlumbaz|60 cm|420 m³/h|49 dBA|B|Mekanik - Push Button|3|Standart Motor
davlumbaz¦7704331272¦ADE 605 S1¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-605-s1-ankastre-davlumbaz¦10999¦¦0¦Siyah¦60.0¦Eğimli Davlumbaz|60 cm|420 m³/h|49 dBA|B|Mekanik - Push Button|3|Standart Motor
davlumbaz¦9260181100¦ADE 603 SR¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/ade-603-sr-ankastre-davlumbaz¦9999¦¦1¦Siyah¦60.0¦Eğimli Davlumbaz|60 cm|430 m³/h|53 dBA|D|Mekanik - Push Button|3|Standart Motor
davlumbaz¦7703330101¦ADT 606-2 S¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/adt-606-2-s-ankastre-davlumbaz¦33499¦34499¦1¦Sağ Sol İnox Dekor¦60.0¦T Tipi Davlumbaz|60 cm|425 m³/h|43 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
davlumbaz¦7706330102¦ADT 906 I¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/adt-906-i-ankastre-davlumbaz¦31999¦32999¦0¦İnoks¦90.0¦T Tipi Camsız Davlumbaz|90 cm|605 m³/h|47 dBA|B|Mekanik - Push Button|3|Standart Motor
davlumbaz¦8863321100¦P 27 YB¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/p-27-yb-ankastre-davlumbaz¦12999¦¦1¦Beyaz¦60.0¦Piramit Davlumbaz|60 cm|400 m³/h|53 dBA|D|Mekanik - Push Button|3|
davlumbaz¦9218011100¦P 27 YID¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/p-27-yid-ankastre-davlumbaz¦13299¦¦1¦İnoks¦60.0¦Piramit Davlumbaz|60 cm|400 m³/h|53 dBA|D|Mekanik - Push Button|3|Standart Motor
davlumbaz¦8863341100¦P 27 YS¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/p-27-ys-ankastre-davlumbaz¦12699¦¦1¦Siyah¦60.0¦Piramit Davlumbaz|60 cm|400 m³/h|53 dBA|D|Mekanik - Push Button|3|
davlumbaz¦9218831100¦ADP 1006 S¦Ankastre Duvar Tipi Davlumbaz¦/ankastre-duvar-tipi-davlumbaz/adp-1006-s-ankastre-davlumbaz¦35999¦36999¦1¦Siyah¦100.0¦Piramit Davlumbaz|100 cm|600 m³/h|45 dBA|C|Mekanik - Push Button|3|Standart Motor
davlumbaz¦8862281100¦P 51 AEI¦Ankastre Ada Tipi Davlumbaz¦/ankastre-ada-tipi-davlumbaz/p-51-aei-ankastre-davlumbaz¦75999¦76999¦1¦Transparan¦90.0¦Ada Tipi Davlumbaz|90 cm|581 m³/h|50 dBA|B|Elektronik - Soft Touch|4|Standart Motor
davlumbaz¦9210871100¦ADA 606 S¦Ankastre Ada Tipi Davlumbaz¦/ankastre-ada-tipi-davlumbaz/ada-606-s-ankastre-davlumbaz¦69999¦70999¦0¦Siyah¦60.0¦Ada Tipi Davlumbaz|60 cm|475 m³/h|47 dBA|A|Elektronik - Dokunmatik|3+1 Yoğun Kademe|Standart Motor
aspirator¦9209871100¦P 171 TB¦Ankastre Sürgülü Aspiratör¦/ankastre-surgulu-aspirator/p-171-tb-ankastre-aspirator¦8599¦¦1¦Beyaz¦60.0¦Sürgülü Aspiratör|60 cm|300 m³/h|50 dBA|C|Mekanik Anahtar|3|Standart Motor
aspirator¦9209861100¦P 171 TI¦Ankastre Sürgülü Aspiratör¦/ankastre-surgulu-aspirator/p-171-ti-ankastre-aspirator¦8599¦¦0¦İnoks¦60.0¦Sürgülü Aspiratör|60 cm|300 m³/h|50 dBA|C|Mekanik Anahtar|3|Standart Motor
aspirator¦9209891100¦P 171 TG¦Ankastre Sürgülü Aspiratör¦/ankastre-surgulu-aspirator/p-171-tg-ankastre-aspirator¦8599¦¦0¦Gümüş¦60.0¦Sürgülü Aspiratör|60 cm|300 m³/h|50 dBA|C|Mekanik Anahtar|3|Standart Motor
aspirator¦9209881100¦P 171 TS¦Ankastre Sürgülü Aspiratör¦/ankastre-surgulu-aspirator/p-171-ts-ankastre-aspirator¦8599¦¦1¦Siyah¦60.0¦Sürgülü Aspiratör|60 cm|300 m³/h|50 dBA|C|Mekanik Anahtar|3|Standart Motor
aspirator¦9210511100¦P 181 TB¦Ankastre Sürgülü Aspiratör¦/ankastre-surgulu-aspirator/p-181-tb-ankastre-aspirator¦12199¦¦0¦Beyaz¦60.0¦Sürgülü Aspiratör|60 cm|300 m³/h|50 dBA|C|Mekanik Anahtar|3|Standart Motor
aspirator¦9210531100¦P 181 TG¦Ankastre Sürgülü Aspiratör¦/ankastre-surgulu-aspirator/p-181-tg-ankastre-aspirator¦12199¦¦1¦Gri Cam Yüzey (Grion)¦60.0¦Sürgülü Aspiratör|60 cm|300 m³/h|50 dBA|C|Mekanik Anahtar|3|Standart Motor
aspirator¦9210521100¦P 181 TS¦Ankastre Sürgülü Aspiratör¦/ankastre-surgulu-aspirator/p-181-ts-ankastre-aspirator¦12199¦¦1¦Siyah¦60.0¦Sürgülü Aspiratör|60 cm|300 m³/h|50 dBA|C|Mekanik Anahtar|3|Standart Motor
aspirator¦9217831100¦AAG 523 I¦Ankastre Gömme Aspiratör¦/ankastre-gomme-aspirator/aag-523-i-ankastre-aspirator¦12999¦¦0¦Gümüş¦52.0¦Gömme Aspiratör|52 cm|358 m³/h|49 dBA|D|Mekanik - Push Button|3|
aspirator¦9217841100¦AAG 723 I¦Ankastre Gömme Aspiratör¦/ankastre-gomme-aspirator/aag-723-i-ankastre-aspirator¦14499¦¦1¦Gümüş¦72.0¦Gömme Aspiratör|70 cm|365 m³/h|52 dBA|D|Mekanik - Push Button|3|
mikrodalga¦9207551100¦MA 2521-2 G¦Ankastre Mikrodalga¦/ankastre-mikrodalga/ma-2521-2-g-ankastre-mikrodalga¦25799¦30799¦1¦Grion¦60.0¦Ankastre|25|900 W|Var|Mikrodalga + Izgara
mikrodalga¦8899691100¦MA 2521 S¦Ankastre Mikrodalga¦/ankastre-mikrodalga/ma-2521-s-ankastre-mikrodalga¦24899¦29899¦1¦Siyah¦60.0¦Ankastre|25|900 W|Var|Mikrodalga + Izgara
mikrodalga¦9207601100¦MA 2030 S¦Ankastre Mikrodalga¦/ankastre-mikrodalga/ma-2030-s-ankastre-mikrodalga¦18999¦23999¦1¦Siyah¦60.0¦Ankastre|20|800 W||Mikrodalga
mikrodalga¦9219581100¦MA 2021 I¦Ankastre Mikrodalga¦/ankastre-mikrodalga/ma-2021-i-ankastre-mikrodalga¦11099¦¦1¦¦47.0¦||||
mikrodalga¦9207611100¦MA 2030 B¦Ankastre Mikrodalga¦/ankastre-mikrodalga/ma-2030-b-ankastre-mikrodalga¦19499¦24499¦1¦Beyaz¦60.0¦Ankastre|20|800 W||Mikrodalga
mikrodalga¦8899701100¦MA 2521 B¦Ankastre Mikrodalga¦/ankastre-mikrodalga/ma-2521-b-ankastre-mikrodalga¦26799¦¦0¦Beyaz¦60.0¦Ankastre|25|900 W|Var|Mikrodalga + Izgara
mikrodalga¦8899721100¦MA 2020 I¦Ankastre Mikrodalga¦/ankastre-mikrodalga/ma-2020-i-ankastre-mikrodalga¦16192¦¦0¦¦47.0¦||||
`;
// Photos whose file on arcelik.com.tr isn't <code>_MDM2_LOW_1.png (read from the listings' image srcsets, 17 Dec 2026).
window.PHOTO = {
  7783270120: '7783270120_LO1_20210322_104007.png', 8770671100: '8770671100_LO1_20240508_125444.png', 8770751100: '8770751100_LO1_20240527_131747.png',
  7703330101: '7703330101_LO1_20211213_105935.png', 7706330102: '7706330102_LO1_20220124_112132.png', 8862281100: '8862281100_LO1_20201120_093634.png',
  9210871100: '9210871100_LO1_20240207_184741.png', 9209871100: '9209871100_LO1_20230609_111746.png', 9209861100: '9209861100_LO1_20230608_085600.png',
  9209891100: '9209891100_LO1_20230608_154210.png', 9209881100: '9209881100_LO1_20230612_083425.png', 9210511100: '9210511100_LO1_20231120_113843.png',
  9210531100: '9210531100_LO1_20231120_111328.png', 9210521100: '9210521100_LO1_20231120_112411.png', 9207551100: '9207551100_LO1_20230522_113659.png',
  8899691100: '8899691100_LO1_20210307_210100.png', 9207601100: '9207601100_LO1_20230502_095901.png', 9207611100: '9207611100_LO1_20230504_090951.png',
  8899701100: '8899701100_LO1_20210510_115043.png', 8899951100: '8899951100_LO1_20210920_143726.png',
};
