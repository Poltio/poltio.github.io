/* Generated from the Yves Rocher feed (DS 451797853994, read 21 Dec 2026), the enriched moisturiser sheet (Yves_Rocher_Nemlendirici_Free_Text.xlsx, Poltio/issues#6644)
   and the live guided-selling contents (api.poltio.com/widget/content/{public_id}). Snapshots: the demo never calls the live API. */
window.FLOWS = [
{
"id": "936a0804-b2b9-46d3-a533-34a5016d35c6",
"title": "gunes_koruma",
"questions": [
{
"id": 235722,
"title": "Cildinin yazın nasıl görünmesini istersin?",
"if": [],
"answers": [
{
"id": 1115509,
"title": "Işıltılı",
"filter": "gunes_label1:   [`ışıltılı`, `doğal`]"
},
{
"id": 1115510,
"title": "Doğal",
"filter": "gunes_label1:  [`ışıltılı`, `doğal`]"
},
{
"id": 1115511,
"title": "Bronz"
}
]
},
{
"id": 235723,
"title": "Yaz bakımında odaklanmak istediğin bir konu var mı?",
"if": [],
"answers": [
{
"id": 1115512,
"title": "Leke ve renk eşitsizlikleri",
"filter": "gunes_label2: = [`leke`, `koku`]"
},
{
"id": 1115513,
"title": "Yaşlanma belirtileri",
"filter": "gunes_label2: =  [`yaşlanma`, `koku`]"
},
{
"id": 1115514,
"title": "Cilt kuruluğu",
"filter": "gunes_label2:  = [`nem`, `koku`]"
},
{
"id": 1115515,
"title": "Yağlanma, parlama",
"filter": "gunes_label2: = [`arındırma`, `koku`]"
},
{
"id": 1115648,
"title": "Saç kırıkları ve kuruluk",
"filter": "gunes_label2:  = [`saç`, `koku`]"
},
{
"id": 1115516,
"title": "Özel bir konu yok"
}
]
},
{
"id": 235724,
"title": "Güneşle aran genelde nasıldır?",
"if": [],
"answers": [
{
"id": 1115517,
"title": "Kolayca bronzlaşırım"
},
{
"id": 1115518,
"title": "Kolayca yanar, kızarırım"
},
{
"id": 1115519,
"title": "Leke ve çillenme yaşarım"
}
]
},
{
"id": 242846,
"title": "Cinsiyetini öğrenebilir miyiz?",
"if": [],
"answers": [
{
"id": 1148228,
"title": "Kadın"
},
{
"id": 1148229,
"title": "Erkek"
},
{
"id": 1148230,
"title": "Belirtmek istemiyorum"
}
]
},
{
"id": 235726,
"title": "Yaza özel kokuları keşfetmek ister misin?",
"if": [
1148228,
1148230
],
"answers": [
{
"id": 1115522,
"title": "Evet"
},
{
"id": 1115523,
"title": "Hayır",
"filter": "gunes_label2: = [`leke`, `nem`, `arındırma`, `yaşlanma`, `saç`]"
}
]
},
{
"id": 242847,
"title": "Son olarak, yaş aralığını bizimle paylaşır mısın?",
"if": [],
"answers": [
{
"id": 1148231,
"title": "18 - 24"
},
{
"id": 1148232,
"title": "25 - 34"
},
{
"id": 1148233,
"title": "35 - 44"
},
{
"id": 1148234,
"title": "45+"
},
{
"id": 1148235,
"title": "Belirtmek istemiyorum"
}
]
}
]
},
{
"id": "f28743f3-3728-436e-ab06-813ff1724422",
"title": "Megasale Ürün Bulucu",
"questions": [
{
"id": 241955,
"title": "Öncelikle kim için ürün arıyorsun?",
"if": [],
"answers": [
{
"id": 1144506,
"title": "Kadın"
},
{
"id": 1144507,
"title": "Erkek"
}
]
},
{
"id": 241956,
"title": "İndirimi yakalamak istediğin özel bir kategori var mı?",
"if": [
1144506
],
"answers": [
{
"id": 1144508,
"title": "Karar veremiyorum, fikir alabilirim"
},
{
"id": 1144509,
"title": "Parfüm",
"filter": "custom_label_1:  `Kadın Parfüm`"
},
{
"id": 1144510,
"title": "Makyaj",
"filter": "custom_label_0: `MAKYAJ`"
},
{
"id": 1144511,
"title": "Kişisel bakım",
"filter": "custom_label_0:   [`CİLT BAKIMI`, `VÜCUT & BANYO`]"
},
{
"id": 1144512,
"title": "Saç bakımı",
"filter": "custom_label_0: `SAÇ`"
}
]
},
{
"id": 241957,
"title": "İndirimi yakalamak istediğin özel bir kategori var mı?",
"if": [
1144507
],
"answers": [
{
"id": 1144513,
"title": "Karar veremiyorum, fikir alabilirim"
},
{
"id": 1144514,
"title": "Parfüm",
"filter": "custom_label_1:   `ERKEK PARFÜM`"
},
{
"id": 1144515,
"title": "Kişisel bakım",
"filter": "custom_label_0:  [`CİLT BAKIMI`, `VÜCUT & BANYO`]"
},
{
"id": 1144516,
"title": "Saç bakımı",
"filter": "custom_label_0:  `SAÇ`"
}
]
},
{
"id": 241958,
"title": "Nasıl bir ürün almak istiyorsun?",
"if": [
1144508
],
"answers": [
{
"id": 1144517,
"title": "Özel hissettirecek parfümler",
"filter": "custom_label_1:  Kadın Parfüm"
},
{
"id": 1144519,
"title": "İndirimdeki genel ürünler",
"filter": "custom_label_0: [`CİLT BAKIMI`, `VÜCUT & BANYO`]"
},
{
"id": 1144520,
"title": "İhtiyacıma uygun setler"
}
]
},
{
"id": 241959,
"title": "Nasıl bir ürün almak istiyorsun?",
"if": [
1144513
],
"answers": [
{
"id": 1144521,
"title": "Unutulmayacak, özel",
"filter": "custom_label_1: ERKEK PARFÜM"
},
{
"id": 1144523,
"title": "İndirimdeki genel ürünler",
"filter": "custom_label_0: [`CİLT BAKIMI`, `VÜCUT & BANYO`]"
},
{
"id": 1144524,
"title": "İhtiyacıma uygun setler"
}
]
},
{
"id": 241960,
"title": "Genelde hangi kokular ilgini çeker?",
"if": [
1144507,
1144510,
1144511,
1144512,
1144519,
1144520
],
"not": true,
"answers": [
{
"id": 1144525,
"title": "Çiçeksi",
"filter": "ana_nota: çiçeksi"
},
{
"id": 1144526,
"title": "Oryantal",
"filter": "ana_nota: oryantal"
},
{
"id": 1144527,
"title": "Odunsu",
"filter": "ana_nota: odunsu"
},
{
"id": 1144528,
"title": "Ferah",
"filter": "ana_nota: ferah"
}
]
},
{
"id": 241961,
"title": "Parfümün sana nasıl hissettirmeli?",
"if": [
1144507,
1144510,
1144511,
1144512,
1144519,
1144520
],
"not": true,
"answers": [
{
"id": 1144529,
"title": "Doğal, taze",
"filter": "feeling: ferah"
},
{
"id": 1144530,
"title": "Enerjik, özgür ruhlu",
"filter": "feeling: enerjik"
},
{
"id": 1144531,
"title": "Bahar gibi ışıl ışıl",
"filter": "feeling: bahar"
},
{
"id": 1144532,
"title": "Güçlü, kendinden emin",
"filter": "feeling: güçlü"
},
{
"id": 1144533,
"title": "Tutkulu, sıcak",
"filter": "feeling: feminen"
}
]
},
{
"id": 241962,
"title": "Parfümün sana nasıl hissettirmeli?",
"if": [
1144506,
1144515,
1144516,
1144523,
1144524
],
"not": true,
"answers": [
{
"id": 1144534,
"title": "Doğal, enerjik",
"filter": "feeling: ferah"
},
{
"id": 1144535,
"title": "Güçlü, kendinden emin",
"filter": "feeling: [`maskülen`, `güçlü`]"
},
{
"id": 1144536,
"title": "Tutkulu, gizemli",
"filter": "feeling: sıcak"
}
]
},
{
"id": 241963,
"title": "Makyajda özellikle öne çıkarmayı sevdiğin yer?",
"if": [
1144510
],
"answers": [
{
"id": 1144537,
"title": "Göz",
"filter": "custom_label_1: GÖZ MAKYAJI"
},
{
"id": 1144538,
"title": "Dudak",
"filter": "custom_label_1:  DUDAK MAKYAJI"
},
{
"id": 1144539,
"title": "Tırnak",
"filter": "custom_label_1:   TIRNAK MAKYAJI"
},
{
"id": 1144540,
"title": "Dengeli bir görünüm tercih eder"
}
]
},
{
"id": 241964,
"title": "Makyajda tercih ettiğin renk tonları?",
"if": [
1144510
],
"answers": [
{
"id": 1144541,
"title": "Doğal tonlar",
"filter": "main_color_tone:   Doğal"
},
{
"id": 1144542,
"title": "Canlı ve cesur renkler",
"filter": "main_color_tone:     Canlı"
},
{
"id": 1144543,
"title": "Klasik kırmızı ve tonları",
"filter": "main_color_tone:    Klasik"
}
]
},
{
"id": 241965,
"title": "Kişisel bakımda tercih ettiğin kategori hangisi?",
"if": [
1144507,
1144509,
1144510,
1144512,
1144517,
1144520
],
"not": true,
"answers": [
{
"id": 1144544,
"title": "Cilt bakımı"
},
{
"id": 1144545,
"title": "Vücut bakımı / Hijyen"
}
]
},
{
"id": 241966,
"title": "Kişisel bakımda tercih ettiğin kategori hangisi?",
"if": [
1144506,
1144514,
1144516,
1144521,
1144524
],
"not": true,
"answers": [
{
"id": 1144546,
"title": "Cilt bakımı"
},
{
"id": 1144547,
"title": "Vücut bakımı / Hijyen"
}
]
},
{
"id": 241967,
"title": "Cilt bakım rutinin var mı?",
"if": [
1144544
],
"answers": [
{
"id": 1144548,
"title": "Evet, düzenli yaparım"
},
{
"id": 1144549,
"title": "Bazen yaparım ama düzenli değil"
},
{
"id": 1144550,
"title": "Hayır, pek ilgilenmem"
}
]
},
{
"id": 241968,
"title": "Cilt bakım rutinin var mı?",
"if": [
1144546
],
"answers": [
{
"id": 1144551,
"title": "Evet, düzenli yaparım"
},
{
"id": 1144552,
"title": "Bazen yaparım ama düzenli değil"
},
{
"id": 1144553,
"title": "Hayır, pek ilgilenmem"
}
]
},
{
"id": 241969,
"title": "Cilt bakımına yönelik endişen?",
"if": [
1144548,
1144549
],
"answers": [
{
"id": 1144554,
"title": "Akne, sivilce",
"filter": "brand:    Pure Menthe"
},
{
"id": 1144555,
"title": "Cilt parlaması, yağlanma",
"filter": "brand:    Sebo Vegetal"
},
{
"id": 1144556,
"title": "Kuruluk, nemsizlik",
"filter": "brand:    Sebo Vegetal"
},
{
"id": 1144557,
"title": "Kızarıklık, hassasiyet",
"filter": "brand:   Sebo Vegetal"
},
{
"id": 1144558,
"title": "Yaşlanma belirtileri",
"filter": "brand:  Sebo Vegetal"
}
]
},
{
"id": 241970,
"title": "Cilt bakımına yönelik endişen?",
"if": [
1144551,
1144552
],
"answers": [
{
"id": 1144559,
"title": "Akne, sivilce",
"filter": "brand:  Pure Menthe"
},
{
"id": 1144560,
"title": "Cilt parlaması, yağlanma",
"filter": "brand:  Sebo Vegetal"
},
{
"id": 1144561,
"title": "Kuruluk, nemsizlik",
"filter": "brand:  Sebo Vegetal"
},
{
"id": 1144562,
"title": "Kızarıklık, hassasiyet",
"filter": "brand:  Sebo Vegetal"
},
{
"id": 1144563,
"title": "Yaşlanma belirtileri",
"filter": "brand:  Sebo Vegetal"
}
]
},
{
"id": 241971,
"title": "Hangi koku tipini seversin?",
"if": [
1144507,
1144509,
1144510,
1144512,
1144517,
1144520,
1144548,
1144549
],
"not": true,
"answers": [
{
"id": 1144564,
"title": "Tropik",
"filter": "main_fragrance:  Tropik"
},
{
"id": 1144565,
"title": "Fresh",
"filter": "main_fragrance:   Fresh"
},
{
"id": 1144566,
"title": "Çiçeksi",
"filter": "main_fragrance:  Çiçeksi"
},
{
"id": 1144567,
"title": "Kokusuz",
"filter": "main_fragrance:   Kokusuz"
}
]
},
{
"id": 241972,
"title": "Hangi koku tipini seversin?",
"if": [
1144506,
1144514,
1144516,
1144521,
1144524,
1144551,
1144552
],
"not": true,
"answers": [
{
"id": 1144568,
"title": "Tropik",
"filter": "main_fragrance: Tropik"
},
{
"id": 1144569,
"title": "Fresh",
"filter": "main_fragrance: Fresh"
},
{
"id": 1144570,
"title": "Çiçeksi",
"filter": "main_fragrance: Çiçeksi"
},
{
"id": 1144571,
"title": "Kokusuz",
"filter": "main_fragrance: Kokusuz"
}
]
},
{
"id": 241973,
"title": "Saçınla ilgili beklentilerin?",
"if": [
1144512
],
"answers": [
{
"id": 1144572,
"title": "Daha parlak görünüm",
"filter": "label3_product_target:  Parlaklık"
},
{
"id": 1144573,
"title": "Daha hacimli saçlar",
"filter": "label3_product_target:   Hacim"
},
{
"id": 1144574,
"title": "Kolay tarama ve ipeksi saçlar",
"filter": "label3_product_target:    [`Kolay tarama`, `Bakım`]"
},
{
"id": 1144575,
"title": "Belirgin bukleler",
"filter": "label3_product_target:  Bukle belirginleştirici"
},
{
"id": 1144576,
"title": "Kepeksiz, sağlıklı saçlar",
"filter": "label3_product_target:   [`Kepek önleyici`, `Arındırma`]"
},
{
"id": 1144577,
"title": "Saç köklerini güçlendirme",
"filter": "label3_product_target:  Dökülme karşıtı"
}
]
},
{
"id": 241974,
"title": "Saçınla ilgili beklentilerin?",
"if": [
1144516
],
"answers": [
{
"id": 1144578,
"title": "Daha parlak görünüm",
"filter": "label3_product_target:  Parlaklık"
},
{
"id": 1144579,
"title": "Kepeksiz, sağlıklı saçlar",
"filter": "label3_product_target: [`Kepek önleyici`, `Arındırma`]"
},
{
"id": 1144580,
"title": "Saç köklerini güçlendirme",
"filter": "label3_product_target:   Dökülme karşıtı"
}
]
},
{
"id": 241975,
"title": "Saç bakımına ne kadar vakit ayırabilirsin?",
"if": [
1144512
],
"answers": [
{
"id": 1144581,
"title": "Düzenli bakım yapmaya vakit ayırabilirim",
"filter": "label3_product_target:  [`Advanced`, `Medium`, `Basic`]"
},
{
"id": 1144582,
"title": "Her gün değil ama arada sırada yapabilirim",
"filter": "label3_product_target:  [`Medium`, `Basic `]"
},
{
"id": 1144583,
"title": "Çok vaktim yok, sadece duştayken",
"filter": "label3_product_target:  [`Medium`, `Basic `]"
}
]
},
{
"id": 241976,
"title": "Saç bakımına ne kadar vakit ayırabilirsin?",
"if": [
1144516
],
"answers": [
{
"id": 1144584,
"title": "Düzenli bakım yapmaya vakit ayırabilirim",
"filter": "label3_product_target:  [`Advanced`, `Medium`, `Basic`]"
},
{
"id": 1144585,
"title": "Her gün değil ama arada sırada yapabilirim",
"filter": "label3_product_target:  [`Medium`, `Basic `]"
},
{
"id": 1144586,
"title": "Çok vaktim yok, sadece duştayken",
"filter": "label3_product_target:  [`Medium`, `Basic `]"
}
]
},
{
"id": 241977,
"title": "Kampanyada hangi kategoriden set arıyorsun?",
"if": [
1144520
],
"answers": [
{
"id": 1144587,
"title": "Cilt bakımı",
"filter": "noel_product_type: Cilt Bakım"
},
{
"id": 1144588,
"title": "Saç bakım",
"filter": "noel_product_type: Saç Bakım"
},
{
"id": 1144589,
"title": "Parfüm",
"filter": "noel_product_type: Kadın Parfüm"
},
{
"id": 1144590,
"title": "Güneş koruyucu",
"filter": "noel_product_type: Güneş Koruyucu"
},
{
"id": 1144591,
"title": "Vücut bakım",
"filter": "noel_product_type: Kadın Vücut Bakım"
}
]
},
{
"id": 241978,
"title": "Cilt bakımına yönelik endişen?",
"if": [
1144587
],
"answers": [
{
"id": 1144592,
"title": "Akne, sivilce",
"filter": "noel_product_type_2:  Akne"
},
{
"id": 1144593,
"title": "Cilt parlaması, yağlanma",
"filter": "noel_product_type_2:  Karma/Yağlı Cilt"
},
{
"id": 1144594,
"title": "Kuruluk, nemsizlik",
"filter": "noel_product_type_2:  Kuru"
},
{
"id": 1144595,
"title": "Leke ve hassasiyet",
"filter": "noel_product_type_2:  [`Hassas`, `Leke`]"
},
{
"id": 1144596,
"title": "Yaşlanma belirtileri",
"filter": "noel_product_type_2:   Anti - Age"
},
{
"id": 1144597,
"title": "Bilmiyorum / Kararsızım",
"filter": "noel_product_type_2:  Genel"
}
]
},
{
"id": 241979,
"title": "Saçınla ilgili beklentilerin?",
"if": [
1144588
],
"answers": [
{
"id": 1144598,
"title": "Daha hacimli saçlar",
"filter": "noel_product_type_2: Hacim"
},
{
"id": 1144599,
"title": "Daha canlı saçlar",
"filter": "noel_product_type_2: Canlandırma"
},
{
"id": 1144600,
"title": "Belirgin bukleler",
"filter": "noel_product_type_2: Kıvırcık"
},
{
"id": 1144601,
"title": "Kepeksiz, sağlıklı saçlar",
"filter": "noel_product_type_2: Kepek"
},
{
"id": 1144602,
"title": "Saç köklerini güçlendirme",
"filter": "noel_product_type_2: Dökülme"
}
]
},
{
"id": 241980,
"title": "Kampanyada hangi kategoriden set arıyorsun?",
"if": [
1144524
],
"answers": [
{
"id": 1144603,
"title": "Cilt bakımı",
"filter": "noel_product_type: Cilt Bakım"
},
{
"id": 1144604,
"title": "Saç bakım",
"filter": "noel_product_type: Saç Bakım"
},
{
"id": 1144605,
"title": "Parfüm",
"filter": "noel_product_type: Erkek Parfüm"
},
{
"id": 1144606,
"title": "Güneş koruyucu",
"filter": "noel_product_type: Güneş Koruyucu"
},
{
"id": 1144607,
"title": "Vücut bakım",
"filter": "noel_product_type: Erkek Vücut Bakım"
}
]
},
{
"id": 241981,
"title": "Cilt bakımına yönelik endişen?",
"if": [
1144603
],
"answers": [
{
"id": 1144608,
"title": "Akne, sivilce",
"filter": "noel_product_type_2: Akne"
},
{
"id": 1144609,
"title": "Cilt parlaması, yağlanma",
"filter": "noel_product_type_2: Karma/Yağlı Cilt"
},
{
"id": 1144610,
"title": "Kuruluk, nemsizlik",
"filter": "noel_product_type_2: Kuru"
},
{
"id": 1144611,
"title": "Kızarıklık, hassasiyet",
"filter": "noel_product_type_2: [`Hassas`, `Leke`]"
},
{
"id": 1144612,
"title": "Yaşlanma belirtileri",
"filter": "noel_product_type_2:  Anti - Age"
},
{
"id": 1144613,
"title": "Bilmiyorum / Kararsızım",
"filter": "noel_product_type_2:  Genel"
}
]
},
{
"id": 241982,
"title": "Saçınla ilgili beklentilerin?",
"if": [
1144604
],
"answers": [
{
"id": 1144614,
"title": "Daha parlak saçlar",
"filter": "noel_product_type_2:  Hacim"
},
{
"id": 1144615,
"title": "Kepeksiz, sağlıklı saçlar",
"filter": "noel_product_type_2: Kepek"
},
{
"id": 1144616,
"title": "Saç köklerini güçlendirme",
"filter": "noel_product_type_2: Dökülme"
}
]
}
]
},
{
"id": "3126acd9-a921-47e0-b511-06d5965de4d1",
"title": "25.yil ",
"questions": [
{
"id": 268214,
"title": "Öncelikle kim için ürün arıyorsun?",
"if": [],
"answers": [
{
"id": 1271464,
"title": "Kadın"
},
{
"id": 1271465,
"title": "Erkek"
}
]
},
{
"id": 268215,
"title": "İndirimi yakalamak istediğin özel bir kategori var mı?",
"if": [
1271464
],
"answers": [
{
"id": 1271466,
"title": "Karar veremiyorum, fikir alabilirim"
},
{
"id": 1271467,
"title": "Parfüm",
"filter": "custom_label_1:[`Kadın Parfüm`,Unisex,`PARFÜM SERİSİNE GÖRE`,`Pleines Nature`,`KOKU AİLESİNE GÖRE`]"
},
{
"id": 1271468,
"title": "Makyaj",
"filter": "custom_label_0: MAKYAJ"
},
{
"id": 1271469,
"title": "Kişisel bakım",
"filter": "custom_label_0:[`CİLT BAKIMI`,`VÜCUT & BANYO`]"
},
{
"id": 1271470,
"title": "Saç bakımı",
"filter": "custom_label_0: SAÇ"
}
]
},
{
"id": 268216,
"title": "İndirimi yakalamak istediğin özel bir kategori var mı?",
"if": [
1271465
],
"answers": [
{
"id": 1271471,
"title": "Karar veremiyorum, fikir alabilirim"
},
{
"id": 1271472,
"title": "Parfüm",
"filter": "custom_label_1:[`ERKEK PARFÜM`,Unisex]"
},
{
"id": 1271473,
"title": "Kişisel bakım",
"filter": "custom_label_0:[`CİLT BAKIMI`,`VÜCUT & BANYO`]"
},
{
"id": 1271474,
"title": "Saç bakımı",
"filter": "custom_label_0: SAÇ"
}
]
},
{
"id": 268217,
"title": "Nasıl bir ürün almak istiyorsun?",
"if": [
1271466
],
"answers": [
{
"id": 1271475,
"title": "Özel hissettirecek parfümler",
"filter": "custom_label_1: `Kadın Parfüm`"
},
{
"id": 1271476,
"title": "İndirimdeki genel ürünler",
"filter": "custom_label_0:[`CİLT BAKIMI`,`VÜCUT & BANYO`]"
}
]
},
{
"id": 268218,
"title": "Nasıl bir ürün almak istiyorsun?",
"if": [
1271471
],
"answers": [
{
"id": 1271478,
"title": "Özel hissettirecek parfümler",
"filter": "custom_label_1: `ERKEK PARFÜM`"
},
{
"id": 1271479,
"title": "İndirimdeki genel ürünler",
"filter": "custom_label_0:[`CİLT BAKIMI`,`VÜCUT & BANYO`]"
}
]
},
{
"id": 268219,
"title": "Genelde hangi kokular ilgini çeker?",
"if": [
1271465,
1271468,
1271469,
1271470,
1271476
],
"not": true,
"answers": [
{
"id": 1271481,
"title": "Çiçeksi",
"filter": "ana_nota: çiçeksi"
},
{
"id": 1271482,
"title": "Oryantal",
"filter": "ana_nota: oryantal"
},
{
"id": 1271483,
"title": "Odunsu",
"filter": "ana_nota: odunsu"
},
{
"id": 1271484,
"title": "Ferah",
"filter": "ana_nota: ferah"
}
]
},
{
"id": 268220,
"title": "Parfümün sana nasıl hissettirmeli?",
"if": [
1271465,
1271468,
1271469,
1271470,
1271476
],
"not": true,
"answers": [
{
"id": 1271485,
"title": "Doğal, taze",
"filter": "feeling: ferah"
},
{
"id": 1271486,
"title": "Enerjik, özgür ruhlu",
"filter": "feeling: enerjik"
},
{
"id": 1271487,
"title": "Bahar gibi ışıl ışıl",
"filter": "feeling: ferah"
},
{
"id": 1271488,
"title": "Güçlü, kendinden emin",
"filter": "feeling: sıcak"
},
{
"id": 1271489,
"title": "Tutkulu, sıcak",
"filter": "feeling: ferah"
}
]
},
{
"id": 268221,
"title": "Parfümün sana nasıl hissettirmeli?",
"if": [
1271464,
1271473,
1271474,
1271479
],
"not": true,
"answers": [
{
"id": 1271490,
"title": "Doğal, enerjik",
"filter": "feeling: ferah"
},
{
"id": 1271491,
"title": "Güçlü, kendinden emin",
"filter": "feeling:[maskülen,güçlü]"
},
{
"id": 1271492,
"title": "Tutkulu, gizemli",
"filter": "feeling: sıcak"
}
]
},
{
"id": 268222,
"title": "Makyajda öne çıkarmak istediğin yer?",
"if": [
1271468
],
"answers": [
{
"id": 1271493,
"title": "Göz",
"filter": "custom_label_1: `GÖZ MAKYAJI`"
},
{
"id": 1271494,
"title": "Dudak",
"filter": "custom_label_1: `DUDAK MAKYAJI`"
},
{
"id": 1271495,
"title": "Tırnak",
"filter": "custom_label_1: `TIRNAK MAKYAJI`"
},
{
"id": 1271496,
"title": "Ten",
"filter": "custom_label_1:[`Ten makyajı`,`ürün tipine göre`]"
}
]
},
{
"id": 268253,
"title": "Önceliğin hangisi?",
"if": [
1271496
],
"answers": [
{
"id": 1271599,
"title": "Fondöten",
"filter": "name:[`Kusursuz Ten Fondöten-E Vitamini- Vegan`,`Teint Radiance Işıltı Veren Serum Fondöten`]"
},
{
"id": 1271600,
"title": "Kapatıcı",
"filter": "name: `likit kapatıcı`"
},
{
"id": 1271601,
"title": "BB Krem",
"filter": "name: `BB Krem`"
},
{
"id": 1271602,
"title": "Allık",
"filter": "name:[Allık-E,`Krem Allık`]"
},
{
"id": 1271603,
"title": "Ten makyaj aksesuarları",
"filter": "name:[fırçası,süngeri]"
}
]
},
{
"id": 268254,
"title": "Önceliğin hangisi?",
"if": [
1271493
],
"answers": [
{
"id": 1271611,
"title": "Hacimli ve uzun kirpikler",
"filter": "name: maskara"
},
{
"id": 1271612,
"title": "Bakışlara renk katan göz farları",
"filter": "name: `krem dokulu far`"
}
]
},
{
"id": 268255,
"title": "Dudak makyajında önceliğin hangisi?",
"if": [
1271494
],
"answers": [
{
"id": 1271615,
"title": "Mat ve kalıcılık",
"filter": "name: mat"
},
{
"id": 1271616,
"title": "Parlak ve ışıltılı seçenekler",
"filter": "name: `glow ruj`"
},
{
"id": 1271617,
"title": "Yoğun nemlendiren doğal renkler",
"filter": "name:[`dudak balsamı`,`kalem ruj`]"
}
]
},
{
"id": 268256,
"title": "Önceliğin hangisi?",
"if": [
1271495
],
"answers": [
{
"id": 1271621,
"title": "Renkli ojeler",
"filter": "name: `Laque Botanique Ultra Parlak Renkli Oje`"
},
{
"id": 1271622,
"title": "Bakım yapan ürünler",
"filter": "name:[`güçlendirici oje`,`tırnak bakım yağı`]"
}
]
},
{
"id": 268224,
"title": "Kişisel bakımda tercih ettiğin kategori hangisi?",
"if": [
1271465,
1271467,
1271468,
1271470,
1271475
],
"not": true,
"answers": [
{
"id": 1271500,
"title": "Cilt bakımı"
},
{
"id": 1271501,
"title": "Vücut bakımı / Hijyen"
}
]
},
{
"id": 268225,
"title": "Kişisel bakımda tercih ettiğin kategori hangisi?",
"if": [
1271464,
1271472,
1271474,
1271478
],
"not": true,
"answers": [
{
"id": 1271502,
"title": "Cilt bakımı"
},
{
"id": 1271503,
"title": "Vücut bakımı / Hijyen"
}
]
},
{
"id": 268226,
"title": "Cilt bakım rutinin var mı?",
"if": [
1271500
],
"answers": [
{
"id": 1271504,
"title": "Evet, düzenli yaparım"
},
{
"id": 1271505,
"title": "Bazen yaparım ama düzenli değil"
},
{
"id": 1271506,
"title": "Hayır, pek ilgilenmem"
}
]
},
{
"id": 268227,
"title": "Cilt bakım rutinin var mı?",
"if": [
1271502
],
"answers": [
{
"id": 1271507,
"title": "Evet, düzenli yaparım"
},
{
"id": 1271508,
"title": "Bazen yaparım ama düzenli değil"
},
{
"id": 1271509,
"title": "Hayır, pek ilgilenmem"
}
]
},
{
"id": 268228,
"title": "Cilt bakımına yönelik endişen?",
"if": [
1271504,
1271505
],
"answers": [
{
"id": 1271510,
"title": "Akne, sivilce",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1271511,
"title": "Cilt parlaması, yağlanma",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1271512,
"title": "Kuruluk, nemsizlik",
"filter": "brand:[`hydra water`,`pure algue`]"
},
{
"id": 1271513,
"title": "Kızarıklık, hassasiyet",
"filter": "brand:[`Pure / Sensitive Camomille`,`Pure Camomille`,`Pure Camomille`,`Sensitive Camomille`,`Pure Algue Sensitive`,`Glow Energie`,`hydra water`]"
},
{
"id": 1271514,
"title": "Yaşlanma belirtileri",
"filter": "brand:[`Anti-Age Global`,`Riche Creme`,`Riche Creme`]"
},
{
"id": 1271515,
"title": "Güneş hassasiyeti",
"filter": "name:[Solaire,`Orta Açık - Kaolin (Beyaz Kil`,`Güneş korumalı`,`Güneş koruyucu`]",
"query": "Güneş Kremi"
},
{
"id": 1271516,
"title": "Yorgun cilt görünümü",
"filter": "brand: `Glow energie`"
}
]
},
{
"id": 268229,
"title": "Cilt bakımına yönelik endişen?",
"if": [
1271507,
1271508
],
"answers": [
{
"id": 1271517,
"title": "Akne, sivilce",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1271518,
"title": "Cilt parlaması, yağlanma",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1271519,
"title": "Kuruluk, nemsizlik",
"filter": "brand:[hydra] && name:!:[`Ton Eşitleyici`]"
},
{
"id": 1271520,
"title": "Kızarıklık, hassasiyet",
"filter": "brand:[water] && name:!:[`Ton eşitleyici`]"
},
{
"id": 1271521,
"title": "Yaşlanma belirtileri",
"filter": "brand:[`Anti-Age Global`,`Riche Creme`,`Riche Creme`,`Lift Pro Collagene`]"
},
{
"id": 1271522,
"title": "Güneş hassasiyeti",
"filter": "title:[Solaire,`Güneş koruyucu`,`Güneş koruma`]"
},
{
"id": 1271523,
"title": "Yorgun cilt görünümü",
"filter": "brand: `Glow energie`"
}
]
},
{
"id": 268230,
"title": "Hangi koku tipini seversin?",
"if": [
1271465,
1271467,
1271468,
1271470,
1271475,
1271504,
1271505
],
"not": true,
"answers": [
{
"id": 1271527,
"title": "Kokusuz",
"filter": "main_fragrance: Kokusuz"
},
{
"id": 1271524,
"title": "Tropik",
"filter": "main_fragrance:[Tropik,Egzotik]"
},
{
"id": 1271525,
"title": "Fresh",
"filter": "main_fragrance:[Fresh,Ferah]"
},
{
"id": 1271526,
"title": "Çiçeksi",
"filter": "main_fragrance: Çiçeksi"
}
]
},
{
"id": 268231,
"title": "Hangi koku tipini seversin?",
"if": [
1271464,
1271472,
1271474,
1271478,
1271507,
1271508
],
"not": true,
"answers": [
{
"id": 1271528,
"title": "Tropik",
"filter": "main_fragrance:[Tropik,Egzotik]"
},
{
"id": 1271529,
"title": "Fresh",
"filter": "main_fragrance: Fresh"
},
{
"id": 1271530,
"title": "Çiçeksi",
"filter": "main_fragrance: Çiçeksi"
},
{
"id": 1271531,
"title": "Kokusuz",
"filter": "main_fragrance: Kokusuz"
}
]
},
{
"id": 268232,
"title": "Saçınla ilgili beklentilerin?",
"if": [
1271470
],
"answers": [
{
"id": 1271537,
"title": "Saç köklerini güçlendirme",
"filter": "label3_product_target: `Dökülme karşıtı`"
},
{
"id": 1271536,
"title": "Kepeksiz, sağlıklı saçlar",
"filter": "label3_product_target:[`Kepek önleyici`,Arındırma]"
},
{
"id": 1271535,
"title": "Belirgin bukleler",
"filter": "label3_product_target: `Bukle belirginleştirici`"
},
{
"id": 1271534,
"title": "Kolay tarama ve ipeksi saçlar",
"filter": "label3_product_target:[`Kolay tarama`,Bakım]"
},
{
"id": 1271533,
"title": "Daha hacimli saçlar",
"filter": "label3_product_target: Hacim"
},
{
"id": 1271532,
"title": "Daha parlak görünüm",
"filter": "label3_product_target: Parlaklık"
}
]
},
{
"id": 268233,
"title": "Saçınla ilgili beklentilerin?",
"if": [
1271474
],
"answers": [
{
"id": 1271538,
"title": "Daha parlak görünüm",
"filter": "label3_product_target: Parlaklık"
},
{
"id": 1271539,
"title": "Kepeksiz, sağlıklı saçlar",
"filter": "label3_product_target:[`Kepek önleyici`,Arındırma]"
},
{
"id": 1271540,
"title": "Saç köklerini güçlendirme",
"filter": "label3_product_target: `Dökülme karşıtı`"
}
]
},
{
"id": 268234,
"title": "Saç bakımına ne kadar vakit ayırabilirsin?",
"if": [
1271470
],
"answers": [
{
"id": 1271543,
"title": "Çok vaktim yok, sadece duştayken",
"filter": "label4_product_step:[Medium,Basic]"
},
{
"id": 1271542,
"title": "Her gün değil ama arada sırada yapabilirim",
"filter": "label4_product_step:[Medium,Basic]"
},
{
"id": 1271541,
"title": "Düzenli bakım yapmaya vakit ayırabilirim",
"filter": "label4_product_step:[Advanced,Medium,Basic]"
}
]
},
{
"id": 268235,
"title": "Saç bakımına ne kadar vakit ayırabilirsin?",
"if": [
1271474
],
"answers": [
{
"id": 1271544,
"title": "Düzenli bakım yapmaya vakit ayırabilirim",
"filter": "label4_product_step:[Advanced,Medium,Basic]"
},
{
"id": 1271545,
"title": "Her gün değil ama arada sırada yapabilirim",
"filter": "label4_product_step:[Medium,Basic]"
},
{
"id": 1271546,
"title": "Çok vaktim yok, sadece duştayken",
"filter": "label4_product_step:[Medium,Basic]"
}
]
}
]
},
{
"id": "236faab9-f3ed-4316-8e88-681c4765aee5",
"title": "anti_age",
"questions": [
{
"id": 230357,
"title": "Cildinizi en iyi nasıl tanımlarsınız?",
"if": [],
"answers": [
{
"id": 1087457,
"title": "Karma / Yağlı"
},
{
"id": 1087458,
"title": "Kuru"
},
{
"id": 1087459,
"title": "Normal"
},
{
"id": 1087460,
"title": "Hassas"
},
{
"id": 1087461,
"title": "Emin Değilim"
}
]
},
{
"id": 230359,
"title": "Cildinizde yaşlanma belirtileri (ince çizgiler, kırışıklık vb.) var mı?",
"if": [],
"answers": [
{
"id": 1087462,
"title": "Henüz değil ve yaşlanma belirtilerini geciktirmek istiyorum"
},
{
"id": 1087463,
"title": "Evet ve doğru bakımı uygulamak istiyorum"
}
]
},
{
"id": 230360,
"title": "Cilt tonunuz düzensiz görünüyor mu veya izleriniz var mı?",
"if": [
1087462
],
"answers": [
{
"id": 1087468,
"title": "Evet",
"filter": "brand: `Bright Botanical`"
},
{
"id": 1087469,
"title": "Hayır",
"filter": "brand:[`Anti-Age Global`,`Riche Creme`,`Pure / Sensitive Camomille`,`Lift Pro Collagene`,`Glow Energie`]"
}
]
},
{
"id": 230361,
"title": "Cilt bakımınız için hangi ürünleri kullanıyorsunuz / tercih edersiniz?",
"if": [
1087462,
1087468
],
"answers": [
{
"id": 1087470,
"title": "Gündüz / Gece Kremi",
"filter": "custom_label_2:[`Gece Kremi`,`Gündüz Kremi`]"
},
{
"id": 1087471,
"title": "Serum uzman bakımlar",
"filter": "custom_label_2: Serumu"
},
{
"id": 1087472,
"title": "Göz kremi",
"filter": "custom_label_2: `Göz Kremi`"
},
{
"id": 1087473,
"title": "Temizleyici",
"filter": "custom_label_2:[`Makyaj Temizleyiciler`,`Temizleme Jeli / Yağı`,`Göz Makyaj Temizleyiciler`]"
},
{
"id": 1087474,
"title": "Hiçbiri"
}
]
},
{
"id": 230366,
"title": "Cilt bakımınız için hangi ürünleri kullanıyorsunuz / tercih edersiniz?",
"if": [
1087462,
1087469
],
"answers": [
{
"id": 1087495,
"title": "Gündüz / Gece Kremi",
"filter": "custom_label_2:[`Gündüz Kremi`,`Gece Kremi`]"
},
{
"id": 1087496,
"title": "Serum uzman bakımlar",
"filter": "custom_label_2: Serumu"
},
{
"id": 1087497,
"title": "Göz kremi",
"filter": "custom_label_2: `Göz Kremi`"
},
{
"id": 1087498,
"title": "Hiçbiri"
}
]
},
{
"id": 230363,
"title": "Cilt yaşlanmasıyla ilgili ana şikayetiniz hangisi?",
"if": [
1087463
],
"answers": [
{
"id": 1087479,
"title": "İnce çizgiler",
"filter": "brand:[`Anti-Age Global`,`Pure / Sensitive Camomille`,`Lift Pro Collagene`,`Lift Pro Collagene`]"
},
{
"id": 1087480,
"title": "Sarkma ve sıkılık kaybı",
"filter": "brand:[`Pure / Sensitive Camomille`,`Lift Pro Collagene`]"
},
{
"id": 1087481,
"title": "Dolgunluk kaybı ve kırışıklıklar",
"filter": "brand:[`Pure / Sensitive Camomille`,`Lift Pro Collagene`]"
},
{
"id": 1087482,
"title": "Oturmuş derin kırışıklıklar",
"filter": "brand:[`Riche Creme`,`Pure / Sensitive Camomille`]"
},
{
"id": 1087483,
"title": "Cilt lekeleri",
"filter": "brand:[`Bright Botanical`,`Pure / Sensitive Camomille`]"
}
]
},
{
"id": 230365,
"title": "Cilt bakımınız için hangi ürünleri kullanıyorsunuz / tercih edersiniz?",
"if": [
1087463
],
"answers": [
{
"id": 1087485,
"title": "Gündüz / Gece Kremi",
"filter": "custom_label_2:[`Gece Kremi`,`Gündüz Kremi`]"
},
{
"id": 1087486,
"title": "Serum uzman bakımlar",
"filter": "custom_label_2: Serumu"
},
{
"id": 1087487,
"title": "Göz kremi",
"filter": "custom_label_2: `Göz Kremi`"
},
{
"id": 1087488,
"title": "Temizleyici",
"filter": "custom_label_2:[Makyaj,`Temizleme Jeli / Yağı`,`Göz Makyaj Temizleyiciler`]"
},
{
"id": 1087489,
"title": "Hiçbiri"
}
]
},
{
"id": 230367,
"title": "Dışarı çıkarken düzenli olarak güneş kremi sürüyor musunuz?",
"if": [],
"answers": [
{
"id": 1087499,
"title": "Evet, mutlaka"
},
{
"id": 1087500,
"title": "Sadece güneşli havalarda"
},
{
"id": 1087501,
"title": "Ancak havuza ya da plaja gidiyorsam"
},
{
"id": 1087502,
"title": "Hayır, hiç kullanmıyorum"
}
]
},
{
"id": 242850,
"title": "Cinsiyetinizi öğrenebilir miyiz?",
"if": [],
"answers": [
{
"id": 1148246,
"title": "Kadın"
},
{
"id": 1148247,
"title": "Erkek"
},
{
"id": 1148248,
"title": "Belirtmek istemiyorum"
}
]
},
{
"id": 242849,
"title": "Son olarak, yaş aralığınızı bizimle paylaşır mısınız?",
"if": [],
"answers": [
{
"id": 1148241,
"title": "18 - 24"
},
{
"id": 1148242,
"title": "25 - 34"
},
{
"id": 1148243,
"title": "35 - 44"
},
{
"id": 1148244,
"title": "45 - 55"
},
{
"id": 1153686,
"title": "55+"
},
{
"id": 1148245,
"title": "Belirtmek istemiyorum"
}
]
}
]
},
{
"id": "1e4f0949-51af-4512-b7f5-bc2217f91028",
"title": "parfum",
"questions": [
{
"id": 258990,
"title": "Genelde hangi kokular ilginizi çeker?",
"if": [],
"answers": [
{
"id": 1226650,
"title": "Çiçeksi",
"filter": "ana_nota:         `çiçeksi `"
},
{
"id": 1226651,
"title": "Oryantal",
"filter": "ana_nota:     `oryantal`"
},
{
"id": 1226652,
"title": "Odunsu",
"filter": "ana_nota:     `odunsu`"
},
{
"id": 1226653,
"title": "Ferah",
"filter": "ana_nota:    `ferah`"
}
]
},
{
"id": 258991,
"title": "Parfümünüz size nasıl hissettirmeli?",
"if": [],
"not": true,
"answers": [
{
"id": 1226654,
"title": "Doğal, tazelenmiş",
"filter": "feeling: ferah"
},
{
"id": 1226655,
"title": "Enerjik, özgür ruhlu",
"filter": "feeling:[enerjik,ferah]"
},
{
"id": 1226656,
"title": "Bahar gibi ışıl ışıl",
"filter": "feeling: ferah"
},
{
"id": 1226657,
"title": "Güçlü, kendinden emin"
},
{
"id": 1226658,
"title": "Tutkulu, sıcak",
"filter": "feeling: sıcak"
}
]
},
{
"id": 258992,
"title": "Burç grubunuz hangisi?",
"if": [],
"answers": [
{
"id": 1226659,
"title": "Ateş",
"filter": "ana_nota: odunsu"
},
{
"id": 1226660,
"title": "Toprak",
"filter": "ana_nota: oryantal"
},
{
"id": 1226661,
"title": "Hava",
"filter": "ana_nota: çiçeksi"
},
{
"id": 1226662,
"title": "Su",
"filter": "ana_nota: ferah"
}
]
},
{
"id": 258994,
"title": "Kullandığınız kokuların ne kadar fark edilir olmasını tercih edersiniz?",
"if": [],
"answers": [
{
"id": 1226667,
"title": "Yoğun, baskın kokuları severim"
},
{
"id": 1226668,
"title": "Baskın olmasın ama fark edilsin"
},
{
"id": 1226669,
"title": "Hafif ve ferah olsun, yoğun kokuları sevmiyorum"
}
]
},
{
"id": 258996,
"title": "Yeni bir parfüm arayışına girmenizi sağlayan hangisi oldu?",
"if": [],
"answers": [
{
"id": 1226673,
"title": "Parfümüm bitti, yeni bir parfüm arıyorum"
},
{
"id": 1226674,
"title": "Yeni kokuları keşfetmek istiyorum"
},
{
"id": 1226675,
"title": "Yves Rocher parfümlerini daha önce kullanmadım, merak ettim"
},
{
"id": 1226676,
"title": "Parfüm aramıyorum, görünce denemek istedim"
}
]
},
{
"id": 259003,
"title": "Son olarak, yaş aralığınızı bizimle paylaşır mısınız?",
"if": [],
"answers": [
{
"id": 1226698,
"title": "18 - 24"
},
{
"id": 1226699,
"title": "25 - 34"
},
{
"id": 1226700,
"title": "35 - 44"
},
{
"id": 1226701,
"title": "45+"
},
{
"id": 1226702,
"title": "Belirtmek istemiyorum"
}
]
}
]
},
{
"id": "a6bf82ae-d16d-4e2f-bc99-780a55cdf384",
"title": "cilt_bakim_rutini",
"questions": [
{
"id": 261385,
"title": "Cildini gün içinde en çok nasıl hissediyorsun?",
"if": [],
"answers": [
{
"id": 1237816,
"title": "Kuru ve gergin"
},
{
"id": 1237817,
"title": "Yağlı ve parlak"
},
{
"id": 1237818,
"title": "T bölgem yağlı, yanaklarım daha kuru / normal"
},
{
"id": 1237819,
"title": "Normal ve dengeli"
},
{
"id": 1237820,
"title": "Kolay kızaran / hassas"
},
{
"id": 1237821,
"title": "Emin değilim"
}
]
},
{
"id": 261386,
"title": "Cildin için en önemli bakım hedefin hangisi?",
"if": [],
"answers": [
{
"id": 1237829,
"title": "💧 Yağlanma & Akne",
"filter": "concern_tags:[akne/sivilce,yağlanma/parlama,`siyah nokta/gözenek`]"
},
{
"id": 1237830,
"title": "🌿 Kuruluk & Nemsizlik",
"filter": "concern_tags:[nem/kuruluk]"
},
{
"id": 1237831,
"title": "🤍 Hassasiyet & Kızarıklık",
"filter": "concern_tags:[hassasiyet/kızarıklık]"
},
{
"id": 1237832,
"title": "✨ Mat & Yorgun Görünüm",
"filter": "concern_tags:[ışıltı/canlılık]"
},
{
"id": 1237833,
"title": "☀️ Leke & Ton Eşitsizliği",
"filter": "concern_tags:[`leke/ton eşitsizliği`]"
},
{
"id": 1237834,
"title": "🌸 Yaşlanma Belirtileri",
"filter": "concern_tags:[`yaşlanma belirtileri`,sıkılık/dolgunluk]"
},
{
"id": 1237835,
"title": "🧴 Temel Rutin İstiyorum",
"filter": "concern_tags:[`temel rutin/tanışma`]"
}
]
},
{
"id": 261387,
"title": "Bu konuda seni en çok hangisi rahatsız ediyor?",
"if": [
1237829
],
"answers": [
{
"id": 1237836,
"title": "Gün içinde yağlanma ve parlama",
"filter": "primary_routine_code: R01"
},
{
"id": 1237837,
"title": "Sivilce / akne görünümü",
"filter": "primary_routine_code: R01"
},
{
"id": 1237838,
"title": "Siyah nokta ve gözenek görünümü",
"filter": "primary_routine_code: R02"
},
{
"id": 1237839,
"title": "Cildimi kurutmadan arındırmak istiyorum",
"filter": "primary_routine_code: R01"
},
{
"id": 1237840,
"title": "Hassasiyetle birlikte yağlanma yaşıyorum",
"filter": "primary_routine_code:[R01,R04]"
}
]
},
{
"id": 261388,
"title": "Nem ihtiyacın daha çok nasıl hissediliyor?",
"if": [
1237830
],
"answers": [
{
"id": 1248465,
"title": "Temizlik sonrası cildim geriliyor",
"filter": "primary_routine_code:[R03]"
},
{
"id": 1248466,
"title": "Gün içinde nem desteği yetmiyor",
"filter": "primary_routine_code:[R03]"
},
{
"id": 1248467,
"title": "Cildim çok kuru / pul pul görünüyor",
"filter": "primary_routine_code:[R03]"
},
{
"id": 1248468,
"title": "Hafif, günlük bir nem rutini yeterli",
"filter": "primary_routine_code:[R03]"
},
{
"id": 1248469,
"title": "Haftalık nem maskesi gibi ek bakım da isterim",
"filter": "primary_routine_code:[R03,R09]"
}
]
},
{
"id": 261389,
"title": "Hassasiyet cildinde en çok nasıl kendini gösteriyor?",
"if": [
1237831
],
"answers": [
{
"id": 1237846,
"title": "Cildim kolay kızarıyor",
"filter": "primary_routine_code: R04"
},
{
"id": 1237847,
"title": "Temizlik sonrası gerilme / rahatsızlık hissediyorum",
"filter": "primary_routine_code:[R03,R04]"
},
{
"id": 1237848,
"title": "Cildim kolay tepki veriyor, daha nazik ürünler istiyorum",
"filter": "primary_routine_code: R04"
},
{
"id": 1237849,
"title": "Hassasiyetle birlikte kuruluk yaşıyorum",
"filter": "primary_routine_code:[R03,R04]"
},
{
"id": 1237850,
"title": "Hassasiyetle birlikte yağlanma / akne eğilimi yaşıyorum",
"filter": "primary_routine_code:[R04,R01]"
}
]
},
{
"id": 261417,
"title": "Canlı görünüm ihtiyacın daha çok nerede öne çıkıyor?",
"if": [
1237832
],
"answers": [
{
"id": 1237961,
"title": "Tüm yüzümde daha canlı ve ışıltılı görünüm istiyorum",
"filter": "primary_routine_code:[R06,R03]"
},
{
"id": 1237962,
"title": "Göz çevremde daha aydınlık / dinlenmiş görünüm istiyorum",
"filter": "primary_routine_code: R06",
"query": "göz"
},
{
"id": 1237963,
"title": "Cildimi pürüzsüzleştirip tazelemek istiyorum",
"filter": "primary_routine_code:[R06]"
},
{
"id": 1237964,
"title": "Gündüz rutinime ışıltı veren pratik bir bakım eklemek istiyorum",
"filter": "primary_routine_code: R06"
}
]
},
{
"id": 261390,
"title": "Ton eşitsizliği veya leke görünümünde önceliğin hangisi?",
"if": [
1237833
],
"answers": [
{
"id": 1237851,
"title": "Leke görünümüne odaklanmak",
"filter": "primary_routine_code: R05"
},
{
"id": 1237852,
"title": "Cilt tonumu daha eşit ve aydınlık göstermek",
"filter": "primary_routine_code:[R06,R05]"
},
{
"id": 1237853,
"title": "Gece bakımında leke karşıtı destek almak",
"filter": "primary_routine_code: R05"
},
{
"id": 1237854,
"title": "Gündüz rutinimi güneş korumasıyla desteklemek",
"filter": "primary_routine_code: R05",
"query": "Güneş"
},
{
"id": 1237855,
"title": "Leke ve yaşlanma belirtilerine birlikte bakım yapmak",
"filter": "primary_routine_code:[R05,R08]"
}
]
},
{
"id": 261391,
"title": "Yaşlanma karşıtı bakımda önceliğin hangisi?",
"if": [
1237834
],
"answers": [
{
"id": 1237856,
"title": "İnce çizgi ve kırışıklık görünümüne destek",
"filter": "primary_routine_code: R08"
},
{
"id": 1237857,
"title": "Sıkılık ve dolgunluk hissi",
"filter": "primary_routine_code: R07"
},
{
"id": 1237858,
"title": "Leke görünümü ve cilt tonu eşitsizliği",
"filter": "primary_routine_code:[R05,R08]"
},
{
"id": 1237859,
"title": "Göz çevresi bakımı",
"filter": "primary_routine_code:[R05,R08]",
"query": "göz"
}
]
},
{
"id": 261392,
"title": "Cilt bakımında sana en yakın beklenti hangisi?",
"if": [
1237835
],
"answers": [
{
"id": 1237860,
"title": "Cildimi temiz ve dengeli tutmak",
"filter": "primary_routine_code:[R01,R03,R04]"
},
{
"id": 1237861,
"title": "Cildimi nemlendirmek ve daha konforlu hissettirmek",
"filter": "primary_routine_code:[R03,R04]"
},
{
"id": 1237862,
"title": "Daha canlı ve sağlıklı bir görünüm kazanmak",
"filter": "primary_routine_code:[R03,R06]"
},
{
"id": 1237863,
"title": "Yaşıma uygun temel bir bakım rutini oluşturmak"
},
{
"id": 1237864,
"title": "Çok fazla ürün kullanmadan pratik bir başlangıç yapmak",
"filter": "primary_routine_code: R10"
}
]
},
{
"id": 261393,
"title": "Cilt bakım rutinini belirlemek için yaş aralığını paylaşır mısın?",
"if": [
1237863
],
"answers": [
{
"id": 1237865,
"title": "18-24",
"filter": "primary_routine_code:[R01,R03]"
},
{
"id": 1237866,
"title": "25-34",
"filter": "primary_routine_code:[R06,R03]"
},
{
"id": 1237867,
"title": "35-44",
"filter": "primary_routine_code:[R05,R06,R07]"
},
{
"id": 1237868,
"title": "45+",
"filter": "primary_routine_code:[R08,R09]"
},
{
"id": 1237869,
"title": "Belirtmek istemiyorum"
}
]
},
{
"id": 261395,
"title": "Cilt bakım rutinini belirlemek için yaş aralığını paylaşır mısın?",
"if": [
1237863
],
"not": true,
"answers": [
{
"id": 1237870,
"title": "18-24"
},
{
"id": 1237871,
"title": "25-34"
},
{
"id": 1237872,
"title": "35-44"
},
{
"id": 1237873,
"title": "45+"
},
{
"id": 1237874,
"title": "Belirtmek istemiyorum"
}
]
},
{
"id": 261397,
"title": "Cilt bakım rutinini ne zaman uygulamayı tercih edersin?",
"if": [],
"answers": [
{
"id": 1237882,
"title": "Sabah",
"filter": "kullanimi:[SPF,Sabah]"
},
{
"id": 1237883,
"title": "Akşam",
"filter": "kullanimi:[Akşam,temizleme,serum,`gece kremi`,maske]"
},
{
"id": 1237884,
"title": "Sabah ve akşam",
"filter": "recommended_timing: Sabah-Akşam"
},
{
"id": 1237885,
"title": "Emin değilim, bana uygun rutini önerin",
"filter": "kullanimi:[`Sabah ve/veya akşam`,set,setler]"
}
]
},
{
"id": 261398,
"title": "Sana nasıl bir rutin önerelim?",
"if": [
1237885
],
"answers": [
{
"id": 1237886,
"title": "Kısa ve pratik bir rutin istiyorum",
"filter": "recommended_timing:[Sabah,Sabah-Akşam]"
},
{
"id": 1237887,
"title": "Günlük tam bakım rutini istiyorum"
},
{
"id": 1237888,
"title": "Günlük bakıma ek haftalık bakım da isterim"
}
]
}
]
},
{
"id": "c46cfcd4-f09d-42bb-beaf-a606345940c4",
"title": "Yılbaşı",
"questions": [
{
"id": 270658,
"title": "Öncelikle kim için hediye arıyorsun?",
"if": [],
"answers": [
{
"id": 1284420,
"title": "Kadın"
},
{
"id": 1284421,
"title": "Erkek"
}
]
},
{
"id": 270659,
"title": "Hediye almak istediğin özel bir kategori var mı?",
"if": [
1284420
],
"answers": [
{
"id": 1284422,
"title": "Karar veremiyorum, fikir alabilirim"
},
{
"id": 1284423,
"title": "Parfüm",
"filter": "custom_label_1:[`Kadın Parfüm`,Unisex,`PARFÜM SERİSİNE GÖRE`,`Pleines Nature`,`KOKU AİLESİNE GÖRE`]"
},
{
"id": 1284424,
"title": "Makyaj",
"filter": "custom_label_0: MAKYAJ"
},
{
"id": 1284425,
"title": "Kişisel bakım",
"filter": "custom_label_0:[`CİLT BAKIMI`,`VÜCUT & BANYO`]"
},
{
"id": 1284426,
"title": "Saç bakımı",
"filter": "custom_label_0: SAÇ"
}
]
},
{
"id": 270660,
"title": "Hediye almak istediğin özel bir kategori var mı?",
"if": [
1284421
],
"answers": [
{
"id": 1284427,
"title": "Karar veremiyorum, fikir alabilirim",
"filter": "yilbasi_erkek: TRUE"
},
{
"id": 1284428,
"title": "Parfüm",
"filter": "custom_label_1:[`ERKEK PARFÜM`,Unisex]"
},
{
"id": 1284429,
"title": "Kişisel bakım",
"filter": "custom_label_0:[`CİLT BAKIMI`,`VÜCUT & BANYO`]"
},
{
"id": 1284430,
"title": "Saç bakımı",
"filter": "custom_label_0: SAÇ"
}
]
},
{
"id": 270661,
"title": "Nasıl bir hediye vermek istiyorsun?",
"if": [
1284422
],
"answers": [
{
"id": 1284431,
"title": "Özel ve unutulmaz bir hediye",
"filter": "custom_label_1:[`Kadın Parfüm`,`Parfüm Setleri`,pleines]"
},
{
"id": 1284432,
"title": "Yılbaşı ruhunu yansıtan bir hediye",
"filter": "yilbasi_2026: TRUE"
},
{
"id": 1284511,
"title": "Ona özel bir hediye seti",
"query": "set"
}
]
},
{
"id": 270812,
"title": "Nasıl bir hediye tercih edersin?",
"if": [
1284432
],
"answers": [
{
"id": 1285167,
"title": "Günlük bakım rutinine eşlik edecek",
"filter": "name:[`duş jeli`,balsamı,`el kremi`,`vücut losyonu`,`yılbaşı 3'lü set`,losyon,advent]"
},
{
"id": 1285168,
"title": "Hoş kokusuyla mutlu edecek",
"filter": "name:[`saç ve vücut`,sprey]"
},
{
"id": 1285169,
"title": "Evine sıcaklık katacak ürünler",
"filter": "name:[`oda kokusu`,mum,`sıvı sabun`]"
},
{
"id": 1285170,
"title": "Tüm seçenekleri görmek istiyorum"
}
]
},
{
"id": 270663,
"title": "Genelde hangi kokular ilgisini çeker?",
"if": [
1284421,
1284424,
1284425,
1284426,
1284432,
1284511
],
"not": true,
"answers": [
{
"id": 1284435,
"title": "Çiçeksi",
"filter": "ana_nota: çiçeksi"
},
{
"id": 1284436,
"title": "Oryantal",
"filter": "ana_nota: oryantal"
},
{
"id": 1284437,
"title": "Odunsu",
"filter": "ana_nota: odunsu"
},
{
"id": 1284438,
"title": "Ferah",
"filter": "ana_nota: ferah"
}
]
},
{
"id": 270664,
"title": "Parfümü ona nasıl hissettirmeli?",
"if": [
1284421,
1284422,
1284424,
1284425,
1284426,
1284432
],
"not": true,
"answers": [
{
"id": 1284439,
"title": "Doğal, taze",
"filter": "feeling: ferah"
},
{
"id": 1284440,
"title": "Enerjik, özgür ruhlu",
"filter": "feeling: enerjik"
},
{
"id": 1284441,
"title": "Bahar gibi ışıl ışıl",
"filter": "feeling: ferah"
},
{
"id": 1284442,
"title": "Güçlü, kendinden emin",
"filter": "feeling: sıcak"
},
{
"id": 1284443,
"title": "Tutkulu, sıcak",
"filter": "feeling: ferah"
}
]
},
{
"id": 270718,
"title": "Hangi kokular ilgisini çeker?",
"if": [
1284432
],
"answers": [
{
"id": 1284664,
"title": "Meyvemsi",
"filter": "fragrance: meyvemsi"
},
{
"id": 1284665,
"title": "Tatlı",
"filter": "fragrance: tatlı"
},
{
"id": 1284666,
"title": "Odunsu",
"filter": "fragrance: odunsu"
}
]
},
{
"id": 270719,
"title": "En çok hangi ürünleri kullanmayı sever?",
"if": [
1284511
],
"answers": [
{
"id": 1284669,
"title": "Parfüm ve güzel kokular",
"filter": "set_detay: parfüm"
},
{
"id": 1284670,
"title": "Vücut ve kişisel bakım ürünleri",
"filter": "set_detay:[vücut,banyo]"
},
{
"id": 1284671,
"title": "Makyaj ürünleri",
"filter": "name:[makyaj,güzellik]"
},
{
"id": 1284672,
"title": "Yüz bakım ürünleri",
"filter": "set_detay: `cilt bakım`",
"query": "bakım seti"
},
{
"id": 1284673,
"title": "Ev kokuları",
"filter": "name:[`oda kokusu`,mum]"
}
]
},
{
"id": 270740,
"title": "Cilt bakımına yönelik endişesi?",
"if": [
1284672
],
"answers": [
{
"id": 1284895,
"title": "Yaşlanma belirtileri",
"filter": "set_detay2: yaşlanma"
},
{
"id": 1284897,
"title": "Kuruluk, nemsizlik",
"filter": "set_detay2: normal"
},
{
"id": 1284898,
"title": "Akne, sivilce",
"filter": "set_detay2: akne/sivilce"
},
{
"id": 1284899,
"title": "Cilt parlaması, yağlanma",
"filter": "set_detay2: yağlı"
},
{
"id": 1284900,
"title": "Leke görünümü",
"filter": "set_detay2: leke"
},
{
"id": 1284901,
"title": "Yorgun cilt görünümü",
"filter": "set_detay2: `canlı cilt`"
},
{
"id": 1284902,
"title": "Emin değilim"
}
]
},
{
"id": 270665,
"title": "Bu hediye ona nasıl hissettirmeli?",
"if": [
1284420,
1284429,
1284430
],
"not": true,
"answers": [
{
"id": 1284444,
"title": "Doğal, enerjik",
"filter": "feeling: ferah"
},
{
"id": 1284445,
"title": "Güçlü, kendinden emin",
"filter": "feeling:[maskülen,güçlü]"
},
{
"id": 1284446,
"title": "Tutkulu, gizemli",
"filter": "feeling: sıcak"
}
]
},
{
"id": 270666,
"title": "Makyajda özellikle öne çıkarmayı sevdiği yer?",
"if": [
1284424
],
"answers": [
{
"id": 1284447,
"title": "Göz",
"filter": "custom_label_1: `GÖZ MAKYAJI`"
},
{
"id": 1284448,
"title": "Dudak",
"filter": "custom_label_1: `DUDAK MAKYAJI`"
},
{
"id": 1284449,
"title": "Tırnak",
"filter": "custom_label_1: `TIRNAK MAKYAJI`"
},
{
"id": 1284450,
"title": "Ten",
"filter": "custom_label_1:[`Ten makyajı`,`ürün tipine göre`]"
}
]
},
{
"id": 270667,
"title": "Önceliğin hangisi?",
"if": [
1284450
],
"answers": [
{
"id": 1284451,
"title": "Fondöten",
"filter": "name:[`Kusursuz Ten Fondöten-E Vitamini- Vegan`,`Teint Radiance Işıltı Veren Serum Fondöten`]"
},
{
"id": 1284452,
"title": "Kapatıcı",
"filter": "name: `likit kapatıcı`"
},
{
"id": 1284453,
"title": "BB Krem",
"filter": "name: `BB Krem`"
},
{
"id": 1284454,
"title": "Allık",
"filter": "name:[Allık-E,`Krem Allık`]"
},
{
"id": 1284455,
"title": "Ten makyaj aksesuarları",
"filter": "name:[fırçası,süngeri]"
}
]
},
{
"id": 270668,
"title": "Önceliğin hangisi?",
"if": [
1284447
],
"answers": [
{
"id": 1284456,
"title": "Hacimli ve uzun kirpikler",
"filter": "name: maskara"
},
{
"id": 1284457,
"title": "Bakışlara renk katan göz farları",
"filter": "name: `krem dokulu far`"
}
]
},
{
"id": 270669,
"title": "Dudak makyajında önceliğin hangisi?",
"if": [
1284448
],
"answers": [
{
"id": 1284458,
"title": "Mat ve kalıcılık",
"filter": "name: mat"
},
{
"id": 1284459,
"title": "Parlak ve ışıltılı seçenekler",
"filter": "name: `glow ruj`"
},
{
"id": 1284460,
"title": "Yoğun nemlendiren doğal renkler",
"filter": "name:[`dudak balsamı`,`kalem ruj`]"
}
]
},
{
"id": 270670,
"title": "Önceliğin hangisi?",
"if": [
1284449
],
"answers": [
{
"id": 1284461,
"title": "Renkli ojeler",
"filter": "name: `Laque Botanique Ultra Parlak Renkli Oje`"
},
{
"id": 1284462,
"title": "Bakım yapan ürünler",
"filter": "name:[`güçlendirici oje`,`tırnak bakım yağı`]"
}
]
},
{
"id": 270671,
"title": "Kişisel bakımda tercih ettiği kategori hangisi?",
"if": [
1284421,
1284422,
1284423,
1284424,
1284426
],
"not": true,
"answers": [
{
"id": 1284463,
"title": "Cilt bakımı"
},
{
"id": 1284464,
"title": "Vücut bakımı / Hijyen"
}
]
},
{
"id": 270672,
"title": "Kişisel bakımda tercih ettiği kategori hangisi?",
"if": [
1284429
],
"answers": [
{
"id": 1284465,
"title": "Cilt bakımı"
},
{
"id": 1284466,
"title": "Vücut bakımı / Hijyen"
}
]
},
{
"id": 270673,
"title": "Cilt bakım rutini var mı?",
"if": [
1284463
],
"answers": [
{
"id": 1284467,
"title": "Evet, düzenli yapar"
},
{
"id": 1284468,
"title": "Bazen yapar ama düzenli değil"
},
{
"id": 1284469,
"title": "Hayır, pek ilgilenmez"
}
]
},
{
"id": 270674,
"title": "Cilt bakım rutini var mı?",
"if": [
1284465
],
"answers": [
{
"id": 1284470,
"title": "Evet, düzenli yapar"
},
{
"id": 1284471,
"title": "Bazen yapar ama düzenli değil"
},
{
"id": 1284472,
"title": "Hayır, pek ilgilenmez"
}
]
},
{
"id": 270675,
"title": "Cilt bakımına yönelik endişesi?",
"if": [
1284467,
1284468
],
"answers": [
{
"id": 1284473,
"title": "Akne, sivilce",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1284474,
"title": "Cilt parlaması, yağlanma",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1284475,
"title": "Kuruluk, nemsizlik",
"filter": "brand:[`hydra water`,`pure algue`] && name: != `makyaj temizleme micellar sütü`"
},
{
"id": 1284476,
"title": "Kızarıklık, hassasiyet",
"filter": "brand:[`Pure / Sensitive Camomille`,`Pure Camomille`,`Pure Camomille`,`Sensitive Camomille`,`Pure Algue Sensitive`,`Glow Energie`,`hydra water`]"
},
{
"id": 1284477,
"title": "Yaşlanma belirtileri",
"filter": "brand:[`Anti-Age Global`,`Riche Creme`,`Riche Creme`]"
},
{
"id": 1284478,
"title": "Güneş hassasiyeti",
"filter": "name:[Solaire,`Orta Açık - Kaolin (Beyaz Kil`,`Güneş korumalı`,`Güneş koruyucu`]",
"query": "Güneş Kremi"
},
{
"id": 1284479,
"title": "Yorgun cilt görünümü",
"filter": "brand: `Glow energie`"
}
]
},
{
"id": 270676,
"title": "Cilt bakımına yönelik endişesi?",
"if": [
1284470,
1284471
],
"answers": [
{
"id": 1284480,
"title": "Akne, sivilce",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1284481,
"title": "Cilt parlaması, yağlanma",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1284482,
"title": "Kuruluk, nemsizlik",
"filter": "brand:[hydra] && name:!:[`Ton Eşitleyici`]"
},
{
"id": 1284483,
"title": "Kızarıklık, hassasiyet",
"filter": "brand:[water] && name:!:[`Ton eşitleyici`]"
},
{
"id": 1284484,
"title": "Yaşlanma belirtileri",
"filter": "brand:[`Anti-Age Global`,`Riche Creme`,`Riche Creme`,`Lift Pro Collagene`]"
},
{
"id": 1284485,
"title": "Güneş hassasiyeti",
"filter": "title:[Solaire,`Güneş koruyucu`,`Güneş koruma`]"
},
{
"id": 1284486,
"title": "Yorgun cilt görünümü",
"filter": "brand: `Glow energie`"
}
]
},
{
"id": 270677,
"title": "Hangi koku tipini sever?",
"if": [
1284464
],
"answers": [
{
"id": 1284487,
"title": "Tropik",
"filter": "main_fragrance:[Tropik,Egzotik]"
},
{
"id": 1284488,
"title": "Fresh",
"filter": "main_fragrance:[Fresh,Ferah]"
},
{
"id": 1284489,
"title": "Çiçeksi",
"filter": "main_fragrance: Çiçeksi"
},
{
"id": 1284490,
"title": "Kokusuz",
"filter": "main_fragrance: Kokusuz"
},
{
"id": 1284674,
"title": "Meyvemsi",
"filter": "main_fragrance: meyvemsi"
}
]
},
{
"id": 270678,
"title": "Hangi koku tipini sever?",
"if": [
1284466
],
"answers": [
{
"id": 1284491,
"title": "Tropik",
"filter": "main_fragrance:[Tropik,Egzotik]"
},
{
"id": 1284492,
"title": "Fresh",
"filter": "main_fragrance: Fresh"
},
{
"id": 1284493,
"title": "Çiçeksi",
"filter": "main_fragrance: Çiçeksi"
},
{
"id": 1284676,
"title": "Meyvemsi",
"filter": "main_fragrance: meyvemsi"
},
{
"id": 1284494,
"title": "Kokusuz",
"filter": "main_fragrance: Kokusuz"
}
]
},
{
"id": 270679,
"title": "Saçıyla ilgili beklentileri?",
"if": [
1284426
],
"answers": [
{
"id": 1284495,
"title": "Daha parlak görünüm",
"filter": "label3_product_target: Parlaklık"
},
{
"id": 1284496,
"title": "Daha hacimli saçlar",
"filter": "label3_product_target: Hacim"
},
{
"id": 1284497,
"title": "Kolay tarama ve ipeksi saçlar",
"filter": "label3_product_target:[`Kolay tarama`,Bakım]"
},
{
"id": 1284498,
"title": "Belirgin bukleler",
"filter": "label3_product_target: `Bukle belirginleştirici`"
},
{
"id": 1284499,
"title": "Kepeksiz, sağlıklı saçlar",
"filter": "label3_product_target:[`Kepek önleyici`,Arındırma]"
},
{
"id": 1284500,
"title": "Saç köklerini güçlendirme",
"filter": "label3_product_target: `Dökülme karşıtı`"
}
]
},
{
"id": 270680,
"title": "Saçıyla ilgili beklentileri?",
"if": [
1284430
],
"answers": [
{
"id": 1284501,
"title": "Daha parlak görünüm",
"filter": "label3_product_target: Parlaklık"
},
{
"id": 1284502,
"title": "Kepeksiz, sağlıklı saçlar",
"filter": "label3_product_target:[`Kepek önleyici`,Arındırma]"
},
{
"id": 1284503,
"title": "Saç köklerini güçlendirme",
"filter": "label3_product_target: `Dökülme karşıtı`"
}
]
},
{
"id": 270681,
"title": "Saç bakımına ne kadar vakit ayırabilir?",
"if": [
1284426
],
"answers": [
{
"id": 1284504,
"title": "Düzenli bakım yapmaya vakit ayırabilir",
"filter": "label4_product_step:[Advanced,Medium,Basic]"
},
{
"id": 1284505,
"title": "Her gün değil ama arada sırada yapabilir",
"filter": "label4_product_step:[Medium,Basic]"
},
{
"id": 1284506,
"title": "Çok vakti yok, sadece duştayken",
"filter": "label4_product_step:[Medium,Basic]"
}
]
},
{
"id": 270682,
"title": "Saç bakımına ne kadar vakit ayırabilir?",
"if": [
1284430
],
"answers": [
{
"id": 1284507,
"title": "Düzenli bakım yapmaya vakit ayırabilir",
"filter": "label4_product_step:[Advanced,Medium,Basic]"
},
{
"id": 1284508,
"title": "Her gün değil ama arada sırada yapabilir",
"filter": "label4_product_step:[Medium,Basic]"
},
{
"id": 1284509,
"title": "Çok vakti yok, sadece duştayken",
"filter": "label4_product_step:[Medium,Basic]"
}
]
}
]
},
{
"id": "f6d78d93-880b-4a88-bd3c-cbd1dcc2b070",
"title": "anti_age",
"questions": [
{
"id": 258673,
"title": "Cildinizi en iyi nasıl tanımlarsınız?",
"if": [],
"answers": [
{
"id": 1224587,
"title": "Karma / Yağlı"
},
{
"id": 1224588,
"title": "Kuru"
},
{
"id": 1224589,
"title": "Normal"
},
{
"id": 1224590,
"title": "Hassas"
},
{
"id": 1224591,
"title": "Emin Değilim"
}
]
},
{
"id": 258674,
"title": "Cildinizde yaşlanma belirtileri (ince çizgiler, kırışıklık vb.) var mı?",
"if": [],
"answers": [
{
"id": 1224592,
"title": "Henüz değil ve yaşlanma belirtilerini geciktirmek istiyorum"
},
{
"id": 1224593,
"title": "Evet ve doğru bakımı uygulamak istiyorum"
}
]
},
{
"id": 258675,
"title": "Cilt tonunuz düzensiz görünüyor mu veya izleriniz var mı?",
"if": [
1224592
],
"answers": [
{
"id": 1224594,
"title": "Evet",
"filter": "brand: `Bright Botanical`"
},
{
"id": 1224595,
"title": "Hayır",
"filter": "brand:[`Anti-Age Global`,`Riche Creme`,`Pure / Sensitive Camomille`,`Lift Pro Collagene`,`Glow Energie`]"
}
]
},
{
"id": 258676,
"title": "Cilt bakımınız için hangi ürünleri kullanıyorsunuz / tercih edersiniz?",
"if": [
1224592,
1224594
],
"answers": [
{
"id": 1224596,
"title": "Gündüz / Gece Kremi",
"filter": "custom_label_2:[`Gece Kremi`,`Gündüz Kremi`]"
},
{
"id": 1224597,
"title": "Serum uzman bakımlar",
"filter": "custom_label_2: Serumu"
},
{
"id": 1224598,
"title": "Göz kremi",
"filter": "custom_label_2: `Göz Kremi`"
},
{
"id": 1224599,
"title": "Temizleyici",
"filter": "custom_label_2:[`Makyaj Temizleyiciler`,`Temizleme Jeli / Yağı`,`Göz Makyaj Temizleyiciler`]"
},
{
"id": 1224600,
"title": "Hiçbiri"
}
]
},
{
"id": 258677,
"title": "Cilt bakımınız için hangi ürünleri kullanıyorsunuz / tercih edersiniz?",
"if": [
1224592,
1224595
],
"answers": [
{
"id": 1224601,
"title": "Gündüz / Gece Kremi",
"filter": "custom_label_2:[`Gündüz Kremi`,`Gece Kremi`]"
},
{
"id": 1224602,
"title": "Serum uzman bakımlar",
"filter": "custom_label_2: Serumu"
},
{
"id": 1224603,
"title": "Göz kremi",
"filter": "custom_label_2: `Göz Kremi`"
},
{
"id": 1224604,
"title": "Hiçbiri"
}
]
},
{
"id": 258678,
"title": "Cilt yaşlanmasıyla ilgili ana şikayetiniz hangisi?",
"if": [
1224593
],
"answers": [
{
"id": 1224605,
"title": "İnce çizgiler",
"filter": "brand:[`Anti-Age Global`,`Pure / Sensitive Camomille`,`Lift Pro Collagene`,`Lift Pro Collagene`]"
},
{
"id": 1224606,
"title": "Sarkma ve sıkılık kaybı",
"filter": "brand:[`Pure / Sensitive Camomille`,`Lift Pro Collagene`]"
},
{
"id": 1224607,
"title": "Dolgunluk kaybı ve kırışıklıklar",
"filter": "brand:[`Pure / Sensitive Camomille`,`Lift Pro Collagene`]"
},
{
"id": 1224608,
"title": "Oturmuş derin kırışıklıklar",
"filter": "brand:[`Riche Creme`,`Pure / Sensitive Camomille`]"
},
{
"id": 1224609,
"title": "Cilt lekeleri",
"filter": "brand:[`Bright Botanical`,`Pure / Sensitive Camomille`]"
}
]
},
{
"id": 258679,
"title": "Cilt bakımınız için hangi ürünleri kullanıyorsunuz / tercih edersiniz?",
"if": [
1224593
],
"answers": [
{
"id": 1224610,
"title": "Gündüz / Gece Kremi",
"filter": "custom_label_2:[`Gece Kremi`,`Gündüz Kremi`]"
},
{
"id": 1224611,
"title": "Serum uzman bakımlar",
"filter": "custom_label_2: Serumu"
},
{
"id": 1224612,
"title": "Göz kremi",
"filter": "custom_label_2: `Göz Kremi`"
},
{
"id": 1224613,
"title": "Temizleyici",
"filter": "custom_label_2:[Makyaj,`Temizleme Jeli / Yağı`,`Göz Makyaj Temizleyiciler`]"
},
{
"id": 1224614,
"title": "Hiçbiri"
}
]
},
{
"id": 258680,
"title": "Dışarı çıkarken düzenli olarak güneş kremi sürüyor musunuz?",
"if": [],
"answers": [
{
"id": 1224615,
"title": "Evet, mutlaka"
},
{
"id": 1224616,
"title": "Sadece güneşli havalarda"
},
{
"id": 1224617,
"title": "Ancak havuza ya da plaja gidiyorsam"
},
{
"id": 1224618,
"title": "Hayır, hiç kullanmıyorum"
}
]
},
{
"id": 258681,
"title": "Cinsiyetinizi öğrenebilir miyiz?",
"if": [],
"answers": [
{
"id": 1224619,
"title": "Kadın"
},
{
"id": 1224620,
"title": "Erkek"
},
{
"id": 1224621,
"title": "Belirtmek istemiyorum"
}
]
},
{
"id": 258682,
"title": "Son olarak, yaş aralığınızı bizimle paylaşır mısınız?",
"if": [],
"answers": [
{
"id": 1224622,
"title": "18 - 24"
},
{
"id": 1224623,
"title": "25 - 34"
},
{
"id": 1224624,
"title": "35 - 44"
},
{
"id": 1224625,
"title": "45 - 55"
},
{
"id": 1224626,
"title": "55+"
},
{
"id": 1224627,
"title": "Belirtmek istemiyorum"
}
]
}
]
},
{
"id": "976f689b-df46-4bcd-9f55-5201c6937673",
"title": "sac_bakim",
"questions": [
{
"id": 264960,
"title": "Saçlarınızı nasıl tanımlarsınız?",
"if": [],
"not": true,
"answers": [
{
"id": 1254967,
"title": "Yağlı"
},
{
"id": 1254968,
"title": "Kuru"
},
{
"id": 1254969,
"title": "Boyalı / işlem görmüş"
},
{
"id": 1254970,
"title": "İnce telli"
},
{
"id": 1254971,
"title": "Kalın telli"
},
{
"id": 1254972,
"title": "Kıvırcık / dalgalı"
},
{
"id": 1254973,
"title": "Normal"
}
]
},
{
"id": 264961,
"title": "Saçınızla ilgili ana kaygınızı paylaşır mısınız?",
"if": [],
"answers": [
{
"id": 1254951,
"title": "Dökülme, saç kaybı"
},
{
"id": 1254952,
"title": "Kırıklar, yıpranma ve elektriklenme"
},
{
"id": 1254953,
"title": "Kepek, kaşıntı",
"filter": "label3_product_target:[`Kepek önleyici`]"
},
{
"id": 1254954,
"title": "Yağlanma"
},
{
"id": 1254955,
"title": "Zayıf, cansız saç"
},
{
"id": 1254974,
"title": "Kuruluk"
}
]
},
{
"id": 264968,
"title": "Ana kaygınız özelinde en çok hangisine ihtiyacınız var?",
"if": [
1254951
],
"answers": [
{
"id": 1254975,
"title": "Saç dökülmesini azaltmak",
"filter": "label3_product_target:[`Dökülme karşıtı`]"
},
{
"id": 1254976,
"title": "Saç köklerini güçlendirmek",
"filter": "name:[Güçlendirici,Güçlendirme]"
},
{
"id": 1254977,
"title": "Daha dolgun ve hacimli saçlar",
"filter": "label3_product_target:[Hacim,`Dökülme karşıtı`]"
}
]
},
{
"id": 264976,
"title": "Ana kaygınız özelinde en çok hangisine ihtiyacınız var?",
"if": [
1254952
],
"answers": [
{
"id": 1254984,
"title": "Saçlarımı onarmak ve güçlendirmek",
"filter": "label3_product_target:[Onarım,Onarım,Bakım]"
},
{
"id": 1254985,
"title": "Daha canlı ve parlak saçlar",
"filter": "label3_product_target:[Onarım,Parlaklık,Onarım,Bakım]"
},
{
"id": 1254986,
"title": "Elektriklenme ve kabarmayı azaltmak",
"query": "elektriklenme"
}
]
},
{
"id": 264977,
"title": "Ana kaygınız özelinde en çok hangisine ihtiyacınız var?",
"if": [
1254954
],
"answers": [
{
"id": 1254990,
"title": "Yağlanmayı dengelemek ve geciktirmek",
"filter": "label3_product_target:[Arındırma]"
},
{
"id": 1254991,
"title": "Saç derisini arındırmak",
"filter": "label3_product_target:[Arındırma]",
"query": "set"
}
]
},
{
"id": 264978,
"title": "Ana kaygınız özelinde en çok hangisine ihtiyacınız var?",
"if": [
1254955
],
"answers": [
{
"id": 1254994,
"title": "Daha canlı ve parlak saçlar",
"filter": "label3_product_target:[Onarım,Parlaklık,Onarım,Bakım]"
},
{
"id": 1254995,
"title": "Saçlarımı güçlendirmek",
"filter": "label3_product_target:[`Dökülme karşıtı`]"
},
{
"id": 1254996,
"title": "Dolgun ve hacimli saçlar",
"filter": "label3_product_target:[Hacim]"
}
]
},
{
"id": 264979,
"title": "Ana kaygınız özelinde en çok hangisine ihtiyacınız var?",
"if": [
1254974
],
"answers": [
{
"id": 1255000,
"title": "Saçlarımdaki kuruluğu azaltmak",
"filter": "label3_product_target:[Onarım]"
},
{
"id": 1255001,
"title": "Saçlarımın daha parlak görünmesini sağlamak",
"filter": "label3_product_target:[parlaklık]"
},
{
"id": 1255002,
"title": "Saç derimi rahatlatmak ve beslemek",
"filter": "label3_product_target:[Onarım]"
}
]
},
{
"id": 264980,
"title": "Saçlarınıza düzenli uyguladığınız bir işlem var mı?",
"if": [
1254969
],
"not": true,
"answers": [
{
"id": 1255003,
"title": "Evet",
"filter": "label3_product_target:[Onarım,Bakım]"
},
{
"id": 1255004,
"title": "Hayır"
}
]
},
{
"id": 264971,
"title": "Saç bakımınıza ne kadar vakit ayırabilirsiniz?",
"if": [],
"answers": [
{
"id": 1254936,
"title": "Düzenli bakım yapmaya vakit ayırabilirim",
"filter": "label4_product_step:[Advanced,Medium,Basic]"
},
{
"id": 1254937,
"title": "Her gün değil ama arada sırada yapabilirim",
"filter": "label4_product_step:[Medium,Basic]"
},
{
"id": 1254938,
"title": "Sadece duştayken, çok vaktim yok",
"filter": "label4_product_step: Basic"
}
]
},
{
"id": 264973,
"title": "Son olarak, cinsiyetinizi öğrenebilir miyiz?",
"if": [],
"answers": [
{
"id": 1254943,
"title": "Kadın"
},
{
"id": 1254944,
"title": "Erkek"
},
{
"id": 1254945,
"title": "Belirtmek istemiyorum"
}
]
}
]
},
{
"id": "7833451a-f0e3-4a6e-808b-6c472752f1c2",
"title": "cilt_bakim",
"questions": [
{
"id": 231925,
"title": "Cilt bakımı konusunda nasılsın?",
"if": [],
"answers": [
{
"id": 1095843,
"title": "Günlük bir rutinim var"
},
{
"id": 1095844,
"title": "Bazı ürünler kullanıyorum ama çok emin değilim"
},
{
"id": 1095845,
"title": "Hiç bilmiyorum, sıfırdan başlayacağım"
}
]
},
{
"id": 231926,
"title": "Peki hangi tavsiyeye ihtiyacın var?",
"if": [],
"answers": [
{
"id": 1095846,
"title": "Ürün önerisi"
},
{
"id": 1095847,
"title": "Birkaç adımlı rutin önerisi",
"filter": "google_product_category: SETLER"
}
]
},
{
"id": 231927,
"title": "Cildinle ilgili ana kaygın hangisi?",
"if": [
1095846
],
"answers": [
{
"id": 1095848,
"title": "Akne, sivilce",
"filter": "brand:[`Pure Menthe`,`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Pur Bleuet`,`Sebo Active Clear / Pure Menthe`,`Glow Energie`]"
},
{
"id": 1095849,
"title": "Cilt parlaması, yağlanma",
"filter": "brand:[`Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Sebo Vegetal / Pure Menthe`,`Pure Menthe`,`Pur Bleuet`,`Sebo Active Clear / Pure Menthe`,`Glow Energie`]"
},
{
"id": 1095850,
"title": "Kuruluk, nemsizlik",
"filter": "brand:[`Hydra Vegetal / Pure Algue`,`Pur Bleuet`,`Pure Algue`,`Glow Energie`]"
},
{
"id": 1095851,
"title": "Kızarıklık, hassasiyet",
"filter": "brand:[`Pure / Sensitive Camomille`,`Pure Camomille`,`Pure Camomille`,`Pure / Sensitive Camomille`,`Sensitive Camomille`,`Pure / Sensitive Camomille`,`Pur Bleuet`,`Pure Algue Sensitive`,`Glow Energie`]"
},
{
"id": 1198269,
"title": "Yorgun cilt görünümü",
"filter": "brand: `Glow Energie`"
},
{
"id": 1198412,
"title": "Yaşlanma belirtileri",
"filter": "brand: `Anti-Age Global`"
}
]
},
{
"id": 232299,
"title": "Cildinle ilgili ana kaygın hangisi?",
"if": [
1095847
],
"answers": [
{
"id": 1097327,
"title": "Akne, sivilce",
"filter": "brand:     [`Pure Menthe`, `Pure Menthe,Sebo Vegetal / Pure Menthe`, `Sebo Vegetal / Pure Menthe`, `Pur Bleuet`, `Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1097328,
"title": "Cilt parlaması, yağlanma",
"filter": "brand:   [`Pure Menthe,Sebo Vegetal / Pure Menthe`, `Sebo Vegetal / Pure Menthe`, `Sebo Vegetal / Pure Menthe,Sebo Vegetal / Pure Menthe`, `Pur Bleuet`, `Sebo Active Clear / Pure Menthe`]"
},
{
"id": 1097329,
"title": "Kuruluk, nemsizlik",
"filter": "brand:    [`Pure Algue`, `Pur Bleuet`, `Hydra Vegetal / Pure Algue`]"
},
{
"id": 1097330,
"title": "Kızarıklık, hassasiyet",
"filter": "brand:    [`Pur Bleuet`, `Pure / Sensitive Camomille`, `Pure Algue Sensitive`]"
},
{
"id": 1198270,
"title": "Yorgun cilt görünümü",
"filter": "brand:    `Glow Energie`"
},
{
"id": 1198411,
"title": "Yaşlanma belirtileri",
"filter": "brand:   Anti-Age Global"
}
]
},
{
"id": 231928,
"title": "Nasıl bir ürün önerisine ihtiyacın var?",
"if": [
1095848
],
"answers": [
{
"id": 1095852,
"title": "Cildimi günlük temizleyebileceğim",
"filter": "google_product_category:       `Temizleme Jeli / Yağı`"
},
{
"id": 1095853,
"title": "Cildimi derinlemesine arındıracak",
"filter": "google_product_category:            `Yüz Maskesi ve Peeling`"
},
{
"id": 1095854,
"title": "Yağlı görünümü alacak",
"filter": "google_product_category:       [`Tonik`, `Serum`, `Serumu`]"
}
]
},
{
"id": 231929,
"title": "Nasıl bir ürün önerisine ihtiyacın var?",
"if": [
1095849
],
"answers": [
{
"id": 1095855,
"title": "Cildimi çok kurutmadan temizleyecek",
"filter": "google_product_category:        `Temizleme Jeli / Yağı`"
},
{
"id": 1095856,
"title": "Cildimi derinlemesine arındıracak",
"filter": "google_product_category:            `Yüz Maskesi ve Peeling`"
},
{
"id": 1095857,
"title": "Yağlı görünümü alacak",
"filter": "google_product_category:       `Tonik`"
}
]
},
{
"id": 231930,
"title": "Nasıl bir ürün önerisine ihtiyacın var?",
"if": [
1095850
],
"answers": [
{
"id": 1095858,
"title": "Cildimi kurutmadan temizleyecek",
"filter": "google_product_category:   `Temizleme Jeli / Yağı`"
},
{
"id": 1095859,
"title": "Derinlenmesine nemlendirecek",
"filter": "google_product_category:   `Gündüz Kremi`"
},
{
"id": 1095860,
"title": "Cildimi arındıracak ve canlandıracak",
"filter": "google_product_category:    [`Yüz Maskesi ve Peeling`, `Serum`, `Serumu`]"
}
]
},
{
"id": 231931,
"title": "Nasıl bir ürün önerisine ihtiyacın var?",
"if": [
1095851
],
"answers": [
{
"id": 1095861,
"title": "Cildimi çok kurutmadan temizleyecek",
"filter": "google_product_category:    `Temizleme Jeli / Yağı`"
},
{
"id": 1095862,
"title": "Cildimde ağırlık yapmadan nemlendirecek",
"filter": "google_product_category:   `Gündüz Kremi`"
},
{
"id": 1095863,
"title": "Cildimi neme doyuracak",
"filter": "google_product_category:    `Gündüz Kremi`"
},
{
"id": 1095864,
"title": "Renk tonumu eşitleyecek",
"filter": "google_product_category:  `Gündüz Kremi`"
},
{
"id": 1194491,
"title": "Cildime ışıltı ve canlılık verecek",
"filter": "google_product_category: serum"
}
]
},
{
"id": 253910,
"title": "Nasıl bir ürün önerisine ihtiyacın var?",
"if": [
1198269
],
"answers": [
{
"id": 1198418,
"title": "Cildimi güneşten koruyacak",
"filter": "google_product_category: Güneş Koruyucu"
},
{
"id": 1198419,
"title": "Cildimi canlandıracak",
"filter": "google_product_category: Serum"
},
{
"id": 1198420,
"title": "Göz altımı aydınlatacak",
"filter": "google_product_category: Göz Kremi"
},
{
"id": 1198421,
"title": "Cildimi arındıracak",
"filter": "google_product_category: Maske / Peeling"
}
]
},
{
"id": 253909,
"title": "Cilt bakımın için hangi ürünleri tercih edersin?",
"if": [
1198412
],
"answers": [
{
"id": 1198413,
"title": "Gündüz / Gece Kremi",
"filter": "google_product_category:   [`Gece Kremi`, `Gündüz Kremi`]"
},
{
"id": 1198414,
"title": "Serum uzman bakımlar",
"filter": "google_product_category: Serum"
},
{
"id": 1198415,
"title": "Göz kremi",
"filter": "google_product_category:  Göz Kremi"
},
{
"id": 1198416,
"title": "Temizleyici",
"filter": "google_product_category:   [` Makyaj Temizleyiciler`, `Temizleme Jeli / Yağı`, `Göz Makyaj Temizleyiciler`]"
},
{
"id": 1198417,
"title": "Hiçbiri"
}
]
},
{
"id": 242851,
"title": "Cinsiyetini öğrenebilir miyiz?",
"if": [],
"not": true,
"answers": [
{
"id": 1148249,
"title": "Kadın"
},
{
"id": 1148250,
"title": "Erkek"
},
{
"id": 1148251,
"title": "Belirtmek istemiyorum"
}
]
},
{
"id": 231932,
"title": "Makyaj yapıyor musun?",
"if": [
1095851,
1148250,
1148251
],
"not": true,
"answers": [
{
"id": 1095865,
"title": "Düzenli yapıyorum"
},
{
"id": 1095866,
"title": "Arada sırada yapıyorum"
},
{
"id": 1095867,
"title": "Hiç yapmıyorum"
}
]
},
{
"id": 232298,
"title": "Makyaj yapıyor musun?",
"if": [
1095848,
1095849,
1095850,
1148250,
1148251,
1095865,
1095866,
1095867
],
"not": true,
"answers": [
{
"id": 1097324,
"title": "Düzenli yapıyorum"
},
{
"id": 1097325,
"title": "Arada sırada yapıyorum"
},
{
"id": 1097326,
"title": "Hiç yapmıyorum"
}
]
},
{
"id": 232302,
"title": "Cilt bakım rutinine ne kadar vakit ayırabilirsin?",
"if": [
1095847
],
"answers": [
{
"id": 1097337,
"title": "Günlük vakit ayırabilirim ancak kısa olmalı",
"filter": "gunluk_rutin:   `TRUE`"
},
{
"id": 1097338,
"title": "Günlük bakımlara ek haftalık bakımlar da yapabilirim"
}
]
},
{
"id": 232300,
"title": "Makyaj yapıyor musun?",
"if": [
1097330,
1148250,
1148251,
1095865,
1095866,
1095867,
1097324,
1097325,
1097326
],
"not": true,
"answers": [
{
"id": 1097333,
"title": "Hiç yapmıyorum"
},
{
"id": 1097331,
"title": "Düzenli yapıyorum"
},
{
"id": 1097332,
"title": "Arada sırada yapıyorum"
}
]
},
{
"id": 232301,
"title": "Makyaj yapıyor musun?",
"if": [
1097327,
1097328,
1097329,
1148250,
1148251,
1095865,
1095866,
1095867,
1097324,
1097325,
1097326
],
"not": true,
"answers": [
{
"id": 1097336,
"title": "Hiç yapmıyorum"
},
{
"id": 1097335,
"title": "Arada sırada yapıyorum"
},
{
"id": 1097334,
"title": "Düzenli yapıyorum"
}
]
},
{
"id": 242852,
"title": "Son olarak, yaş aralığını bizimle paylaşır mısın?",
"if": [],
"answers": [
{
"id": 1148252,
"title": "18 - 24"
},
{
"id": 1148253,
"title": "25 - 34"
},
{
"id": 1148254,
"title": "35 - 44"
},
{
"id": 1148255,
"title": "45+"
},
{
"id": 1148256,
"title": "Belirtmek istemiyorum"
}
]
}
]
},
{
"id": "a5b425b5-464c-4dc1-839d-cc57101f6dcf",
"title": "yaz_bakim_rehberi",
"questions": [
{
"id": 260997,
"title": "Yaz bakımında neye öncelik veriyorsun?",
"if": [],
"answers": [
{
"id": 1236245,
"title": "Saçlarımı sağlıklı tutmak"
},
{
"id": 1236246,
"title": "Cildimi güneşten korumak"
},
{
"id": 1236247,
"title": "Gün boyu taze hissetmek"
}
]
},
{
"id": 260998,
"title": "Saçlarını nasıl tanımlarsın?",
"if": [
1236245
],
"answers": [
{
"id": 1236248,
"title": "Normal"
},
{
"id": 1236249,
"title": "Yağlı"
},
{
"id": 1236250,
"title": "Kuru"
},
{
"id": 1236251,
"title": "Boyalı"
}
]
},
{
"id": 260999,
"title": "Yaz rutininde saçların için önceliğin hangisi?",
"if": [
1236245
],
"answers": [
{
"id": 1236252,
"title": "Güneş ve deniz sonrası onarıcı bir dokunuş",
"filter": "name:[`Yatıştırıcı Prebiyotik Şampuan`,`Rahatlatıcı ve Besleyici Saç Bakım Seti`,`Çift Etkili Saç Serum Seti`,`Elektriklenme Karşıtı Orjinal Boy Saç Seti- Şampuan 300 ml & Isı Koruyucu Serum 100 ml`,`Katı Şampuan`]"
},
{
"id": 1236253,
"title": "Katı formda, doğa dostu pratik şampuanlar",
"filter": "name:[`Katı Şampuan`]"
},
{
"id": 1236254,
"title": "Neme doymuş, ışıldayan yumuşacık saçlar",
"filter": "name:[`Kuru ve Çok Kuru Saçlar İçin Besleyici Bakım Seti`,`Saç ve Vücut Şampuanı`,`Yumuşatıcı Katı Şampuan - Normal Saçlar / Douceur`,`Rahatlatıcı ve Besleyici Saç Bakım Seti`]"
}
]
},
{
"id": 261000,
"title": "Saç bakım rutininde hangisi sana daha yakın?",
"if": [
1236245
],
"answers": [
{
"id": 1236255,
"title": "Birkaç dakikalık hızlı dokunuşlar"
},
{
"id": 1236256,
"title": "Banyoda keyifli ve derinlemesine bakım"
}
]
},
{
"id": 261001,
"title": "Hangisine ihtiyacın var?",
"if": [
1236246
],
"answers": [
{
"id": 1236257,
"title": "Cildim için doğru güneş kremini arıyorum"
},
{
"id": 1236258,
"title": "Günlük cilt bakımıma güneş koruması eklemek istiyorum"
},
{
"id": 1236259,
"title": "Tatil çantama eklemek için uygun ürünler arıyorum"
}
]
},
{
"id": 261002,
"title": "Hangi SPF’e sahip güneş kremlerini tercih edersin?",
"if": [
1236257
],
"answers": [
{
"id": 1236263,
"title": "30 SPF yeterli",
"filter": "spf_30:[30]"
},
{
"id": 1236264,
"title": "50 SPF olmalı",
"filter": "spf_50:[50,50+SPF]"
},
{
"id": 1236265,
"title": "Karar veremiyorum, fikir alabilirim"
}
]
},
{
"id": 261003,
"title": "Cildin güneşin tadını çıkarırken hangisine ihtiyaç duyuyor?",
"if": [
1236265
],
"answers": [
{
"id": 1236266,
"title": "Hassas cildim için tam koruma",
"filter": "spf_50:[50,50+SPF] || name:[Glow]"
},
{
"id": 1236267,
"title": "Leke ve yaşlanma karşıtı bakım",
"filter": "name:[`Yüz Güneş Kremi - SPF 50+`,`BB Krem 50 SPF`,`Yaşlanma ve Leke Karşıtı Set`,Glow]"
},
{
"id": 1236268,
"title": "Günlük, hafif ve mat bir doku",
"filter": "name:[`Yüz Güneş Kremi`] || custom_label_2: `Güneş Koruyucu Krem`"
}
]
},
{
"id": 261004,
"title": "Cildin güneşin tadını çıkarırken hangisine ihtiyaç duyuyor?",
"if": [
1236258
],
"answers": [
{
"id": 1236269,
"title": "Leke ve renk eşitsizliklerini giderme",
"filter": "name:[leke] || custom_label_2:[GÜNEŞ]"
},
{
"id": 1236270,
"title": "Yaşlanma belirtilerini azaltma",
"filter": "custom_label_2:[GÜNEŞ] || name:[`Yaşlanma Karşıtı`]"
},
{
"id": 1236271,
"title": "Kuru cildimi nemlendirme",
"filter": "name:[Hydra] || custom_label_2:[Güneş] || name:[Glow]"
},
{
"id": 1236272,
"title": "Cildimi canlandırma",
"filter": "name:[Glow] || custom_label_2:[Güneş]"
},
{
"id": 1236273,
"title": "Yağlanma, parlamayı azaltma",
"filter": "name:[`Yüz Güneş Kremi`,Glow] || custom_label_2: `Güneş Koruyucu Krem`"
}
]
},
{
"id": 261005,
"title": "Tatil çantanı hazırlarken en çok hangisine yer açmak istersin?",
"if": [
1236259
],
"answers": [
{
"id": 1236274,
"title": "Güneş koruyucu yüz ve vücut kremleri",
"filter": "name:[Güneş]"
},
{
"id": 1236275,
"title": "Ferah vücut kokuları ve roll-on",
"filter": "custom_label_2:[`Parfümlü Vücut ve Saç Spreyleri`,`Roll-on & Deodorantlar`,`Vücut Sütleri ve Losyonları`]"
},
{
"id": 1236276,
"title": "Saç spreyleri",
"filter": "name:[`Besleyici Kolay Tarama`,`Saç ve Vücut Spreyi`]"
},
{
"id": 1236277,
"title": "Işıltı veren mis kokulu Monoi ürünleri",
"filter": "name:[Monoi]"
}
]
},
{
"id": 261006,
"title": "Günün her anında iyi hissetmek için favori adımın hangisi?",
"if": [
1236247
],
"answers": [
{
"id": 1236278,
"title": "Keyifli ve hoş kokulu banyo keyfi",
"filter": "name:[Duş,`Katı Sabun`]"
},
{
"id": 1236279,
"title": "Nemlendiren ve güzel kokan vücut bakımı",
"filter": "custom_label_2:[`Nemlendirici El Kremleri`,`Vücut Peelingleri ve Yağları`,`Vücut Sütleri ve Losyonları`]"
},
{
"id": 1236280,
"title": "Ferahlık hissini koruyan roll-on ve spreyler",
"filter": "custom_label_2:[`Parfümlü Vücut ve Saç Spreyleri`,`Roll-on & Deodorantlar`,`Vücut Sütleri ve Losyonları`]"
}
]
},
{
"id": 261007,
"title": "Yaza en yakıştırdığın kokular hangileri",
"if": [
1236247
],
"answers": [
{
"id": 1236281,
"title": "Tropikal",
"filter": "main_fragrance:[Tropikal]"
},
{
"id": 1236282,
"title": "Ferah",
"filter": "main_fragrance:[Ferah]"
},
{
"id": 1236283,
"title": "Çiçeksi",
"filter": "main_fragrance:[Çiçeksi]"
},
{
"id": 1236284,
"title": "Egzotik",
"filter": "main_fragrance: Egzotik"
},
{
"id": 1236285,
"title": "Kokusuz ürünler tercihimdir",
"filter": "main_fragrance: Kokusuz"
}
]
},
{
"id": 261021,
"title": "Yaza en yakıştırdığın kokular hangileri",
"if": [
1236275
],
"answers": [
{
"id": 1236370,
"title": "Tropikal"
},
{
"id": 1236371,
"title": "Ferah"
},
{
"id": 1236372,
"title": "Çiçeksi"
},
{
"id": 1236373,
"title": "Egzotik"
},
{
"id": 1236374,
"title": "Kokusuz ürünler tercihimdir"
}
]
},
{
"id": 261008,
"title": "Son olarak, yaş aralığını bizimle paylaşır mısın?",
"if": [],
"answers": [
{
"id": 1236286,
"title": "18 - 24"
},
{
"id": 1236287,
"title": "25 - 34"
},
{
"id": 1236288,
"title": "35 - 44"
},
{
"id": 1236289,
"title": "45+"
},
{
"id": 1236290,
"title": "Belirtmek istemiyorum"
}
]
}
]
},
{
"id": "266ff492-c16d-4911-9b5c-ad72cf435d7b",
"title": "parfum_chatbot",
"questions": [
{
"id": 267025,
"title": "Kimin için parfüm bakmak istersiniz?",
"if": [],
"answers": [
{
"id": 1266043,
"title": "Kendime"
},
{
"id": 1266044,
"title": "Hediye"
}
]
},
{
"id": 267026,
"title": "Hangi parfümleri incelemek istersiniz?",
"if": [
1266043
],
"answers": [
{
"id": 1266045,
"title": "Kadın",
"filter": "custom_label_1:[`Kadın Parfüm`,Unisex,`PARFÜM SERİSİNE GÖRE`,`Pleines Nature`,`KOKU AİLESİNE GÖRE`]"
},
{
"id": 1266046,
"title": "Erkek",
"filter": "custom_label_1:[`ERKEK PARFÜM`,Unisex]"
}
]
},
{
"id": 267027,
"title": "Genelde hangi kokular ilginizi çeker?",
"if": [
1266045
],
"answers": [
{
"id": 1266047,
"title": "Çiçeksi",
"filter": "ana_nota: çiçeksi"
},
{
"id": 1266048,
"title": "Oryantal",
"filter": "ana_nota: oryantal"
},
{
"id": 1266049,
"title": "Odunsu",
"filter": "ana_nota: odunsu"
},
{
"id": 1266050,
"title": "Ferah",
"filter": "ana_nota: ferah"
}
]
},
{
"id": 267028,
"title": "Parfümünüz size nasıl hissettirmeli?",
"if": [
1266043,
1266044
],
"not": true,
"answers": [
{
"id": 1266051,
"title": "Doğal, tazelenmiş",
"filter": "feeling: ferah"
},
{
"id": 1266052,
"title": "Enerjik, özgür ruhlu",
"filter": "feeling:[enerjik,ferah]"
},
{
"id": 1266053,
"title": "Bahar gibi ışıl ışıl",
"filter": "feeling: ferah"
},
{
"id": 1266054,
"title": "Güçlü, kendinden emin"
},
{
"id": 1266055,
"title": "Tutkulu, sıcak",
"filter": "feeling: sıcak"
}
]
},
{
"id": 267029,
"title": "Burç grubunuz hangisi?",
"if": [
1266045
],
"answers": [
{
"id": 1266056,
"title": "Ateş",
"filter": "ana_nota: odunsu"
},
{
"id": 1266057,
"title": "Toprak",
"filter": "ana_nota: oryantal"
},
{
"id": 1266058,
"title": "Hava",
"filter": "ana_nota: çiçeksi"
},
{
"id": 1266059,
"title": "Su",
"filter": "ana_nota: ferah"
},
{
"id": 1266060,
"title": "Tüm burçlarla uyumlu olsun"
}
]
},
{
"id": 267030,
"title": "Parfümünüz size nasıl hissettirmeli?",
"if": [
1266043,
1266046
],
"answers": [
{
"id": 1266061,
"title": "Doğal, enerjik",
"filter": "feeling:    `ferah`"
},
{
"id": 1266062,
"title": "Güçlü, kendinden emin",
"filter": "feeling:    [`maskülen`, `güçlü`]"
},
{
"id": 1266063,
"title": "Tutkulu, gizemli",
"filter": "feeling:    `sıcak`"
}
]
},
{
"id": 267031,
"title": "Kullandığınız kokuların ne kadar fark edilir olmasını tercih edersiniz?",
"if": [
1266043,
1266045
],
"answers": [
{
"id": 1266064,
"title": "Yoğun, baskın kokuları severim",
"filter": "yogunluk:[1,2]"
},
{
"id": 1266065,
"title": "Baskın olmasın ama fark edilsin"
},
{
"id": 1266066,
"title": "Hafif ve ferah olsun, yoğun kokuları sevmiyorum"
}
]
},
{
"id": 267032,
"title": "Kullandığınız kokuların ne kadar fark edilir olmasını tercih edersiniz?",
"if": [
1266043,
1266046
],
"answers": [
{
"id": 1266069,
"title": "Hafif ve ferah olsun, yoğun kokuları sevmiyorum",
"filter": "yogunluk:[1,2]"
},
{
"id": 1266068,
"title": "Baskın olmasın ama fark edilsin"
},
{
"id": 1266067,
"title": "Yoğun, baskın kokuları severim"
}
]
},
{
"id": 267033,
"title": "Yeni bir parfüm arayışına girmenizi sağlayan hangisi oldu?",
"if": [
1266043
],
"answers": [
{
"id": 1266073,
"title": "Parfüm aramıyorum, görünce denemek istedim"
},
{
"id": 1266072,
"title": "Yves Rocher parfümlerini daha önce kullanmadım, merak ettim"
},
{
"id": 1266071,
"title": "Yeni kokuları keşfetmek istiyorum"
},
{
"id": 1266070,
"title": "Parfümüm bitti, yeni bir parfüm arıyorum"
}
]
},
{
"id": 267034,
"title": "Hangi parfümleri incelemek istersiniz?",
"if": [
1266044
],
"answers": [
{
"id": 1266074,
"title": "Kadın",
"filter": "custom_label_1: [`Kadın Parfüm`, `Unisex`]"
},
{
"id": 1266075,
"title": "Erkek",
"filter": "custom_label_1: [`ERKEK PARFÜM`, `Unisex`]"
}
]
},
{
"id": 267035,
"title": "Bu parfümle ona nasıl hissettirmek istersiniz?",
"if": [
1266043,
1266044
],
"not": true,
"answers": [
{
"id": 1266076,
"title": "Doğal, taze",
"filter": "feeling:  `ferah`"
},
{
"id": 1266077,
"title": "Enerjik, özgür ruhlu",
"filter": "feeling:     [`enerjik`, `ferah`]"
},
{
"id": 1266078,
"title": "Bahar gibi ışıl ışıl",
"filter": "feeling:   `bahar`"
},
{
"id": 1266079,
"title": "Güçlü, kendinden emin",
"filter": "feeling: `güçlü`"
},
{
"id": 1266080,
"title": "Tutkulu, sıcak",
"filter": "feeling: `feminen`"
}
]
},
{
"id": 267036,
"title": "Burç grubu hangisi?",
"if": [
1266074
],
"answers": [
{
"id": 1266081,
"title": "Ateş",
"filter": "ana_nota: odunsu"
},
{
"id": 1266082,
"title": "Toprak",
"filter": "ana_nota: oryantal"
},
{
"id": 1266083,
"title": "Hava",
"filter": "ana_nota: çiçeksi"
},
{
"id": 1266084,
"title": "Su",
"filter": "ana_nota: ferah"
},
{
"id": 1266085,
"title": "Tüm burçlarla uyumlu olsun"
}
]
},
{
"id": 267037,
"title": "Bu parfümle ona nasıl hissettirmek istersiniz?",
"if": [
1266044,
1266075
],
"answers": [
{
"id": 1266086,
"title": "Doğal, enerjik",
"filter": "feeling:  `ferah`"
},
{
"id": 1266087,
"title": "Güçlü, kendinden emin",
"filter": "feeling: [`maskülen`, `güçlü`]"
},
{
"id": 1266088,
"title": "Tutkulu, gizemli",
"filter": "feeling: `sıcak`"
}
]
},
{
"id": 267038,
"title": "Seçeceğiniz kokunun ne kadar baskın olmasını istersiniz?",
"if": [
1266044,
1266074
],
"answers": [
{
"id": 1266089,
"title": "Yoğun olsun, kendini göstersin",
"filter": "yogunluk: [`3`, `4`]"
},
{
"id": 1266090,
"title": "Baskın olmasın ama fark edilsin",
"filter": "yogunluk: [`2`, `3`]"
},
{
"id": 1266091,
"title": "Hafif ve ferah olsun, yoğun kokuları sevmiyorum",
"filter": "yogunluk: [`1`, `2`]"
}
]
},
{
"id": 267039,
"title": "Seçeceğiniz kokunun ne kadar baskın olmasını istersiniz?",
"if": [
1266044,
1266075
],
"answers": [
{
"id": 1266094,
"title": "Hafif ve ferah olsun, yoğun kokuları sevmiyorum",
"filter": "yogunluk: [`1`, `2`]"
},
{
"id": 1266093,
"title": "Baskın olmasın ama fark edilsin",
"filter": "yogunluk: [`2`, `3`]"
},
{
"id": 1266092,
"title": "Yoğun olsun, kendini göstersin",
"filter": "yogunluk: [`3`, `4`]"
}
]
},
{
"id": 267040,
"title": "Son olarak, yaş aralığınızı bizimle paylaşır mısınız?",
"if": [],
"answers": [
{
"id": 1266095,
"title": "18 - 24"
},
{
"id": 1266096,
"title": "25 - 34"
},
{
"id": 1266097,
"title": "35 - 44"
},
{
"id": 1266098,
"title": "45+"
},
{
"id": 1266099,
"title": "Belirtmek istemiyorum"
}
]
}
]
}
];
