// Arçelik Blog · Mucize Lezzetler demo data, read from arcelik.com.tr/blog on 2026-12-08.
// Titles, images, links and prices are Arçelik's; tags (course, speed, diet, appliance, ingredients) were added for the demo.
window.BLOG = (() => {
  const IMG = 'https://www.arcelik.com.tr/blog/getmedia/';
  const PIMG = 'https://www.arcelik.com.tr/media/resize/';
  // [slug, title, course, image, speed (h hızlı / o orta / u uzun), time label, tags]
  // tags: appliances (airfryer thermo blender gurmesef firin espresso slush kefir tost cay mikrodalga),
  // diet (veg light), occasions (misafir yilbasi cocuk yaz kis), and main ingredients.
  const R = [
    ['firinda-mucver-tarifi', 'Fırında Mücver', 'sebze', '08fb3ff6-cd4e-4444-b243-3b7c10c23aa6/firinda-mucver.jpg', 'o', '55 dk', 'firin airfryer veg light kabak peynir yumurta dereotu'],
    ['patatesli-mucver-tarifi', 'Patatesli Mücver', 'sebze', '8727c5bd-7c62-4a42-bf7f-d3cb127b5420/patatesli-mucver-tarifi.jpg', 'h', '', 'airfryer veg patates peynir yumurta cocuk'],
    ['murdum-erigi-receli-tarifi', 'Mürdüm Eriği Reçeli', 'recel', '0bfd9e72-3266-449b-bf12-75cb7f1e9f9c/murdum-erigi-receli.jpg', 'o', '1 saat', 'gurmesef veg erik kahvalti'],
    ['seftalili-tart-tarifi', 'Şeftalili Tart', 'tatli', '949e0765-dea8-40bc-ada7-2d3c5efb252e/seftalili-tart.jpg', 'u', '1 sa 25 dk', 'firin veg seftali misafir yaz yumurta'],
    ['thermogurme-mercimek-corbasi-levrek-ispanak-tarifi', 'ThermoGurme ile Mercimek Çorbası, Levrek ve Ispanak', 'balik', 'dba6c82f-3d0e-40b9-8878-d571035667bb/levrek-ispanak.jpg', 'o', '1 saat', 'thermo light mercimek levrek balik ispanak menu'],
    ['thermogurme-pizza-hamuru-ve-pizza-tarifi', 'ThermoGurme ile Pizza Hamuru ve Pizza', 'hamur', '2bbd646b-69f9-49dc-8bca-67417c5203b1/thermogurme-pizza-hamuru-ve-pizza-tarifi.jpg', 'u', '1 sa 30 dk', 'thermo firin cocuk peynir domates misafir'],
    ['yilbasi-panettone-kek-tarifi', 'Yılbaşı Panettone Kek', 'tatli', '561907f6-088e-4b26-ad5b-ccd6e1237dc8/panettone-kek-tarifi.webp', 'u', '3 sa+', 'firin veg yilbasi misafir kis kuru-meyve portakal yumurta'],
    ['ispanak-corbasi-tarifi', 'Ispanak Çorbası', 'corba', '1cf7e180-e158-49f4-859a-2ddb2b2e0424/ispanak-corbasi-tarifi.webp', 'o', '40 dk', 'blender thermo veg light ispanak patates havuc kis'],
    ['kestaneli-pasta-tarifi', 'Kestaneli Pasta', 'tatli', '272d6ddc-aa7d-4aa7-ac3c-e5f1d3292cc7/kestaneli-pasta-tarifi_1.webp', 'u', '1 sa 15 dk', 'firin espresso veg kestane kakao misafir kis yilbasi yumurta'],
    ['bal-kabagi-sinkonta-tarifi', 'Bal Kabağı Sinkonta', 'sebze', '5a8a2155-4ecf-44b7-8906-75d32f428cc7/balkabagi-sinkonta-tarifi_1.webp', 'o', '1 saat', 'firin veg light bal-kabagi kis zeytinyagli'],
    ['affogato-tarifi', 'Affogato', 'tatli', '81e1b6f1-5022-406e-a2be-f58b2ccb46f5/affogato-tarifi.jpg', 'h', '7 dk', 'espresso veg kahve dondurma yaz misafir'],
    ['evde-ferahlatici-slushy-tarifleri', 'Yaz Meyveleri ile Slushy', 'icecek', '068589f3-bcf1-4607-acb4-381835edc62b/slushy.jpg', 'h', '', 'slush blender veg light karpuz cilek yaz cocuk'],
    ['limonlu-hashasli-kek-tarifi', 'ThermoGurme ile Limonlu Haşhaşlı Kek', 'tatli', '0d326ea4-78f9-4e8f-a41d-33681681b709/limonlu-hashasli-kek.jpg', 'o', '', 'thermo firin veg limon hashas cay-saati yumurta'],
    ['evde-lezzetli-dondurma-tarifleri', 'Evde Dondurma', 'tatli', 'f7b2c463-de3a-43a3-80ae-7673e0d472a3/dondurma_1.jpg', 'u', '', 'blender veg cilek sut yaz cocuk'],
    ['thermogurme-ile-asure-tarifi', 'ThermoGurme ile Aşure', 'tatli', '97f2abde-6cc8-44b0-a1bf-58b226c90d82/Asure-Tarifi.jpg', 'u', '', 'thermo veg bugday nohut kuru-meyve kis'],
    ['karamelize-sogan-portakalli-zeytinyagli-enginar-tarifi', 'Karamelize Soğanlı ve Portakallı Zeytinyağlı Enginar', 'sebze', '572db423-91c0-4968-ba31-2da5b4e76a13/karamelize-sogan-portakalli-zeytinyagli-enginar-tarifi.jpg', 'o', '', 'thermo veg light enginar portakal sogan zeytinyagli misafir'],
    ['hindistan-cevizli-limon-kremali-katli-pasta-tarifi', 'Hindistan Cevizli ve Limon Kremalı Katlı Pasta', 'tatli', 'd4207bd8-f56a-467c-a235-f14d8eff2b94/shutterstock_2637142851.jpg', 'u', '', 'firin veg limon hindistan-cevizi misafir dogum-gunu yumurta'],
    ['firinda-kremali-karnibahar-tarifi', 'Fırında Kremalı Karnıbahar', 'sebze', '404a77b7-8d62-4cc5-973c-acd62f0ce5be/firinda-kremali-karnibahar-tarifi.jpg', 'o', '', 'firin veg karnibahar peynir krema kis'],
    ['palamut-kizartma-tarifi', 'Palamut Kızartma', 'balik', '1d93157b-22b4-4387-ab5f-4af3d7b65514/palamut-kizartma-tarifi.jpg', 'h', '', 'airfryer balik palamut kis'],
    ['kirmizi-biber-tursusu-tarifi', 'Kırmızı Biber Turşusu', 'tursu', 'a4b22d88-2ab1-469b-a112-17f70da376db/kirmizi-biber-tursusu-tarifi.jpg', 'u', '', 'veg light biber kis'],
    ['simit-kurabiye-tarifi', 'Simit Kurabiye', 'hamur', '47e1bead-418b-42a6-b9e3-3b3a5bb4f188/simit-kurabiye-tarifi.jpg', 'o', '', 'firin cay veg susam cay-saati cocuk yumurta'],
    ['mozaik-pasta-tarifi', 'Mozaik Pasta', 'tatli', 'f4ab5b63-8012-4c50-834f-cfabff19e3de/mozaik-pasta-tarifi.jpg', 'o', '', 'mikrodalga veg cikolata biskuvi cocuk firinsiz'],
    ['sosisli-milfoy-lokmalari-tarifi', 'Sosisli Milföy Lokmaları', 'hamur', '32791530-65d8-4111-83a8-3564244b8e4c/sosisli-milfoy-lokmalari-tarifi.jpg', 'h', '', 'airfryer firin sosis milfoy cocuk misafir'],
    ['tavuklu-salata-tarifi', 'Tavuklu Salata', 'salata', '0acd5131-40c7-4c2d-9946-f03392ccf83c/tavuklu-salata-tarifi.jpg', 'h', '', 'light tavuk yesillik yaz'],
    ['citir-kanat-tarifi', 'Çıtır Kanat', 'et', '67da0ea0-870c-4884-b06b-3d816359955c/citir-kanat-tarifi.jpg', 'o', '', 'airfryer tavuk kanat cocuk misafir'],
    ['tahinli-kurabiye-tarifi', 'Tahinli Kurabiye', 'hamur', '46df39e2-3c9c-469a-884a-490ef415883e/tahinli-kurabiye-tarifi.jpg', 'o', '', 'firin cay veg tahin cay-saati'],
    ['kuskonmazli-milfoy-tarifi', 'Kuşkonmazlı Milföy', 'hamur', 'f28ca48a-90a1-482e-8142-e7bd0a603645/kuskonmaz-milfoy-tarifi.jpg', 'o', '', 'firin airfryer veg kuskonmaz milfoy peynir misafir'],
    ['muzlu-ve-cikolatali-krep-tarifi', 'Muzlu ve Çikolatalı Krep', 'tatli', 'bc57e8d8-8e3a-40ca-8aaf-a7112f7278a2/muzlu-ve-cikolatali-krep-tarifi.jpg', 'h', '', 'veg muz cikolata kahvalti cocuk yumurta sut'],
    ['domates-soslu-sosisli-makarna-tarifi', 'Domates Soslu Sosisli Makarna', 'makarna', 'e1e994f5-c60d-4fe3-9dea-5e3d5eda5b85/domates-soslu-sosisli-makarna-tarifi.jpg', 'h', '', 'gurmesef makarna sosis domates cocuk'],
    ['limon-serbeti-tarifi', 'Limon Şerbeti', 'icecek', '834c82ae-c2cb-460d-9d42-91d914c580c3/limon-serbeti_1.jpg', 'h', '', 'slush veg limon yaz'],
    ['cikolatali-sufle-tarifi', 'Çikolatalı Sufle', 'tatli', '9c4a7ff8-7587-4c28-a06f-7310c33ffa01/cikolatali-sufle.jpg', 'h', '', 'firin airfryer veg cikolata misafir yumurta'],
    ['probiyotikli-karadut-smoothie-tarifi', 'Probiyotikli Karadut Smoothie', 'icecek', 'fd9f15e3-2d18-4910-bc67-ba26ca247f27/probiyotikli-karadutlu-smootihe-tarifi.jpg', 'h', '', 'kefir blender veg light dut yogurt kahvalti'],
    ['yesil-fasulye-salatasi-tarifi', 'Yeşil Fasulye Salatası', 'salata', '3527a7a9-e77d-49ba-b7ad-d5b18fdada84/yesil-fasulye-salatasi-tarifi.jpg', 'h', '', 'gurmesef veg light fasulye yaz'],
    ['istavrit-tava-tarifi', 'İstavrit Tava', 'balik', '5db48988-7a31-4554-8574-a9b80d1dc4d4/istavrit-tava-tarifi.jpg', 'h', '', 'airfryer balik istavrit'],
    ['langos-tarifi', 'Langos', 'hamur', '0ea43ed1-298c-4404-a8b9-049bba9ec966/langos-tarifi.jpg', 'o', '', 'veg peynir kahvalti hamur-kizartma'],
    ['limonlu-risotto-tarifi', 'Limonlu Risotto', 'makarna', 'bf04be33-eac0-4a51-8c28-662fb83b2ea4/limonlu-risotto-tarifi.jpg', 'o', '', 'gurmesef thermo veg pirinc limon parmesan misafir'],
    ['izgara-kofte-tarifi', 'Izgara Köfte', 'et', 'fd9bb44c-79b0-4307-adf3-aa07207057ff/izgara-kofte-tarifi.jpg', 'h', '', 'tost firin airfryer kiyma kofte cocuk'],
    ['sucuklu-menemen-tarifi', 'Sucuklu Menemen', 'kahvalti', 'e2b5554f-0563-4d59-ace0-7b48a634b56a/sucuklu-menemen-tarifi.jpg', 'h', '', 'cay sucuk yumurta domates biber kahvalti'],
    ['tiramisu-tarifi', 'Tiramisu', 'tatli', '2ed37c41-c6da-4b22-874d-81bafbce0dc0/tiramisu-tarifi.jpg', 'o', '', 'espresso veg kahve mascarpone misafir firinsiz yumurta'],
    ['visneli-kek-tarifi', 'Vişneli Kek', 'tatli', 'ac6ae2f8-e35b-4c80-b5d6-9b0d4cd5ef4d/visneli-kek-tarifi.jpg', 'o', '', 'firin veg visne cay-saati yaz yumurta'],
    ['kiraz-receli-tarifi', 'Kiraz Reçeli', 'recel', '60fc4fe0-f29d-4b66-a126-c37c4096e344/kiraz-receli-tarifi.jpg', 'o', '', 'gurmesef veg kiraz kahvalti yaz'],
    ['limonlu-muhallebi-tarifi', 'Limonlu Muhallebi', 'tatli', '55a33e0d-1682-4212-9ac1-07e697726187/limonlu-muhallebi-tarifi.jpg', 'o', '', 'veg limon sut firinsiz yaz'],
    ['ciger-kizartma-tarifi', 'Ciğer Kızartma', 'et', '6320d3ff-cee3-4635-808a-5a21dc0ee2fc/ciger-kizartma-tarifi.jpg', 'h', '', 'airfryer ciger'],
    ['kabak-corbasi-tarifi', 'Kabak Çorbası', 'corba', '35822e48-c0ae-4f69-b030-fe0e994f7eab/kabak-corbasi-tarifi.jpg', 'h', '', 'blender thermo veg light kabak yaz'],
    ['karpuzlu-limonata-tarifi', 'Karpuzlu Limonata', 'icecek', '1d81591a-d874-4816-a675-c1cb38b12f77/karpuzlu-limonata-tarifi.jpg', 'h', '', 'blender slush veg light karpuz limon yaz cocuk'],
    ['salatalikli-smoothie-tarifi', 'Salatalıklı Smoothie', 'icecek', 'b9bfd814-2177-495b-a94f-24a0b36320f9/salatalikli-smoohie-tarifi.jpg', 'h', '', 'blender veg light salatalik yaz'],
    ['zeytinyagli-taze-fasulye-tarifi', 'Zeytinyağlı Taze Fasulye', 'sebze', '9a3c0618-0a1a-4b01-9a71-f7c34eeaf404/zeytinyagli-taze-fasulye-tarifi.jpg', 'o', '', 'gurmesef veg light fasulye domates zeytinyagli yaz'],
    ['islim-kebabi-tarifi', 'İslim Kebabı', 'et', '12d82505-ad5f-4835-b9dd-240327a9e298/islim-kebai-tarifi.jpg', 'u', '', 'firin kiyma patlican misafir'],
    ['bezelye-corbasi-tarifi', 'Bezelye Çorbası', 'corba', '379ef546-05bd-4d19-b73b-2fd99aa71e7f/bezelye-corbasi-tarifi.jpg', 'h', '', 'gurmesef blender veg light bezelye'],
    ['cilekli-mini-tart-tarifi', 'Çilekli Mini Tart', 'tatli', 'e0635de4-b200-405d-9466-57a2c74e1174/cilekli-mini-tart-tarifi.jpg', 'o', '', 'firin veg cilek misafir yaz yumurta'],
    ['deniz-borulcesi-salatasi-tarifi-2de38894b10ebe62fc0278a4cc9f370f', 'Deniz Börülcesi Salatası', 'salata', '00e16d07-13c7-44ad-91d1-c54dd324d876/deniz-borulcesi-salatasi-tarifi.jpg', 'h', '', 'veg light borulce sarimsak zeytinyagli yaz'],
    ['dutlu-smoothie-tarifi', 'Dutlu Smoothie', 'icecek', 'd99a9a1d-622d-4da2-a300-e7032b017b00/dutlu-smoothie-tarifi.jpg', 'h', '', 'blender veg light dut yogurt kahvalti'],
    ['elma-receli-tarifi', 'Elma Reçeli', 'recel', '64dbb4df-c75d-4ae6-942b-b5107bf1cecf/elma-receli-tarifi.jpg', 'o', '', 'gurmesef veg elma kahvalti'],
    ['firinda-kuskonmaz-esliginde-biftek-tarifi', 'Fırında Kuşkonmaz Eşliğinde Biftek', 'et', '9f4055c1-7f4f-4ae8-a4f5-dced58ef2fa9/firinda-kuskonmaz-esliginde-biftek.jpg', 'o', '', 'firin biftek kuskonmaz misafir'],
    ['guvecte-etli-patlican-tarifi', 'Güveçte Etli Patlıcan', 'et', '72dcae82-3dff-45ea-b85d-ada4f749f368/guvecte-etli-patlican-tarifi.jpg', 'u', '', 'firin et patlican misafir kis'],
    ['somunlu-karabugday-fit-kase-tarifi', 'Somonlu Karabuğdaylı Fit Kase', 'balik', '29de8ef4-561d-4f62-b43d-448989f36d8f/somunlu-karabugday-fit-kase-tarifi-1200x1200.webp', 'h', '', 'firin airfryer light balik somon karabugday'],
    ['ev-yapimi-galeta-unu-nasil-yapilir', 'Ev Yapımı Galeta Unu', 'ipucu', '8828ece2-9d39-408f-861c-dfe9ecca24ab/ev-yapimi-galeta-unu-nasil-yapilir_1.jpg', 'h', '', 'firin airfryer veg ekmek israf'],
    ['lavas-tarifi', 'Lavaş', 'hamur', '89d36896-bf54-4bfe-a4e4-120aa22d3079/lavas-nasil-yapilir.jpg', 'o', '', 'veg un'],
    ['manti-sosu-tarifi', 'Mantı Sosu', 'ipucu', '7c989604-9e12-4bda-b6d8-96198eac1da8/manti-sosu.jpg', 'h', '', 'veg yogurt sarimsak tereyagi'],
    ['alaca-corba-tarifi', 'Alaca Çorba', 'corba', 'e0238c72-bc1e-49ae-8489-b0f555d9c582/alaca-corba-tarifi.jpg', 'o', '', 'gurmesef veg mercimek bulgur kis'],
    ['borscht-corbasi-tarifi', 'Borscht Çorbası', 'corba', 'dabac1f9-32f9-42a3-b2b7-19f02545c273/borscht-corbasi-tarifi.jpg', 'o', '', 'gurmesef pancar lahana kis'],
    ['cennet-corbasi-tarifi', 'Cennet Çorbası', 'corba', 'c616b154-d5da-48f4-ac39-1db72089da43/cennet-corbasi-tarifi-1920x1080.jpg', 'o', '', 'gurmesef blender veg havuc patates kis'],
    ['thermogurme-dana-yahni-pirinc-pilavi-tarifi', 'ThermoGurme ile Dana Yahni, Buharda Pilav ve Sebzeler', 'et', '331e2aaf-ee9e-4274-bb97-81dc096774c5/thermogurme-dana-yahni-pirinc-pilavi-tarifi.jpg', 'u', '', 'thermo et pirinc sebze menu kis'],
  ];

  const recipes = R.map(([slug, title, course, img, speed, time, tags]) => ({
    slug, title, course, speed, time, tags: tags.split(' '),
    url: 'https://www.arcelik.com.tr/blog/' + slug,
    img: IMG + img + '?width=640',
  }));

  // Products linked from the blog's "ürüne göre tarifler" pages, with their list prices on 2026-12-08.
  const products = {
    airfryer: { name: 'Gurme SteamFry® Airfryer', model: 'FR 9374', price: 8999, url: 'airfryer-az-yagli-fritoz/fr-9374-arcelik-gurme-steamfry-pisirici', img: '8914811100_MDM2_LOW_1.png', what: 'buharlı ve az yağlı pişirme', collection: 'gurme-steamfry-airfryer-az-yagli-fritoz-tarifleri' },
    thermo: { name: 'ThermoGurme™ Akıllı Mutfak Robotu', model: 'SMC 9491', price: 31139, url: 'akilli-mutfak-robotu/smc-9491-pisirici', img: '8918291100_MDM2_LOW_1.png', what: 'doğrar, karıştırır, pişirir', collection: 'thermogurme-akilli-mutfak-robotu-tarifleri' },
    gurmesef: { name: 'Gurme Şef® Çok Amaçlı Pişirici', model: 'MC 6251', price: 12999, url: 'cok-amacli-pisirici/mc-6251-gurme-sef-pisirici', img: '8912971100_MDM2_LOW_1.png', what: 'çorba, reçel ve tencere yemekleri', collection: 'gurme-sef-cok-amacli-pisirici-tarifleri' },
    firin: { name: 'Yapay Zeka Destekli Kameralı Ankastre Fırın', model: 'AFC 691 B', price: 61899, url: 'yapay-zeka-destekli-kamerali-ankastre-firin/afc-691-b-ankastre-firin', img: '7768280106_MDM2_LOW_1.png', what: 'kamerasıyla pişmeyi takip eder' },
    mikrodalga: { name: 'Mikrodalga Fırın', model: 'MD 260 AF DB', price: 15361, url: 'mikrodalga-firin/md-260-af-db-mikrodalga-firin', img: '9207131100_LO1_20230410_144316.png', what: 'eritme, ısıtma ve hızlı tarifler', collection: 'mikrodalga-firin-tarifleri' },
    espresso: { name: 'Imperium Barista® Tam Otomatik Espresso Makinesi', model: 'EM 9495', price: 24999, url: 'tam-otomatik-espresso-makinesi/imprerium-barista-em-9495-kahve-makinesi', img: '8914721100_MDM2_LOW_1.png', what: 'taze çekilmiş espresso', collection: 'imperium-barista-tam-otomatik-espresso-makinesi-tarifleri' },
    slush: { name: 'Slush Up™ Frozen ve Slush Makinesi', model: 'SM 6670', price: 12359, url: 'frozen-ve-slush-makinesi/sm-6670-frozen-ve-slush-makinesi', img: '8918991100_MDM2_LOW_1.png', what: 'buzlu ve ferahlatıcı içecekler', collection: 'frozen-ve-slush-makinesi-tarifleri' },
    kefir: { name: 'Tadı Var™ Probiyotik Yoğurt & Kefir Makinesi', model: 'YM 9242 I', price: 13499, url: 'yogurt-kefir-makinesi/ym-9242-i-tadi-var-probiyotik-yogurt-kefir-makinesi', img: '7462000100_MDM2_LOW_1.png', what: 'ev yapımı yoğurt ve kefir', collection: 'tadi-var-probiyotik-yogurt-kefir-makinesi-tarifleri' },
    tost: { name: 'Gurme Profesyonel Tost Makinesi', model: 'TM 9046 S', price: 12499, url: 'tost-makinesi/tm-9046-s-gurme-profesyonel-pisirici', img: '8819981100_LO1_20210403_162631.png', what: 'tost ve ızgara', collection: 'gurme-profesyonel-tost-makinesi-tarifleri' },
    cay: { name: 'Çay Makinesi', model: 'CFM 9449 S', price: null, url: 'cay-makinesi/cfm-9449-s-cay-makinesi', img: '7460020100_MDM2_LOW_1.png', what: 'demlik derdi olmadan çay', collection: 'cay-makinesi-tarifleri' },
  };
  Object.values(products).forEach((p) => {
    p.url = 'https://www.arcelik.com.tr/' + p.url;
    p.img = PIMG + p.img + '/265Wx265H/image.png';
    if (p.collection) p.collection = 'https://www.arcelik.com.tr/blog/' + p.collection;
  });
  products.blender = products.thermo;

  return { recipes, products };
})();
