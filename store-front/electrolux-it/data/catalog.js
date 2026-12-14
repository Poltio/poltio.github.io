/* Electrolux Italia catalog for the Poltio concept demo. Model codes, Italian product names, capacities, spin speeds,
   depths, energy classes, noise levels, features, prices, list prices, ratings, photos and product pages are
   electrolux.it's own listings (December 2026). English names are translated from the Italian ones; tags are
   derived from the listings; "owners like you" data is simulated. */
(function (root) {
  const T = root.T || ((en) => en);
  const IT = !!(root.I18n && root.I18n.IT);
  const IMG = 'https://electrolux.bynder.com/transform/WS_PN/';
  const SITE = 'https://www.electrolux.it/';
  const photo = (p, pos = 'center', size = '84%') => `url("${IMG}${p}") ${pos} / ${size} no-repeat, #fff`;

  const questions = [
    {
      key: 'type', scope: 'store', short: T('Shopping for', 'Cerchi'), title: T('What are you shopping for?', 'Cosa stai cercando?'), type: 'image',
      answers: [
        { key: 'washer', title: T('Washing machine', 'Lavatrice'), hint: T('Front, slim, top loading, built-in', 'Frontale, slim, dall’alto, incasso'), visual: photo('ad12fa49-b598-452f-beb7-9be8e1bcbde3/2407022VKO-eps') },
        { key: 'washerdryer', title: T('Washer-dryer', 'Lavasciuga'), hint: T('Washes and dries in one', 'Lava e asciuga in un solo apparecchio'), visual: photo('f01715a9-d815-4d4e-9467-53321eeecf9a/2024957888-eps') },
        { key: 'dryer', title: T('Tumble dryer', 'Asciugatrice'), hint: T('Heat pump dryers', 'A pompa di calore'), visual: photo('86cb445a-88a0-4cb4-adb4-cd8a92801343/240816QOGT-eps') },
        { key: 'dishwasher', title: T('Dishwasher', 'Lavastoviglie'), hint: T('Built-in and freestanding', 'Da incasso e libera installazione'), visual: photo('5c722b9d-9b27-46c2-900f-abf1386b279e/2022876186-jpg') },
        { key: 'fridge', title: T('Fridge', 'Frigorifero'), hint: T('Fridge freezers and fridges', 'Frigocongelatori e frigoriferi'), visual: photo('3330cafc-7987-405e-ab02-9d72e5dc031b/2023926664-jpg') },
        { key: 'help', title: T('Not sure yet', 'Non so ancora'), hint: T('Show me everything', 'Mostrami tutto'), visual: `url("${IMG}ad12fa49-b598-452f-beb7-9be8e1bcbde3/2407022VKO-eps") 20% 62% / 58% no-repeat, url("${IMG}5c722b9d-9b27-46c2-900f-abf1386b279e/2022876186-jpg") 88% 70% / 50% no-repeat, #fff` },
      ],
    },
    {
      key: 'household', scope: 'store', short: T('Household', 'Famiglia'), title: T('How many people at home?', 'Quante persone in casa?'), type: 'chips',
      answers: [
        { key: '1', title: T('1 to 2 people', '1 o 2 persone'), hint: T('Single, couple, small flat', 'Single, coppia, monolocale') },
        { key: '3', title: T('3 to 4 people', '3 o 4 persone'), hint: T('A young family', 'Una giovane famiglia') },
        { key: '5', title: T('5 or more', '5 o più'), hint: T('Big family, lots of laundry', 'Famiglia numerosa, tanto bucato') },
      ],
    },
    {
      key: 'budget', scope: 'store', short: T('Budget', 'Budget'), title: T("What's your budget?", 'Qual è il tuo budget?'), type: 'chips',
      answers: [
        { key: 'b400', title: T('Up to €400', 'Fino a 400 €') },
        { key: 'b600', title: T('Up to €600', 'Fino a 600 €') },
        { key: 'b800', title: T('Up to €800', 'Fino a 800 €') },
        { key: 'b1000', title: T('Up to €1,000', 'Fino a 1.000 €') },
        { key: 'any', title: T('No set budget', 'Nessun limite') },
      ],
    },
    {
      key: 'priorities', scope: 'store', short: T('Must-haves', 'Priorità'), title: T('What matters most to you?', 'Cosa conta di più per te?'), type: 'chips', multi: true,
      sub: T('Pick as many as you like', 'Scegli tutte quelle che vuoi'),
      answers: [
        { key: 'energy', title: T('Low running cost', 'Bollette leggere'), hint: T('Top energy class for its kind', 'Classe energetica al top per la categoria') },
        { key: 'steam', title: T('Less ironing', 'Meno stiro'), hint: T('Steam that relaxes creases', 'Vapore che distende le pieghe') },
        { key: 'care', title: T('Delicates and wool', 'Capi delicati e lana'), hint: T('UltraCare, DelicateCare, 800 series and up', 'UltraCare, DelicateCare, serie 800 e oltre') },
        { key: 'hygiene', title: T('Hygiene and allergies', 'Igiene e allergie'), hint: T('Steam Hygiene or anti-allergy programmes', 'Programmi Hygiene o Anti Allergie') },
        { key: 'dose', title: T('Automatic dosing', 'Dosaggio automatico'), hint: T('AutoDose or UniversalDose', 'AutoDose o UniversalDose') },
        { key: 'smart', title: T('App control', 'Controllo da app'), hint: T('Wi-Fi and the Electrolux app', 'Wi-Fi e app Electrolux') },
        { key: 'quiet', title: T('Quiet', 'Silenziosa'), hint: T('Among the quietest of its kind', 'Tra le più silenziose della categoria') },
        { key: 'nofrost', title: T('No defrosting', 'Niente sbrinamento'), hint: T('Total No Frost', 'Total No Frost') },
      ],
    },
    {
      key: 'loader', scope: 'search', short: T('Washer type', 'Tipo di lavatrice'), title: T('Where will it go?', 'Dove la metterai?'), type: 'chips',
      answers: [
        { key: 'front', title: T('Front loading, 60 cm', 'Carica frontale, 60 cm'), hint: T('The classic: 58 to 66 cm deep', 'La classica: profonda 58–66 cm') },
        { key: 'slim', title: T('Slim', 'Slim'), hint: T('Only 41 to 48 cm deep, for tight spaces', 'Profonda solo 41–48 cm, per spazi stretti') },
        { key: 'top', title: T('Top loading', 'Carica dall’alto'), hint: T('Just 40 cm wide, no bending', 'Larga solo 40 cm, senza piegarsi') },
        { key: 'builtin', title: T('Built-in', 'Da incasso'), hint: T('Hidden behind a kitchen door', 'Nascosta dietro un’anta') },
      ],
    },
    {
      key: 'install', scope: 'search', short: T('Installation', 'Installazione'), title: T('Freestanding or built-in?', 'Libera installazione o incasso?'), type: 'chips',
      answers: [
        { key: 'free', title: T('Freestanding', 'Libera installazione'), hint: T('Stands on its own', 'Si posiziona dove vuoi') },
        { key: 'builtin', title: T('Built-in', 'Da incasso'), hint: T('Fitted into the kitchen', 'Integrata nei mobili') },
      ],
    },
    {
      key: 'style', scope: 'search', short: T('Fridge style', 'Tipo di frigo'), title: T('Which kind of fridge?', 'Che tipo di frigorifero?'), type: 'chips',
      answers: [
        { key: 'combi', title: T('Fridge freezer', 'Frigocongelatore'), hint: T('Fridge on top, freezer below', 'Frigo sopra, congelatore sotto') },
        { key: 'fridge', title: T('Fridge only', 'Solo frigorifero'), hint: T('All fresh food, little or no freezer', 'Tutto fresco, poco o niente freezer') },
        { key: 'sbs', title: T('Side by side', 'Side by side'), hint: T('Two full-height doors', 'Due porte a tutta altezza') },
      ],
    },
    {
      key: 'series', scope: 'search', short: T('Series', 'Serie'), title: T('Which Electrolux series?', 'Quale serie Electrolux?'), sub: T('Pick as many as you like', 'Scegli tutte quelle che vuoi'), type: 'chips', multi: true,
      answers: [
        { key: '500', title: T('500 series', 'Serie 500'), hint: T('The essentials, done well', 'L’essenziale, fatto bene') },
        { key: '600', title: T('600 series', 'Serie 600'), hint: 'SensiCare, GentleCare, SmartSelect' },
        { key: '700', title: T('700 series', 'Serie 700'), hint: 'SteamCare, DelicateCare, GlassCare' },
        { key: '800', title: T('800 series', 'Serie 800'), hint: 'UltraCare, ComfortLift' },
        { key: '900', title: T('900 series', 'Serie 900'), hint: 'PureWash' },
      ],
    },
  ];

  const STORE = ['household', 'budget', 'priorities'];
  const categories = [
    { key: 'washer', title: T('Washing machine', 'Lavatrice'), plural: T('Washing machines', 'Lavatrici'), unit: 'kg', applies: STORE, questions: ['loader', 'series'], path: 'laundry/laundry/washing-machines/' },
    { key: 'washerdryer', title: T('Washer-dryer', 'Lavasciuga'), plural: T('Washer-dryers', 'Lavasciuga'), unit: 'kg', applies: STORE, questions: ['install', 'series'], path: 'laundry/laundry/washer-dryers/' },
    { key: 'dryer', title: T('Tumble dryer', 'Asciugatrice'), plural: T('Tumble dryers', 'Asciugatrici'), unit: 'kg', applies: STORE, questions: ['series'], path: 'laundry/laundry/dryers/' },
    { key: 'dishwasher', title: T('Dishwasher', 'Lavastoviglie'), plural: T('Dishwashers', 'Lavastoviglie'), unit: 'pl', applies: STORE, questions: ['install', 'series'], path: 'kitchen/dishwashing/dishwashers/' },
    { key: 'fridge', title: T('Fridge', 'Frigorifero'), plural: T('Fridges', 'Frigoriferi'), unit: 'L', applies: STORE, questions: ['style', 'install', 'series'], path: 'kitchen/cooling/' },
  ];
  const BUDGET = { b400: 400, b600: 600, b800: 800, b1000: 1000, any: Infinity };
  // Must-haves that mean something for each kind of appliance (no "less ironing" on a fridge).
  const PRIORITY_FOR = {
    washer: ['energy', 'steam', 'care', 'hygiene', 'dose', 'smart'],
    washerdryer: ['energy', 'quiet', 'steam', 'hygiene'],
    dryer: ['energy', 'quiet', 'care'],
    dishwasher: ['energy', 'quiet', 'hygiene', 'smart'],
    fridge: ['energy', 'nofrost'],
  };

  const KIND_WORD = {
    front: T('Front-loading washing machine', 'Lavatrice a carica frontale'),
    slim: T('Slim washing machine', 'Lavatrice slim'),
    top: T('Top-loading washing machine', 'Lavatrice a carica dall’alto'),
    builtin: T('Built-in washing machine', 'Lavatrice da incasso'),
    wdfree: T('Freestanding washer-dryer', 'Lavasciuga a libera installazione'),
    wdbuiltin: T('Built-in washer-dryer', 'Lavasciuga da incasso'),
    heatpump: T('Heat pump tumble dryer', 'Asciugatrice a pompa di calore'),
    dishfree: T('Freestanding dishwasher', 'Lavastoviglie a libera installazione'),
    dishbuiltin: T('Built-in dishwasher', 'Lavastoviglie da incasso'),
    combi: T('Fridge freezer', 'Frigocongelatore'),
    fridge: T('Fridge', 'Frigorifero'),
    sbs: T('Side by side fridge freezer', 'Frigocongelatore side by side'),
  };
  const FEAT = {
    steam: T('Steam programmes that reduce creases', 'Vapore che riduce e distende le pieghe'),
    dose: T('Automatic detergent dosing (AutoDose / UniversalDose)', 'Dosaggio automatico del detersivo (AutoDose / UniversalDose)'),
    ultra: T('UltraCare: pre-mixes detergent and softener', 'UltraCare: premiscela detersivo e ammorbidente'),
    wifi: T('Wi-Fi: control it from the Electrolux app', 'Wi-Fi: controllo dall’app Electrolux'),
    inverter: T('Inverter motor', 'Motore Inverter'),
    hygiene: T('Hygiene / Anti-allergy programme', 'Programma Hygiene / Anti Allergie'),
    quick: T('Time Manager and quick washes', 'Time Manager e lavaggi rapidi'),
    airdry: T('AirDry: door opens at the end of the cycle', 'AirDry: apertura automatica della porta a fine ciclo'),
    lift: T('ComfortLift: the lower basket rises to you', 'ComfortLift: il cesto inferiore si solleva'),
    nofrost: 'Total No Frost',
    lowfrost: 'LowFrost',
    wool: T('Woolmark Blue certified wool care', 'Certificazione Woolmark Blue per la lana'),
    glass: T('GlassCare protection for glasses', 'Protezione GlassCare per i bicchieri'),
    maxiflex: T('MaxiFlex cutlery drawer', 'Cassetto portaposate MaxiFlex'),
    sensicare: T('SensiCare: adjusts the cycle to the load', 'SensiCare: regola il ciclo in base al carico'),
    heatpump: T('Heat pump drying', 'Asciugatura a pompa di calore'),
    inox: T('Stainless steel finish', 'Finitura inox'),
  };

  /* Italian listing name -> English, word by word. */
  const EN = [
    [/Lavatrice a carica dall'alto/g, 'Top-loading washing machine'], [/Lavatrice/g, 'Washing machine'], [/Lavasciuga/g, 'Washer-dryer'],
    [/Asciugatrice/g, 'Heat pump dryer'], [/Lavastoviglie Integrata totale/g, 'Fully integrated dishwasher'],
    [/Lavastoviglie Integrata parziale/g, 'Semi-integrated dishwasher'], [/Lavastoviglie/g, 'Dishwasher'],
    [/Frigocongelatore a libera installazione/g, 'Freestanding fridge freezer'], [/Frigocongelatore ad incasso/g, 'Built-in fridge freezer'],
    [/Frigocongelatore Side by Side/g, 'Side by side fridge freezer'], [/Frigorifero a libera installazione/g, 'Freestanding fridge'],
    [/Frigorifero ad incasso/g, 'Built-in fridge'], [/\b[Ss]erie (\d00)/g, '$1 series'], [/ giri\b/g, ' rpm'],
    [/(\d+(?:\.\d)?) ?kg in asciugatura/g, '$1 kg drying'], [/(\d+(?:\.\d)?) ?kg in lavaggio/g, '$1 kg washing'], [/ coperti/g, ' place settings'],
    [/Inox antimpronta/g, 'anti-fingerprint stainless steel'], [/\bInox\b/g, 'stainless steel'], [/\bBianco\b/g, 'white'], [/ con Wi-Fi/g, ' with Wi-Fi'],
  ];
  const toEn = s => EN.reduce((t, [rx, r]) => t.replace(rx, r), s).replace(/(\d+)\.(\d) series/, '$1.$2');

  /* electrolux.it, December 2026:
     model|category|kind|capacity|spin rpm|depth mm or H x W x D|energy class|noise dB|features|series|price|list price|rating|reviews|photo|page|Italian name */
  const ROWS = `
EW6FA39GQ|washer|front|9|1400|658|A||sensicare,dose,wifi,hygiene,quick,wool|600|529.99|889.99|3.0|2|1536f6a0-de95-4403-b050-f1ee761a3fc0/2024963074-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew6fa39gq/|Lavatrice serie 600 SensiCare Autodose 9 kg 1400 giri
EW6F18DW|washer|front|8|1400|576|A||sensicare,hygiene,wool|600|399.99|629.99|4.4|59|347f8f00-8e64-46da-8271-84c6fc24f163/240417CW0P-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew6f18dw/|Lavatrice serie 600 SensiCare 8 kg 1400 giri
EW6F210G|washer|front|10|1400|658|A||sensicare,hygiene,quick,wool|600|419.99|789.99|4.8|18|627c16b5-f16d-43b6-a49a-693f71ac6534/240705AXAK-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew6f210g/|Lavatrice serie 600 SensiCare 10 kg 1400 giri
EW7F49GY|washer|front|9|1400|658|A||steam,sensicare,wifi,hygiene,quick,wool|700|474.99|889.99|4.9|11|ad12fa49-b598-452f-beb7-9be8e1bcbde3/2407022VKO-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f49gy/|Lavatrice serie 700 SteamCare 9 kg 1400 giri
EW9F710GCY|washer|front|10|1400|660|A -60%||ultra,sensicare,wifi,hygiene,quick,wool|900|759.99|1309.99|4.6|17|aee477f1-8a17-4bec-ad03-01ad52d3f3c6/240725IPY4-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew9f710gcy/|Lavatrice serie 900 PureWash 10 kg 1400 giri
EW7F3D830|washer|front|8|1600|601|A -30%||steam,sensicare,hygiene,quick,wool|700|499.99|789.99|4.0|4|b4637b77-3896-412c-b98a-ccec4f7943b7/250828OSDS-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f3d830/|Lavatrice serie 700 SteamCare 8 kg 1600 giri
EW8F5D840|washer|front|8|1600|599|A -40%||ultra,sensicare,wifi,hygiene,quick,wool|800|599.99|1159.99|4.8|12|feba27e7-a4c7-44a1-b23c-fee33797f5a7/250827GZHF-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew8f5d840/|Lavatrice serie 800 UltraCare 8 kg 1600 giri
EW7F510Y|washer|front|10|1400|660|A -40%||steam,sensicare,wifi,hygiene,quick,wool|700|599.99|1049.99|4.8|12|0bb15172-5bc2-4397-8284-916441ef46fd/250219VSYF-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f510y/|Lavatrice serie 700 SteamCare 10 kg 1400 giri
EW7F411G|washer|front|11|1400|660|A -5%||steam,sensicare,hygiene,quick,wool|700|539.99|949.99|4.5|32|81ea9722-9aca-4a88-8f9d-9174e90532d0/240422EVTX-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f411g/|Lavatrice serie 700 SteamCare 11 kg 1400 giri
EW7F412A|washer|front|12|1400|660|A -20%||steam,sensicare,wifi,hygiene,quick,wool|700|599.99|999.99|4.9|11|5fc628b5-098c-49e2-aa09-cfe4b600b6bc/2602245ZKZ-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f412a/|Lavatrice serie 700 SteamCare 12kg 1400 giri
EW6FZ28|washer|front|8|1400|577|A||sensicare,hygiene|600|419.99|679.99|3.0|2|64c8ef66-9500-4623-abd9-1486b0c77768/250924CFSV-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew6fz28/|Lavatrice serie 600 SensiCare 8 kg 1400 giri
EW6F1Z9DW|washer|front|9|1400|660|A||sensicare,hygiene|600|409.99|679.99|4.9|8|5315dede-5786-4447-81f7-61ccad7a3b12/251209WF1T-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew6f1z9dw/|Lavatrice serie 600 SensiCare 9 kg 1400 giri
EW6F1Z10D|washer|front|10.5|1400|660|A||sensicare,hygiene|600|499.99|739.99|4.9|8|25397e61-2f3d-49fd-93ea-fc3da1acd9d9/2512094ZXS_clip-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew6f1z10d/|Lavatrice serie 600 SensiCare 10.5kg 1400 giri
EW6F105AMQ|washer|front|10.5|1400|658|A||sensicare,dose,hygiene,quick,wool|600|549.99|849.99|0|0|64377347-4d49-4a7d-aedc-445fa688f82c/260323W5RC-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew6f105amq/|Lavatrice serie 600 SensiCare Autodose 10.5kg 1400 giri
EW7F21DG|washer|front|10|1400|659|A||sensicare,hygiene|600|549.99|799.99|0|0|5a8ca105-1362-447f-8e8c-b0f89985275f/2608039JS5-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f21dg/|Lavatrice serie 600 SensiCare 10 kg 1400 giri
EW6F110G|washer|front|10|1400|658|A||sensicare,hygiene,quick,wool|600|421.99|739.99|4.3|52|bc763b4d-6e4d-47e9-8647-0f776d794a13/240419W7R2-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew6f110g/|Lavatrice serie 600 SensiCare 10 kg 1400 giri
EW5F8W|washer|front|8|1200|576|A||hygiene,wool|500|599.99|599.99|4.2|34|4d3c2831-9f47-4a00-8a89-0cfa5a232342/2024965916-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew5f8w/|Lavatrice serie 500 TimeCare 8 kg 1200 giri
EW6F310V|washer|front|10|1400|658|A||sensicare,dose,hygiene,quick,wool|600|839.99|839.99|4.3|4|66b04846-d581-430a-bd80-03e4f9fa0021/250122L9O2-eps|laundry/laundry/washing-machines/front-loader-washing-machine/ew6f310v/|Lavatrice serie 600 SensiCare UniversalDose 10 kg 1400 giri
EW7F39|washer|front|9|1400|601|A -20%||steam,sensicare,hygiene,quick,wool|700|839.99|839.99|5.0|3|69dcae9a-ee9c-4656-9f26-39d0662596b7/250210QF8K-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f39/|Lavatrice serie 700 SteamCare 9 kg 1400 giri
EW7F411B3|washer|front|11|1400|660|A -30%||steam,sensicare,hygiene,quick,wool|700|889.99|889.99|4.5|32|11f020ee-0441-47a1-8f85-46a2cc527d54/250312PI7B-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f411b3/|Lavatrice serie 700 SteamCare 11 kg 1400 giri
EW7F410Y|washer|front|10|1400|660|A -40%||steam,sensicare,wifi,hygiene,quick,wool|700|949.99|949.99|4.9|11|dbc0fe3c-8e59-4b24-988d-b5667302c1fa/250213N0TY-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f410y/|Lavatrice serie 700 SteamCare 10 kg 1400 giri
EW7F411QY|washer|front|11|1400|660|A -30%||steam,sensicare,dose,wifi,hygiene,quick,wool|700|1049.99|1049.99|4.8|28|2a4b039c-5acc-4079-b965-24ef6b92e2e4/2511277DNQ-tif|laundry/laundry/washing-machines/front-loader-washing-machine/ew7f411qy/|Lavatrice serie 700 SteamCare Autodose 11 kg 1400 giri
EW6S526W|washer|slim|6|1200|411|B||sensicare,steam,hygiene,wool|600|329.99|579.99|3.7|105|47db17c8-ef97-4a3c-b717-4e1da0f2c23b/2023941138-eps|laundry/laundry/washing-machines/compact-washing-machine/ew6s526w/|Lavatrice serie 600 SensiCare 6 kg 1200 giri
EW6S306BL|washer|slim|6|1000|411|B||sensicare,steam,hygiene,wool|600|369.99|679.99|4.5|68|99428101-f058-4c00-a758-4c20c451c364/2024943317-eps|laundry/laundry/washing-machines/compact-washing-machine/ew6s306bl/|Lavatrice serie 600 SensiCare 6 kg 1000 giri
EW6S517A|washer|slim|7|1000|482|A||sensicare,steam,hygiene,wool|600|379.99|629.99|4.1|41|004ade1c-5823-4ded-b33e-bd3f3c6617dd/250703BVSB-tif|laundry/laundry/washing-machines/compact-washing-machine/ew6s517a/|Lavatrice serie 600 SensiCare 7 kg 1000 giri
EW6S327A|washer|slim|7|1200|482|A||sensicare,steam,hygiene,wool|600|436.99|789.99|4.5|68|cb1bd766-ca0b-497e-b5f0-65157be65029/250703EQE3-tif|laundry/laundry/washing-machines/compact-washing-machine/ew6s327a/|Lavatrice serie 600 SensiCare 7 kg 1200 giri
EW6S326A|washer|slim|6|1200|411|A||sensicare,steam,hygiene,wool|600|739.99|739.99|4.5|68|0cd37c4d-c264-43da-85a3-cf7e8d0db3a5/250703OLYQ-tif|laundry/laundry/washing-machines/compact-washing-machine/ew6s326a/|Lavatrice serie 600 SensiCare 6 kg 1200 giri
EW6T526C|washer|top|6|1200||C||sensicare,inverter,hygiene,wool|600|360.99|679.99|4.3|12|8e39218b-a073-4742-a3a9-34ee565cb281/250122TSKX-tif|laundry/laundry/washing-machines/top-loader-washing-machine/ew6t526c/|Lavatrice a carica dall'alto serie 600 SensiCare 6 kg
EW6T56A|washer|top|6|1200||A||sensicare,hygiene,wool|600|389.99|679.99|4.8|8|a7e1e64e-f4dc-47fd-baa8-7ecdd64989f8/260126OUQM-tif|laundry/laundry/washing-machines/top-loader-washing-machine/ew6t56a/|Lavatrice a carica dall'alto serie 600 SensiCare 6 kg
EW6T57A|washer|top|7|1200||A||sensicare,hygiene,wool|600|439.99|739.99|4.8|8|4b762a92-d8f9-4ffe-aa8a-75eee7ee86f2/2601266DVE-tif|laundry/laundry/washing-machines/top-loader-washing-machine/ew6t57a/|Lavatrice a carica dall'alto serie 600 SensiCare 7 kg
EW7T336A|washer|top|6|1300||A||steam,sensicare,hygiene,wool|700|444.99|839.99|4.6|43|0a001aa2-8b5f-4f9c-a92d-6b740ce60cd0/250122MQ0I-tif|laundry/laundry/washing-machines/top-loader-washing-machine/ew7t336a/|Lavatrice a carica dall'alto serie 700 SteamCare 6 kg
EW6T572DA|washer|top|7|1200||A||sensicare,hygiene,wool|600|479.99|699.99|0|0|c6dbd30a-5ecd-4fa4-b6a0-7f82bf644220/260619OFYF-tif|laundry/laundry/washing-machines/top-loader-washing-machine/ew6t572da/|Lavatrice a carica dall'alto serie 600 SensiCare 7 kg
EW8T337A|washer|top|7|1300||A||steam,ultra,sensicare,hygiene,wool|800|640.99|1049.99|4.6|43|0ff562d8-deaa-424f-85b9-f69285715543/250310MO13-tif|laundry/laundry/washing-machines/top-loader-washing-machine/ew8t337a/|Lavatrice a carica dall'alto serie 800 UltraCare 7 kg
EW7FB74BI|washer|builtin|7|1400|553|B||steam,sensicare,wool|700|1049.99|1049.99|4.0|3|125aeaac-9d03-4f22-8f49-8f14caab0682/251106VAR9-tif|laundry/laundry/washing-machines/built-in-washing-machine/ew7fb74bi/|Lavatrice serie 700 SteamCare 7 kg 1400 giri
EW7F572WBI|washer|builtin|7|1200|553|D||steam,sensicare,wool|700|1029.99|1029.99|5.0|6|38050e0c-372b-451b-a891-790820217867/250217IDQY-tif|laundry/laundry/washing-machines/built-in-washing-machine/ew7f572wbi/|Lavatrice serie 700 SteamCare 7 kg 1200 giri
EW7W295B|washerdryer|free|9/5|1400||A -5%|72|steam,hygiene,quick,wool|700|599.99|1159.99|5.0|8|f01715a9-d815-4d4e-9467-53321eeecf9a/2024957888-eps|laundry/laundry/washer-dryers/free-standing-washer-dryer/ew7w295b/|Lavasciuga 700 SteamCare 1400 giri 5kg in asciugatura 9 kg in lavaggio
EW7W285W|washerdryer|free|8/5|1400||A -15%|72|steam,hygiene,quick,wool|700|499.99|949.99|5.0|8|7cc05dac-e5a6-4bc5-9c1e-fb8e0c1f08ed/2024955780-eps|laundry/laundry/washer-dryers/free-standing-washer-dryer/ew7w285w/|Lavasciuga 700 SteamCare 1400 giri 5kg in asciugatura 8 kg in lavaggio
EW7W2106GR|washerdryer|free|10.5/6|1600||A|76|steam,hygiene,quick,wool|700|649.99|999.99|0|0|659dc7f7-3ac2-40d3-89f6-30a6f9010f67/260615NPTZ-tif|laundry/laundry/washer-dryers/free-standing-washer-dryer/ew7w2106gr/|Lavasciuga 700 1600 giri 6kg in asciugatura 10.5 kg in lavaggio
EW7W2106G|washerdryer|free|10/6|1600||A|76|steam,hygiene,quick,wool|700|1099.99|1099.99|4.5|8|c4378f2a-66fc-43e7-9bf0-2e9b22040172/2024954332-eps|laundry/laundry/washer-dryers/free-standing-washer-dryer/ew7w2106g/|Lavasciuga 700 SteamCare 1600 giri 6kg in asciugatura 10 kg in lavaggio
EW7W84BDBI|washerdryer|builtin|8/4|1600||B|70|hygiene,quick,wool|700|1469.99|1469.99|0|0|6564ea89-b9ee-4e35-8217-ca53c0416afd/251106FGWU-tif|laundry/laundry/washer-dryers/built-in-washer-dryer/ew7w84bdbi/|Lavasciuga serie 700 DualCare 1600 giri 4kg in asciugatura 8 kg in lavaggio
EW6H1D8C|dryer|heatpump|8|||C|66|heatpump,inverter|600|499.99|889.99|5.0|1|848e7f07-4481-4383-ac7d-35c4aa14abd0/260202DNHJ-tif|laundry/laundry/dryers/heat-pump-dryer/ew6h1d8c2/|Asciugatrice 600 GentleCare 8 kg
EW6H19DW|dryer|heatpump|9|||C|64|heatpump|600|529.99|949.99|4.0|58|dc64b3b5-35dd-4b38-8c8b-829d94cb55b4/240822A3KI-eps|laundry/laundry/dryers/heat-pump-dryer/ew6h19dw/|Asciugatrice 600 GentleCare 9 kg
EW6H28B|dryer|heatpump|8|||C|66|heatpump,inverter|600|559.99|949.99|5.0|1|86bdbe9b-ea1a-4c74-a02f-6049d9989a55/260528IBZA-tif|laundry/laundry/dryers/heat-pump-dryer/ew6h28b/|Asciugatrice 600 GentleCare 8 kg
EW6HZ1C9|dryer|heatpump|9|||C|64|heatpump,inverter|600|599.99|949.99|4.0|1|ff5d9daa-5581-4f43-b3ae-630567a7443c/260216EAY4-tif|laundry/laundry/dryers/heat-pump-dryer/ew6hz1c9/|Asciugatrice 600 GentleCare 9 kg
EW7HA48GY|dryer|heatpump|8|||B|63|heatpump,inverter|700|599.99|1049.99|4.6|30|86cb445a-88a0-4cb4-adb4-cd8a92801343/240816QOGT-eps|laundry/laundry/dryers/heat-pump-dryer/ew7ha48gy/|Asciugatrice 700 DelicateCare 8 kg
EW7H39B|dryer|heatpump|9|||B|61|heatpump,inverter|700|699.99|1049.99|5.0|1|7aaef8a8-e52d-4ee0-a9a9-75a8b60e611d/250514N1NT-tif|laundry/laundry/dryers/heat-pump-dryer/ew7h39b/|Asciugatrice 700 DelicateCare 9 kg
EW6HA28G|dryer|heatpump|8|||C|67|heatpump,inverter|600|899.99|899.99|5.0|4|2d24adf8-5342-4750-8e49-b9ae7e394563/2024962457-eps|laundry/laundry/dryers/heat-pump-dryer/ew6ha28g/|Asciugatrice 600 GentleCare 8 kg
EW9H39A|dryer|heatpump|9|||A|60|heatpump,inverter|900|1309.99|1309.99|4.0|1|d1565983-6b6d-4041-afc0-eac66599e3ca/250514UAKH-tif|laundry/laundry/dryers/heat-pump-dryer/ew9h39a/|Asciugatrice serie 900 9 kg
ESF2400OW|dishwasher|free|6||55|F|52|glass||319.99|669.99|4.1|274|80989db6-93ce-44b5-9c5a-534f8d58b3ef/2020714203-jpg|kitchen/dishwashing/dishwashers/free-standing-dishwasher/esf2400ow/|Lavastoviglie 55 cm 6 coperti
E52LC201S|dishwasher|builtin|14||60|C|44|airdry|500|409.99|739.99|4.7|6|f25ef34a-e21d-4f8c-8f88-7c2f8a40bb02/2512177UNY-tif|kitchen/dishwashing/dishwashers/built-in-dishwasher/e52lc201s/|Lavastoviglie Integrata totale serie 500 AirDry 60 cm 14 coperti
Y2BL6200S|dishwasher|builtin|14||60|B|44|airdry,glass|600|449.99|789.99|4.8|21|8756dab0-9842-448b-835b-8e2d7eb8ab6e/2512177FEM-tif|kitchen/dishwashing/dishwashers/built-in-dishwasher/y2bl6200s/|Lavastoviglie Integrata totale serie 600 SmartSelect 60 cm 14 coperti
E62LB100S|dishwasher|builtin|13||60|B|44|airdry,glass|600|499.99|739.99|4.9|15|19468a04-778f-4939-9be4-8a9643eded54/251217HOA8-tif|kitchen/dishwashing/dishwashers/built-in-dishwasher/e62lb100s/|Lavastoviglie Integrata totale serie 600 SmartSelect 60 cm 13 coperti
EES63400L|dishwasher|builtin|10||45|C|44|hygiene,airdry,glass,maxiflex|600|549.99|899.99|5.0|3|357a0acb-1058-4c77-b3d4-992d6f36d350/260717RIUE-tif|kitchen/dishwashing/dishwashers/built-in-dishwasher/ees63400l/|Lavastoviglie Integrata totale serie 600 SatelliteClean 45 cm 10 coperti
Y2CL8400S|dishwasher|builtin|13||60|C|44|wifi,hygiene,airdry,lift,glass|800|669.99|1159.99|5.0|1|0528e82d-255f-4fc8-9218-7c1f6a0b6d80/251219TVYI-tif|kitchen/dishwashing/dishwashers/built-in-dishwasher/y2cl8400s/|Lavastoviglie Integrata totale serie 800 ComfortLift 60 cm 13 coperti con Wi-Fi
EEG63510L|dishwasher|builtin|10||45|B|44|hygiene,airdry,glass,maxiflex|700|699.99|899.99|0|0|357a0acb-1058-4c77-b3d4-992d6f36d350/260717RIUE-tif|kitchen/dishwashing/dishwashers/built-in-dishwasher/eeg63510l/|Lavastoviglie Integrata totale serie 700 GlassCare 45 cm 10 coperti
E82LA202S|dishwasher|builtin|14||60|A|42|wifi,hygiene,airdry,glass|800|739.99|949.99|4.9|51|a8612198-1f08-406d-8044-7e3d5cad3b9f/2511062ROG-tif|kitchen/dishwashing/dishwashers/built-in-dishwasher/e82la202s/|Lavastoviglie Integrata totale serie 800 60 cm 14 coperti con Wi-Fi
EES69400L|dishwasher|builtin|15||60|C|42|hygiene,airdry,glass,maxiflex|600|839.99|839.99|5.0|3|d9d9d240-f84f-4701-acc3-5f5ed69d9340/2024948549-eps|kitchen/dishwashing/dishwashers/built-in-dishwasher/ees69400l/|Lavastoviglie Integrata totale serie 600 GlassCare 60 cm 15 coperti
E82LA221S|dishwasher|builtin|14||60|A|38|wifi,hygiene,airdry,glass|800|999.99|999.99|4.9|51|a8612198-1f08-406d-8044-7e3d5cad3b9f/2511062ROG-tif|kitchen/dishwashing/dishwashers/built-in-dishwasher/e82la221s/|Lavastoviglie Integrata totale serie 800 60 cm 14 coperti con Wi-Fi
E52SD100SW|dishwasher|free|13||60|D|46|hygiene,airdry,glass|500|529.99|689.99|0|0|54dac19b-fbb7-4ae1-b7d6-54c49fb870b2/2602177KOL-tif|kitchen/dishwashing/dishwashers/free-standing-dishwasher/e52sd100sw/|Lavastoviglie serie 500 AirDry 60 cm 13 coperti
ESS68500SX|dishwasher|free|14||60|B|44|hygiene,airdry,inox,glass,maxiflex|700|499.99|949.99|4.7|22|5c722b9d-9b27-46c2-900f-abf1386b279e/2022876186-jpg|kitchen/dishwashing/dishwashers/free-standing-dishwasher/ess68500sx/|Lavastoviglie serie 700 SatelliteClean 60 cm 14 coperti
ESS68600SX|dishwasher|free|14||60|A|44|hygiene,airdry,inox,glass,maxiflex|700|599.99|999.99|4.7|22|5c722b9d-9b27-46c2-900f-abf1386b279e/2022876186-jpg|kitchen/dishwashing/dishwashers/free-standing-dishwasher/ess68600sx/|Lavastoviglie serie 700 SatelliteClean 60 cm 14 coperti
E62SB201SX|dishwasher|free|14||60|B|44|hygiene,airdry,inox,glass|600|549.99|789.99|0|0|3102e382-add9-42d1-a1e9-417156f6855c/2607081N77-tif|kitchen/dishwashing/dishwashers/free-standing-dishwasher/e62sb201sx/|Lavastoviglie serie 600 SmartSelect 60 cm 14 coperti
ESS68400SX|dishwasher|free|14||60|C|44|hygiene,airdry,inox,glass,maxiflex|600|839.99|839.99|4.8|94|7f087622-bf3b-4163-b8a9-b367fba171af/2023887786-eps|kitchen/dishwashing/dishwashers/free-standing-dishwasher/ess68400sx/|Lavastoviglie serie 600 SatelliteClean 60 cm 14 coperti
LTB1AE24W0|fridge|combi|206||1434 x 550 x 547|E||lowfrost|500|369.99|579.99|4.3|105|40d25c03-d77f-4af5-ac6a-581feaa00bfa/2023930049-jpg|kitchen/cooling/fridge-freezers/free-standing-fridge-freezer/ltb1ae24w0/|Frigocongelatore a libera installazione Serie 500 Bianco 143.4 cm
LTB1AE28U0|fridge|combi|244||1610 x 550 x 547|E||lowfrost,inox|500|389.99|709.99|4.3|105|0bd6d5d6-95d4-4487-aa43-95c43494b94d/2023934738-eps|kitchen/cooling/fridge-freezers/free-standing-fridge-freezer/ltb1ae28u0/|Frigocongelatore a libera installazione Serie 500 Inox antimpronta 161 cm
LNB6MD30U0|fridge|combi|304||1860 x 595 x 590|D||nofrost,inox|600|629.99|879.99|5.0|3|149fb2b5-75fc-4827-85b3-52615d30cac7/260224S5ND-tif|kitchen/cooling/fridge-freezers/free-standing-fridge-freezer/lnb6md30u0/|Frigocongelatore a libera installazione Serie 600 Inox 186 cm
LNT6MD32U|fridge|combi|328||1870 x 595 x 664|D||nofrost,inox|600|1099.99|1099.99|4.9|7|994dbea7-387b-41b2-b895-8e5dd01ffd5d/2023922619-eps|kitchen/cooling/fridge-freezers/free-standing-fridge-freezer/lnt6md32u/|Frigocongelatore a libera installazione Serie 600 Inox 187 cm
LNT6ME46X3|fridge|combi|481||1920 x 700 x 712|E||nofrost,inox|600|849.99|1579.99|4.7|10|3330cafc-7987-405e-ab02-9d72e5dc031b/2023926664-jpg|kitchen/cooling/fridge-freezers/free-standing-fridge-freezer/lnt6me46x3/|Frigocongelatore a libera installazione Serie 600 Inox antimpronta 192 cm
ENS3SE18S|fridge|combi|249||1780 x 560 x 550|E||lowfrost|300|449.99|679.99|4.8|19|21736001-a413-4657-90cb-b3310523bd4f/2507028995-tif|kitchen/cooling/fridge-freezers/built-in-fridge-freezer/ens3se18s/|Frigocongelatore ad incasso Serie 300 176.3 cm
LNA6LE18S|fridge|combi|271||1780 x 560 x 550|E||lowfrost|600|529.99|699.99|4.5|632|20b25709-24c3-4861-8b47-699e094175ef/251029Q4QZ-tif|kitchen/cooling/fridge-freezers/built-in-fridge-freezer/lna6le18s/|Frigocongelatore ad incasso Serie 600 AI CoolAssist 177,2 cm
ENA7CD18S0|fridge|combi|249||1780 x 560 x 550|D||nofrost|700|649.99|1159.99|4.5|632|00741749-2caa-4158-ac58-18b7b94db74c/251029KHRA-tif|kitchen/cooling/fridge-freezers/built-in-fridge-freezer/ena7cd18s0/|Frigocongelatore ad incasso Serie 700 AI CoolAssist 177,2 cm
ENG8CD19S|fridge|combi|269||1894 x 560 x 550|D||nofrost|800|999.99|1469.99|4.5|632|aa0e78c1-5a22-4a54-a4e9-50762c3212d5/260904BAPA-tif|kitchen/cooling/fridge-freezers/built-in-fridge-freezer/eng8cd19s/|Frigocongelatore ad incasso Serie 800 AI CoolAssist 188,4 cm
ENA7TE75S|fridge|combi|375||1894 x 710 x 560|E||nofrost|700|1099.99|1579.99|4.6|164|be61e7ca-ae48-4cec-942b-5db4af88d8c0/251024KLJX-tif|kitchen/cooling/fridge-freezers/built-in-fridge-freezer/ena7te75s/|Frigocongelatore ad incasso Serie 700 AI CoolAssist 188,4 cm
EAT6HE59U0|fridge|sbs|||1770 x 910 x 730|E||nofrost,inox|800|1499.99|1499.99|4.5|14|20dc2543-64ed-4e28-ba03-10840a3ec981/2023886932-eps|kitchen/cooling/fridge-freezers/side-by-side-fridge-freezer/eat6he59u0/|Frigocongelatore Side by Side Serie 800 Inox 177 cm
LXB1SE11W0|fridge|fridge|120|||E|||500|369.99|529.99|4.5|83|250c35ad-ea65-4cbe-ad91-ffa4dd9e47dd/2020733913-eps|kitchen/cooling/refrigerators/free-standing-refrigerator/lxb1se11w0/|Frigorifero a libera installazione Serie 500
LRB1DE33W|fridge|fridge|309|||E|||600|504.99|809.99|4.8|52|31e84d7f-12ac-4eea-8182-d682e46b423c/2021777936-eps|kitchen/cooling/refrigerators/free-standing-refrigerator/lrb1de33w/|Frigorifero a libera installazione Serie 600
LRS3DE39W|fridge|fridge|395|||E|||600|599.99|949.99|4.6|26|8d65435c-518b-4eb5-b961-dff30574b557/250505WPHD-tif|kitchen/cooling/refrigerators/free-standing-refrigerator/lrs3de39w/|Frigorifero a libera installazione Serie 600
LXB2AE82S|fridge|fridge|127|||E|||600|699.99|749.99|4.8|31|acf24ee1-0bc0-4575-ae67-842a2a7020f5/2023908178-eps|kitchen/cooling/refrigerators/built-in-refrigerator/lxb2ae82s/|Frigorifero ad incasso Serie 600
LRA7SE12S|fridge|fridge|209|||E|||700|739.99|739.99|0|0|80745bc4-d301-4397-95ce-61ba18ffc457/241031ILOB-tif|kitchen/cooling/refrigerators/built-in-refrigerator/lra7se12s/|Frigorifero ad incasso Serie 700 AI CoolAssist
`.trim().split('\n');

  const num = s => (s === '' ? null : +s);
  const unitOf = cat => (categories.find(c => c.key === cat) || {}).unit;
  const sizeTxt = (cat, cap) => !cap ? null
    : cat === 'dishwasher' ? T(`${cap} place settings`, `${cap} coperti`)
    : cat === 'fridge' ? `${cap} L`
    : cat === 'washerdryer' ? T(`${cap[0]} kg wash / ${cap[1]} kg dry`, `${cap[0]} kg lavaggio / ${cap[1]} kg asciugatura`)
    : `${cap} kg`;

  /* One electrolux.it listing -> demo product with tags. */
  function item(line) {
    const [model, cat, kind, capRaw, spin, size, energy, db, feats, series, price, rrp, rating, reviews, img, path, nameIt] = line.split('|');
    const f = feats ? feats.split(',') : [];
    const cap = cat === 'washerdryer' ? capRaw.split('/').map(Number) : num(capRaw);
    const wash = cat === 'washerdryer' ? cap[0] : cap;
    const builtin = kind === 'builtin' || /built-in/.test(path);
    const install = builtin ? 'builtin' : 'free';
    const word = cat === 'washer' ? KIND_WORD[kind] : cat === 'washerdryer' ? KIND_WORD['wd' + install]
      : cat === 'dryer' ? KIND_WORD.heatpump : cat === 'dishwasher' ? KIND_WORD['dish' + install]
      : KIND_WORD[kind] + (builtin ? T(', built-in', ' da incasso') : '');
    // Who it suits, from capacity: overlapping bands, so a 9 kg washer suits a couple and a family of four.
    const hh = cat === 'washer' || cat === 'washerdryer' ? [wash <= 8 && '1', wash >= 8 && wash <= 10.5 && '3', wash >= 10 && '5']
      : cat === 'dryer' ? ['1', '3', cap >= 9 && '5']
      : cat === 'dishwasher' ? [cap <= 13 && '1', cap >= 10 && '3', cap >= 14 && '5']
      : !cap ? ['3', '5'] : [cap <= 280 && '1', cap >= 240 && cap <= 400 && '3', cap >= 300 && '5'];
    const n = +(series || 0);
    const pr = [];
    if ((cat === 'washer' || cat === 'washerdryer') ? /A -\d+%/.test(energy) : cat === 'fridge' ? /^[A-D]/.test(energy) : /^[AB]/.test(energy)) pr.push('energy');
    if (f.includes('steam')) pr.push('steam');
    if (cat === 'washer' ? f.includes('ultra') || n >= 800 : cat === 'dryer' && n >= 700) pr.push('care');
    if (f.includes('hygiene')) pr.push('hygiene');
    if (f.includes('dose')) pr.push('dose');
    if (f.includes('wifi')) pr.push('smart');
    if (db && +db <= ({ dishwasher: 42, dryer: 63, washerdryer: 72 }[cat] || 0)) pr.push('quiet');
    if (f.includes('nofrost')) pr.push('nofrost');
    const name = IT ? nameIt : toEn(nameIt);
    const specs = [
      `${T('Model', 'Modello')}: ${model}`,
      `${T('Type', 'Tipologia')}: ${word}`,
      cap ? `${T('Capacity', 'Capacità')}: ${sizeTxt(cat, cap)}` : null,
      energy ? `${T('Energy class', 'Classe di efficienza energetica')}: ${energy}` : null,
      spin ? `${T('Max spin speed', 'Velocità massima di centrifuga')}: ${spin} ${T('rpm', 'giri/min')}` : null,
      db ? `${T('Noise', 'Silenziosità')}: ${db} dB(A)` : null,
      size && /x/.test(size) ? `${T('Size (H x W x D)', 'Dimensioni (A x L x P)')}: ${size} mm`
        : size && cat === 'dishwasher' ? `${T('Width', 'Larghezza')}: ${size} cm`
        : size ? `${T('Depth', 'Profondità')}: ${size} mm` : null,
      ...f.map(k => FEAT[k]).filter(Boolean),
    ].filter(Boolean);
    const blurb = [sizeTxt(cat, cap), word.toLowerCase(), energy && T(`energy class ${energy}`, `classe ${energy}`), ...f.slice(0, 2).map(k => (FEAT[k] || '').split(':')[0].replace(/ \(.*\)$/, ''))].filter(Boolean).join(', ');
    const was = +rrp > +price + 0.5 ? +rrp : null;
    return {
      id: model.toLowerCase(), url: SITE + path, img: IMG + img, name, nameIt, sub: word, brand: 'Electrolux', model,
      category: cat, type: `${cat}-${cat === 'fridge' || cat === 'washer' ? kind : cat === 'dryer' ? 'heatpump' : install}`, kind: { front: 'front', slim: 'front', builtin: 'front', top: 'toploader', heatpump: 'dryer', combi: 'combi', fridge: 'top', sbs: 'sbs' }[kind] || (cat === 'dishwasher' ? 'dish' : 'front'),
      price: +price, was, rating: +rating, reviews: +reviews, series: series || null,
      badges: was ? [T('Special price', 'Prezzo speciale')] : [], blurb: blurb.charAt(0).toUpperCase() + blurb.slice(1) + '.', specs,
      spec: { cap, unit: unitOf(cat), energy: energy || null, spin: num(spin), db: num(db), size: size || null, feat: f, install },
      art: {},
      tags: {
        household: hh.filter(Boolean), priorities: pr,
        loader: cat === 'washer' ? [kind] : [], install: cat === 'washer' ? [] : [install],
        style: cat === 'fridge' ? [kind] : [], series: series ? [series] : [],
      },
    };
  }
  const products = ROWS.map(item);

  // Simulated "owners like you" (seeded, so every load is the same).
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261214);
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const reviews = {};
  for (const p of products) {
    const n = 24 + Math.floor(rnd() * 80);
    const list = [];
    for (let i = 0; i < n; i++) {
      // Most buyers have the household it suits; some bought too small or too big.
      const household = rnd() < 0.78 && p.tags.household.length ? pick(p.tags.household) : pick(['1', '3', '5']);
      const fits = p.tags.household.includes(household) ? rnd() < 0.88 : rnd() < 0.42;
      const eco = p.tags.priorities.includes('energy') ? rnd() < 0.86 : rnd() < 0.55;
      const noise = rnd() < (p.tags.priorities.includes('quiet') ? 0.05 : p.kind === 'toploader' ? 0.2 : 0.13);
      list.push({ household, fits, eco, noise });
    }
    reviews[p.id] = list;
  }

  // Shortlist rows: one per type; the title names the type.
  const TYPE_WORD = {
    'washer-front': KIND_WORD.front, 'washer-slim': KIND_WORD.slim, 'washer-top': KIND_WORD.top, 'washer-builtin': KIND_WORD.builtin,
    'washerdryer-free': KIND_WORD.wdfree, 'washerdryer-builtin': KIND_WORD.wdbuiltin, 'dryer-heatpump': KIND_WORD.heatpump,
    'dishwasher-free': KIND_WORD.dishfree, 'dishwasher-builtin': KIND_WORD.dishbuiltin,
    'fridge-combi': KIND_WORD.combi, 'fridge-fridge': KIND_WORD.fridge, 'fridge-sbs': KIND_WORD.sbs,
  };
  const CATALOG = { questions, categories, products, reviews, BUDGET, PRIORITY_FOR, KIND_WORD, TYPE_WORD, FEAT, sizeTxt };
  if (typeof module !== 'undefined' && module.exports) module.exports = CATALOG;
  else root.CATALOG = CATALOG;
})(typeof window !== 'undefined' ? window : globalThis);
