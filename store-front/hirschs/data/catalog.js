/* Hirsch's catalog for the Poltio concept demo. Product names, model codes, capacities, finishes, photos and prices are
   Hirsch's own listings on hirschs.co.za (December 2026); features are only the ones those listings name. Tags are
   derived from them; a drawing stands in if a photo is missing; "owners like you" data is simulated. */
(function (root) {
  const A = root.Art;
  const PHOTO = p => `url("https://www.hirschs.co.za/media/catalog/product/${p}")`;
  const photo = (p, pos = 'center', size = '86%') => `${PHOTO(p)} ${pos} / ${size} no-repeat, #fff`;
  const tile = (kind, colour, o) => `${A.uri(kind, colour, o)} center 60% / 78% no-repeat, linear-gradient(180deg, #f2f7ff, #dce8fb)`;
  const questions = [
    {
      key: 'type', scope: 'store', short: 'Shopping for', title: 'What are you shopping for?', type: 'image',
      answers: [
        { key: 'fridge', title: 'Fridge', hint: 'Combi, side by side, French door', visual: photo('r/b/rb50dg632eb1fa_webres.png') },
        { key: 'freezer', title: 'Chest freezer', hint: 'Deep freeze for bulk buys', visual: photo('d/m/dmf456.png') },
        { key: 'washer', title: 'Washing machine', hint: 'Front and top loaders', visual: photo('w/w/ww80t3040bs_webres.png') },
        { key: 'dryer', title: 'Tumble dryer', hint: 'Heat pump dryers', visual: photo('d/v/dv90cgc2a0abfa_webres.png') },
        { key: 'dishwasher', title: 'Dishwasher', hint: '14 place settings', visual: photo('s/m/sms46fi20z_stp.jpg') },
        { key: 'help', title: 'Not sure yet', hint: 'Show me everything', visual: `${PHOTO('h/6/h680sit-wd.jpg')} 28% 60% / 74% no-repeat, ${PHOTO('w/w/ww90t3040bsfa_webres.png')} 92% 80% / 50% no-repeat, #fff` },
      ],
    },
    {
      key: 'household', scope: 'store', short: 'Household', title: 'How many people at home?', type: 'chips',
      answers: [
        { key: '1', title: '1 to 2 people', hint: 'Flat, couple, student digs' },
        { key: '3', title: '3 to 4 people', hint: 'A young family' },
        { key: '5', title: '5 or more', hint: 'Big family, lots of entertaining' },
      ],
    },
    {
      key: 'budget', scope: 'store', short: 'Budget', title: "What's your budget?", type: 'chips',
      answers: [
        { key: 'b5', title: 'Up to R5,000' },
        { key: 'b10', title: 'Up to R10,000' },
        { key: 'b15', title: 'Up to R15,000' },
        { key: 'b25', title: 'Up to R25,000' },
        { key: 'any', title: 'No set budget' },
      ],
    },
    {
      key: 'priorities', scope: 'store', short: 'Must-haves', title: 'What matters most to you?', type: 'chips', multi: true,
      sub: 'Pick as many as you like',
      answers: [
        { key: 'power', title: 'Load-shedding friendly', hint: 'Inverter, or a chest freezer that holds the cold' },
        { key: 'frost', title: 'No defrosting', hint: 'Frost free / No Frost' },
        { key: 'water', title: 'Cold water on tap', hint: 'Built-in water dispenser' },
        { key: 'energy', title: 'Low running cost', hint: 'A+ rating, inverter or heat pump' },
        { key: 'big', title: 'Plenty of space', hint: 'Large capacity for its kind' },
        { key: 'look', title: 'Statement finish', hint: 'Black or stainless steel' },
      ],
    },
    {
      key: 'style', scope: 'search', short: 'Fridge style', title: 'Which fridge style?', type: 'chips',
      answers: [
        { key: 'combi', title: 'Bottom freezer combi', hint: 'Fridge on top, freezer drawers below' },
        { key: 'top', title: 'Top freezer', hint: 'Classic and compact' },
        { key: 'sbs', title: 'Side by side', hint: 'Two full-height doors' },
        { key: 'french', title: 'French door', hint: 'Two fridge doors, freezer drawer' },
        { key: 'bar', title: 'Bar or under-counter', hint: 'Extra fridge for drinks' },
      ],
    },
    {
      key: 'loader', scope: 'search', short: 'Loader', title: 'Front or top loader?', type: 'chips',
      answers: [
        { key: 'front', title: 'Front loader', hint: 'Gentler on clothes, uses less water' },
        { key: 'top', title: 'Top loader', hint: 'Big drums, no bending' },
      ],
    },
    {
      key: 'colour', scope: 'search', short: 'Finish', title: 'Which finish?', type: 'image',
      answers: [
        { key: 'white', title: 'White', visual: '#ffffff' },
        { key: 'silver', title: 'Silver or metallic', visual: 'linear-gradient(135deg, #eef1f4, #b6bec7)' },
        { key: 'steel', title: 'Stainless steel', visual: 'repeating-linear-gradient(0deg, #c9cfd6 0 2px, #b3bac2 2px 4px)' },
        { key: 'black', title: 'Black', visual: '#1f2024' },
        { key: 'grey', title: 'Grey', visual: '#8d939b' },
        { key: 'cream', title: 'Cream', visual: '#efe3c4' },
      ],
    },
    {
      key: 'brand', scope: 'search', short: 'Brand', title: 'Any favourite brands?', sub: 'Pick as many as you like', type: 'chips', multi: true,
      answers: ['Defy', 'Samsung', 'LG', 'Hisense', 'Bosch', 'KIC', 'Smeg', 'Midea', 'Beko', 'AEG', 'Haier', 'Grundig', 'Liebherr', 'Mora', 'Swiss']
        .map(b => ({ key: b.toLowerCase(), title: b })),
    },
  ];

  const STORE = ['household', 'budget', 'priorities'];
  const categories = [
    { key: 'fridge', title: 'Fridge', plural: 'Fridges', unit: 'L', applies: STORE, questions: ['style', 'colour', 'brand'] },
    { key: 'freezer', title: 'Chest freezer', plural: 'Chest freezers', unit: 'L', applies: STORE, questions: ['colour', 'brand'] },
    { key: 'washer', title: 'Washing machine', plural: 'Washing machines', unit: 'kg', applies: STORE, questions: ['loader', 'colour', 'brand'] },
    { key: 'dryer', title: 'Tumble dryer', plural: 'Tumble dryers', unit: 'kg', applies: STORE, questions: ['brand'] },
    { key: 'dishwasher', title: 'Dishwasher', plural: 'Dishwashers', unit: 'place settings', applies: STORE, questions: ['colour', 'brand'] },
  ];
  const BUDGET = { b5: 5000, b10: 10000, b15: 15000, b25: 25000, any: Infinity };
  // Must-haves that mean something for each kind of appliance.
  const PRIORITY_FOR = {
    fridge: ['power', 'frost', 'water', 'energy', 'big', 'look'],
    freezer: ['power', 'big'],
    washer: ['energy', 'big', 'look'],
    dryer: ['energy', 'big', 'look'],
    dishwasher: ['look'],
  };

  const H = 'https://www.hirschs.co.za/';
  const LIST = { fridge: H + 'fridges-and-freezers/fridges', freezer: H + 'fridges-and-freezers', washer: H + 'laundry-cleaning/washing-machine', dryer: H + 'laundry-cleaning', dishwasher: H + 'brands/aeg/dishwashers' };
  const KIND = { combi: 'combi', top: 'top', sbs: 'sbs', french: 'french', bar: 'bar', bar2: 'bar2', chest: 'chest', front: 'front', toploader: 'toploader', dryer: 'dryer', dish: 'dish' };
  const STYLE_WORD = { combi: 'Bottom freezer combi', top: 'Top freezer', sbs: 'Side by side', french: 'French door', bar: 'Bar fridge', bar2: 'Under-counter bar fridge', chest: 'Chest freezer', front: 'Front loader', toploader: 'Top loader', dryer: 'Heat pump tumble dryer', dish: 'Freestanding dishwasher' };
  const COLOUR_WORD = { white: 'White', silver: 'Silver / metallic', steel: 'Stainless steel', black: 'Black', grey: 'Grey', cream: 'Cream' };
  const FEAT = { water: 'Water dispenser (non-plumbed)', nofrost: 'Frost free / No Frost', inverter: 'Inverter compressor', heatpump: 'Heat pump drying', manual: 'Manual defrost', multimode: 'MultiMode: runs as a fridge or a freezer', eco: 'Eco model', solar: '', glass: 'Glass door', dit: 'Digital Inverter motor, EcoBubble', mood: 'Colour-changing MoodUp LED door panels', ai: 'AI wash' };

  /* Live on hirschs.co.za (December 2026): product page, photo, price and was-price. Overrides the fields above. */
  const IMG = 'https://www.hirschs.co.za/media/catalog/product/';
  const LIVE = Object.fromEntries(`
samsung-rb50dg632eb1|samsung-459l-black-bottom-freezer-with-water-dispenser-and-all-round-cooling-combi-fridge-rb50dg632eb1|r/b/rb50dg632eb1fa_webres.png|14999.99|17999.99
hisense-h450bmib-wd|hisense-balck-fridge-combi-bot-freezer-h450bmib-wd|h/4/h450bmib-wd_2-ezgif.com-crop.jpg|7499.99|8399.99
defy-dac449|defy-247l-metallic-combi-fridge-freezer-dac449|d/a/dac449.png|5799.99|6499.99
defy-dac625|defy-325l-metallic-c425-combi-fridge-dac625|8/1/8110310080_mdm2_low_1.png|6499.99|7499.99
defy-dac363|defy-metallic-combi-refrigerator-dac363|8/1/8110310142dac363closedfront-ezgif.com-crop.jpg|4499.99|5099.99
smeg-fab32rcr6|smeg-331l-cream-bottom-mount-free-standing-retro-combi-refrigerator-fab32rcr6|f/a/fab32rcr6.jpg|54999.99|56599.99
defy-dad238|defy-d200-157lt-eco-white-fridge-dad238|8/1/8110310119_dad238_closed_front_emboss_1-ezgif.com-crop.jpg|3999.99|4399.99
hisense-h680sit|hisense-541l-titanium-silver-side-by-side-refrigerator-h680sit-wd|h/6/h680sit-wd.jpg|11999.99|14999.99
defy-dff636|defy-559l-side-by-side-fridge-dff636|d/f/dff636-ezgif.com-crop.jpg|11999.99|15499.99
defy-dff647|defy-555l-side-by-side-fridge-dff647|d/f/dff647.png|15799.99|
hisense-h780sb-idl|hisense-side-by-side-black-601lt-refrigerator-h780sb-idl|h/7/h780sb-idl-ezgif.com-crop.jpg|19999.99|26999.99
samsung-rf49a5202b1|samsung-470lt-french-door-refrigerator-rf49a5202b1-fa|7/5/75783.jpg|18999.99|21499.99
samsung-rf48a4010b4|samsung-466l-black-french-door-refrigerator-rf48a4010b4-fa|r/f/rf48a4010b4-tc_002_lperspective_black1-ezgif.com-crop.jpg|17999.99|20299.99
smeg-rfd50xza|smeg-french-door-universale-refrigerator-rfd50xza|7/5/75283.jpg|32699.99|
lg-gr-a24fdmmb|lg-617l-colour-changing-led-mooduptm-multi-door-fridge-freezer-gr-a24fdmmb|t/h/thum-1600x106218-ezgif.com-crop.jpg|89999.99|99399.99
mora-m65rts|mora-44lt-bar-fridge-m65rts|7/8/78684-1-ezgif.com-crop.jpg|2099.99|2399.99
defy-dbf90w|defy-90l-white-bar-fridge-dbf90w|d/b/dbf90w_close_door_copy.png|2299.99|2599.99
liebherr-rsdci1620|liebherr-stainless-steel-under-counter-bar-fridge-rsdci1620|r/s/rsdci1620-20_god-1.jpg|14999.99|18199.99
swiss-bb-2|swiss-two-door-under-counter-bar-fridge-bb-2|2/_/2_door_front_high_empty.jpg|18299.99|
defy-dmf470|defy-195l-white-chest-freezer-dmf470|d/m/dmf470.png|3499.99|3999.99
defy-dmf513|defy-195l-metallic-chest-freezer-dmf513|d/m/dmf513.png|4499.99|4999.99
defy-dmf473|defy-254l-white-chest-freezer-dmf473|d/m/dmf473.png|4999.99|5799.99
defy-dmf456|defy-481l-white-eco-chest-freezer-dmf456|d/m/dmf456.png|7999.99|
defy-dmf511|defy-146l-white-cf185-chest-freezer-dmf511|d/m/dmf511.png|2999.99|3599.99
haier-hcf-368kg|haier-301l-chest-freezer-hcf-368kg|1/_/1_1_1.jpeg|6999.99|7699.99
kic-kcg575wh|kic-537l-white-chest-freezer-kcg575wh|i/m/image_1_kcg_575_wh_frontal_closed_lr.jpg|7299.99|7699.99
samsung-ww90dg5u|samsung-9kg-black-front-loader-washing-machine-with-eco-bubbletm-and-dit-ww90dg5u|w/w/ww90dg5u34abfa_webres.png|7999.99|9299.99
defy-daw409|defy-9kg-front-loader-washing-machine-daw409|d/a/daw409-ezgif.com-crop.jpg|5999.99|6999.99
samsung-ww80t3040bs|samsung-8kg-front-loader-washing-machine-ww80t3040bs-fa|w/w/ww80t3040bs_webres.png|5499.99|7499.99
samsung-ww90t3040bs|samsung-9kg-front-loader-ww90t3040bs-fa|w/w/ww90t3040bsfa_webres.png|6999.99|8199.99
defy-daw392|defy-6kg-grey-front-loader-washing-machine-daw392|d/a/daw39221-ezgif.com-crop.jpg|4199.99|4899.99
bosch-wan282x1za|bosch-8kg-silver-series-4-frontloader-washing-machine-wan282x1za|1/7/17655384_wan2821xza_stp_def.png|8699.99|
defy-daw397|defy-10kg-manhatten-grey-front-loader-washing-machine-daw397|d/a/daw3972-ezgif.com-crop.jpg|8499.99|9599.99
bosch-wgk254zxza|bosch-10kg-silver-inox-front-loader-washing-machine-wgk254zxza|2/6/26317645_wgk254zxza_stp_def.jpg|10299.99|
defy-daw398|defy-12kg-manhatten-grey-front-loader-washing-machine-daw398|d/a/daw3983-ezgif.com-crop.jpg|9999.99|10999.99
lg-f0p2cyv2e|lg-21kg-black-steel-front-loader-washing-machine-f0p2cyv2e|8/1/81227_1.jpg|19999.99|22799.99
samsung-wa80f21|samsung-21kg-black-ai-top-loader-washing-machine-wa80f21|t/o/top_loader_21kg__webres.png|9499.99|11099.99
lg-t23x2ehhstx|lg-23kg-top-loader-washing-machine-t23x2ehhstx|1/1/111-ezgif.com-crop.jpg|13999.99|18999.99
lg-t25j4efhst4|lg-25kg-top-loader-washing-machine-t25j4efhst4|0/1/01_0011_top-loading-washing-machine-tx-2026-t17j4efhst4-t25j4efhst4-za-essencegraphite-01-25kg-front-ezgif.com-avif-to-jpg-converter.jpg|16999.99|19599.99
hisense-dh5s102bb|hisense-10kg-black-premium-heat-pump-tumble-dryer-dh5s102bb|d/h/dh5s102bb-5s-heat-pump-tumble-dryer.jpg|8999.99|10999.99
midea-md200h100bw|midea-10kg-titanium-heat-pump-dryer-md200h100t|m/d/md200h100bw-t-ezgif.com-crop.jpg|8999.99|9299.99
samsung-dv90cgc2a0abfa|samsung-9kg-black-dryer-with-heat-pump-technology-dv90cgc2a0abfa|d/v/dv90cgc2a0abfa_webres.png|9999.99|11399.99
beko-b5t44133w|beko-10kg-black-heat-pump-tumble-dryer-b5t44133w|e/z/ezgif-1-34084c2463b_1.jpg|10499.99|11999.99
lg-rh90v9pv8n|lg-9kg-stainless-finish-a-dual-inverter-heat-pump-dryer-rh90v9pv8n|e/z/ezgif-cropped.jpg|13999.99|15899.99
samsung-dw60m5070fs|samsung-14pl-stainless-steel-dishwasher-dw60m5070fs|d/w/dw60m5070fs_webres.png|6999.99|7699.99
bosch-sms46fi20z|bosch-series-4-14pl-freestanding-dishwasher-sms46fi20z|s/m/sms46fi20z_stp.jpg|6999.99|7499.99
aeg-aegza14dw1|aeg-14-place-freestanding-dishwasher-aegza14dw1|a/e/aeg_14_place_dishwasher_aegza14dw1_6009714432439_pr_01.jpg|6999.99|8499.99
lg-dfb512fp|lg-14pl-platinum-silver-quadwash-dishwasher-dfb512fp|6/6/66097_0fd83a0be79c978e5721a1ccef821e83_1.jpg|7999.99|9299.99
`.trim().split('\n').map(l => { const [id, u, i, p, w] = l.split('|'); return [id, { url: H + u, img: IMG + i, price: +p, was: w ? +w : null }]; }));

  /* One Hirsch's listing -> demo product with tags. */
  function item(o) {
    o = { ...o, ...(LIVE[o.id] || {}) };
    const cat = o.cat, cap = o.cap, f = o.feat || [];
    const fridgeStyle = { combi: 'combi', top: 'top', sbs: 'sbs', french: 'french', bar: 'bar', bar2: 'bar' }[o.kind];
    // Who it suits, from capacity: overlapping bands, so a 350 L combi suits a couple and a family of four.
    const hh = cat === 'fridge' ? (fridgeStyle === 'bar' ? ['1', '3', '5'] : [cap <= 360 && '1', cap >= 240 && cap <= 560 && '3', cap >= 430 && '5'])
      : cat === 'freezer' ? [cap <= 210 && '1', cap >= 150 && cap <= 400 && '3', cap >= 250 && '5']
      : cat === 'washer' ? [cap <= 9 && '1', cap >= 8 && cap <= 12 && '3', cap >= 10 && '5']
      : cat === 'dryer' ? [cap <= 9 && '1', cap >= 8 && '3', cap >= 10 && '5']
      : ['1', '3', '5'];
    const pr = [];
    if (f.includes('inverter') || f.includes('dit') || cat === 'freezer') pr.push('power');
    if (f.includes('nofrost')) pr.push('frost');
    if (f.includes('water')) pr.push('water');
    if (f.includes('inverter') || f.includes('dit') || f.includes('heatpump') || /^A\+/.test(o.energy || '')) pr.push('energy');
    if ((cat === 'fridge' && cap >= 500) || (cat === 'freezer' && cap >= 300) || (cat === 'washer' && cap >= 12) || (cat === 'dryer' && cap >= 10)) pr.push('big');
    if (o.colour === 'black' || o.colour === 'steel') pr.push('look');
    const unit = (categories.find(c => c.key === cat) || {}).unit;
    const capTxt = cat === 'dishwasher' ? `${cap} place settings` : `${cap} ${unit}`;
    const feats = f.map(k => FEAT[k]).filter(Boolean);
    const specs = [
      `Model: ${o.model}`,
      `Type: ${STYLE_WORD[o.kind]}`,
      `Capacity: ${capTxt}${o.split ? ` (fridge ${o.split[0]} L, freezer ${o.split[1]} L)` : ''}`,
      o.colour ? `Finish: ${COLOUR_WORD[o.colour]}` : null,
      o.energy ? `Energy rating: ${o.energy}` : null,
      ...feats,
      o.dims ? `Size (H x W x D): ${o.dims}` : null,
      ...(o.more || []),
    ].filter(Boolean);
    const blurb = [capTxt, STYLE_WORD[o.kind].toLowerCase(), o.colour && COLOUR_WORD[o.colour].toLowerCase(), ...feats.slice(0, 2).map(x => x.replace(/ \(.*\)$/, '').toLowerCase())].filter(Boolean).join(', ');
    return {
      id: o.id, url: o.url || LIST[cat], img: o.img || null, name: o.name, sub: STYLE_WORD[o.kind], brand: o.brand, model: o.model,
      category: cat, type: fridgeStyle || o.kind, kind: KIND[o.kind], price: o.price, was: o.was || null,
      badges: o.was ? ['Sale'] : [], blurb: blurb.charAt(0).toUpperCase() + blurb.slice(1) + '.', specs,
      spec: { cap, unit, colour: o.colour || null, energy: o.energy || null, feat: f, split: o.split || null },
      art: { water: f.includes('water'), glass: f.includes('glass') },
      tags: {
        household: hh.filter(Boolean), priorities: pr, style: fridgeStyle ? [fridgeStyle] : [],
        loader: cat === 'washer' ? [o.kind === 'toploader' ? 'top' : 'front'] : [],
        colour: o.colour ? [o.colour] : [], brand: [o.brand.toLowerCase()],
      },
    };
  }

  const products = [
    // ---------- Fridges ----------
    { id: 'samsung-rb50dg632eb1', cat: 'fridge', kind: 'combi', brand: 'Samsung', model: 'RB50DG632EB1', name: 'Samsung 459L Black Bottom Freezer Combi with Water Dispenser', cap: 459, colour: 'black', price: 15999.99, was: 18199.99, feat: ['water', 'nofrost', 'inverter'], more: ['All-Around Cooling'], url: H + 'samsung-459l-black-bottom-freezer-with-water-dispenser-and-all-round-cooling-combi-fridge-rb50dg632eb1' },
    { id: 'hisense-h450bmib-wd', cat: 'fridge', kind: 'combi', brand: 'Hisense', model: 'H450BMIB-WD', name: 'Hisense 347L Black Combi Bottom Freezer with Water Dispenser', cap: 347, colour: 'black', price: 6999.99, was: 7499.99, feat: ['water', 'manual'], url: H + 'hisense-balck-fridge-combi-bot-freezer-h450bmib-wd' },
    { id: 'defy-dac449', cat: 'fridge', kind: 'combi', brand: 'Defy', model: 'DAC449', name: 'Defy 247L Metallic Combi Fridge/Freezer', cap: 247, colour: 'silver', price: 6099.99, url: H + 'defy-247l-metallic-combi-fridge-freezer-dac449' },
    { id: 'defy-dac625', cat: 'fridge', kind: 'combi', brand: 'Defy', model: 'DAC625', name: 'Defy C425 325L Combi Fridge Freezer', cap: 325, price: 6499.99, was: 7499.99, url: LIST.fridge + '/combi' },
    { id: 'defy-dac363', cat: 'fridge', kind: 'combi', brand: 'Defy', model: 'DAC363', name: 'Defy 210L Combi Fridge Freezer', cap: 210, price: 4499.99, was: 5099.99, url: H + 'brands/defy/refrigeration/fridges' },
    { id: 'smeg-fab32rcr6', cat: 'fridge', kind: 'combi', brand: 'Smeg', model: 'FAB32RCR6', name: "Smeg 331L Cream '50s Style Combi Fridge", cap: 331, colour: 'cream', price: 54999.99, was: 56599.99, url: LIST.fridge + '/combi' },
    { id: 'defy-dad238', cat: 'fridge', kind: 'top', brand: 'Defy', model: 'DAD238', name: 'Defy D200 157L Eco White Fridge Top Freezer', cap: 157, colour: 'white', price: 3999.99, was: 4399.99, feat: ['eco'], url: H + 'brands/defy/refrigeration/fridges' },
    { id: 'hisense-h680sit', cat: 'fridge', kind: 'sbs', brand: 'Hisense', model: 'H680SIT-WD', name: 'Hisense 541L Titanium Silver Side by Side Fridge with Water Dispenser', cap: 541, colour: 'silver', energy: 'A+', price: 11999.99, feat: ['water'] },
    { id: 'defy-dff636', cat: 'fridge', kind: 'sbs', brand: 'Defy', model: 'DFF636', name: 'Defy 559L Side by Side Fridge', cap: 559, price: 10999.99, was: 11999.99, url: H + 'defy-559l-side-by-side-fridge-dff636' },
    { id: 'defy-dff647', cat: 'fridge', kind: 'sbs', brand: 'Defy', model: 'DFF647', name: 'Defy 555L Side by Side Fridge', cap: 555, price: 12999.99, was: 14999.99, url: H + 'defy-555l-side-by-side-fridge-dff647' },
    { id: 'hisense-h780sb-idl', cat: 'fridge', kind: 'sbs', brand: 'Hisense', model: 'H780SB-IDL', name: 'Hisense 601L Black Side by Side Fridge', cap: 601, split: [415, 186], colour: 'black', price: 19999.99, was: 26999.99, url: H + 'hisense-side-by-side-black-601lt-refrigerator-h780sb-idl' },
    { id: 'samsung-rf49a5202b1', cat: 'fridge', kind: 'french', brand: 'Samsung', model: 'RF49A5202B1/FA', name: 'Samsung 470L Black French Door Fridge', cap: 470, colour: 'black', price: 18999.99, was: 20999.99, url: H + 'samsung-470lt-french-door-refrigerator-rf49a5202b1-fa' },
    { id: 'samsung-rf48a4010b4', cat: 'fridge', kind: 'french', brand: 'Samsung', model: 'RF48A4010B4/FA', name: 'Samsung 466L Black French Door Fridge', cap: 466, colour: 'black', price: 18999.99, url: LIST.fridge + '/french-door' },
    { id: 'smeg-rfd50xza', cat: 'fridge', kind: 'french', brand: 'Smeg', model: 'RFD50XZA', name: 'Smeg Universale 557L French Door Fridge', cap: 557, colour: 'steel', energy: 'A+', dims: '1898 x 833 x 648 mm', price: 32699.99, url: H + 'smeg-french-door-universale-refrigerator-rfd50xza' },
    { id: 'lg-gr-a24fdmmb', cat: 'fridge', kind: 'french', brand: 'LG', model: 'GR-A24FDMMB', name: 'LG 617L MoodUp Multi-Door Fridge Freezer', cap: 617, price: 89999.99, feat: ['mood'], url: LIST.fridge + '/french-door' },
    { id: 'mora-m65rts', cat: 'fridge', kind: 'bar', brand: 'Mora', model: 'M65RTS', name: 'Mora 44L Bar Fridge', cap: 44, price: 2099.99, was: 2399.99, url: H + 'fridges-and-freezers/bar/bar-fridges' },
    { id: 'defy-dbf90w', cat: 'fridge', kind: 'bar', brand: 'Defy', model: 'DBF90W', name: 'Defy 90L White Bar Fridge', cap: 90, colour: 'white', price: 2299.99, was: 2599.99, url: H + 'fridges-and-freezers/bar/bar-fridges' },
    { id: 'liebherr-rsdci1620', cat: 'fridge', kind: 'bar', brand: 'Liebherr', model: 'RSDCI1620', name: 'Liebherr Stainless Steel Under Counter Bar Fridge', cap: 0, colour: 'steel', price: 14999.99, was: 18199.99, url: H + 'liebherr-stainless-steel-under-counter-bar-fridge-rsdci1620' },
    { id: 'swiss-bb-2', cat: 'fridge', kind: 'bar2', brand: 'Swiss', model: 'BB-2', name: 'Swiss Two Door Under Counter Bar Fridge', cap: 0, price: 18299.99, feat: ['glass'], url: H + 'swiss-two-door-under-counter-bar-fridge-bb-2' },
    // ---------- Chest freezers ----------
    { id: 'defy-dmf470', cat: 'freezer', kind: 'chest', brand: 'Defy', model: 'DMF470', name: 'Defy 195L White Chest Freezer', cap: 195, colour: 'white', price: 3499.99, was: 3999.99, url: H + 'defy-195l-white-chest-freezer-dmf470' },
    { id: 'defy-dmf513', cat: 'freezer', kind: 'chest', brand: 'Defy', model: 'DMF513', name: 'Defy 195L Metallic Chest Freezer', cap: 195, colour: 'silver', price: 4699.99, url: H + 'defy-195l-metallic-chest-freezer-dmf513' },
    { id: 'defy-dmf473', cat: 'freezer', kind: 'chest', brand: 'Defy', model: 'DMF473', name: 'Defy 254L White Chest Freezer', cap: 254, colour: 'white', price: 5199.99, was: 5799.99, url: H + 'defy-254l-white-chest-freezer-dmf473' },
    { id: 'defy-dmf456', cat: 'freezer', kind: 'chest', brand: 'Defy', model: 'DMF456', name: 'Defy 481L White MultiMode Eco Chest Freezer', cap: 481, colour: 'white', price: 7599.99, was: 8499.99, feat: ['eco', 'multimode'], url: H + 'defy-481l-white-eco-chest-freezer-dmf456' },
    { id: 'defy-dmf511', cat: 'freezer', kind: 'chest', brand: 'Defy', model: 'DMF511', name: 'Defy 146L White CF185 Chest Freezer', cap: 146, colour: 'white', price: 2999.99 },
    { id: 'haier-hcf-368kg', cat: 'freezer', kind: 'chest', brand: 'Haier', model: 'HCF-368KG', name: 'Haier 301L Chest Freezer', cap: 301, colour: 'white', price: 6999.99 },
    { id: 'kic-kcg575wh', cat: 'freezer', kind: 'chest', brand: 'KIC', model: 'KCG575WH', name: 'KIC 537L White Chest Freezer', cap: 537, colour: 'white', price: 7299.99 },
    // ---------- Washing machines ----------
    { id: 'samsung-ww90dg5u', cat: 'washer', kind: 'front', brand: 'Samsung', model: 'WW90DG5U', name: 'Samsung 9kg Black Front Loader with EcoBubble and DIT', cap: 9, colour: 'black', price: 7999.99, was: 9099.99, feat: ['dit'], url: H + 'brands/samsung/laundry' },
    { id: 'defy-daw409', cat: 'washer', kind: 'front', brand: 'Defy', model: 'DAW409', name: 'Defy 9kg Front Loader Washing Machine', cap: 9, price: 5499.99, was: 5999.99, url: H + 'defy-9kg-front-loader-washing-machine-daw409' },
    { id: 'samsung-ww80t3040bs', cat: 'washer', kind: 'front', brand: 'Samsung', model: 'WW80T3040BS/FA', name: 'Samsung 8kg Front Loader Washing Machine', cap: 8, price: 5999.99, was: 6799.99, url: H + 'brands/samsung/laundry' },
    { id: 'samsung-ww90t3040bs', cat: 'washer', kind: 'front', brand: 'Samsung', model: 'WW90T3040BS/FA', name: 'Samsung 9kg Front Loader Washing Machine', cap: 9, price: 6499.99, was: 7399.99, url: H + 'brands/samsung/laundry' },
    { id: 'defy-daw392', cat: 'washer', kind: 'front', brand: 'Defy', model: 'DAW392', name: 'Defy 6kg Grey Front Loader Washing Machine', cap: 6, colour: 'grey', price: 4499.99, url: H + 'defy-6kg-grey-front-loader-washing-machine-daw392' },
    { id: 'bosch-wan282x1za', cat: 'washer', kind: 'front', brand: 'Bosch', model: 'WAN282X1ZA', name: 'Bosch 8kg Silver Series 4 Front Loader', cap: 8, colour: 'silver', price: 8699.99, url: H + 'brands/bosch/laundry' },
    { id: 'defy-daw397', cat: 'washer', kind: 'front', brand: 'Defy', model: 'DAW397', name: 'Defy 10kg Manhattan Grey Front Loader', cap: 10, colour: 'grey', price: 8899.99, url: H + 'defy-10kg-manhatten-grey-front-loader-washing-machine-daw397' },
    { id: 'bosch-wgk254zxza', cat: 'washer', kind: 'front', brand: 'Bosch', model: 'WGK254ZXZA', name: 'Bosch 10kg Silver Inox Front Loader', cap: 10, colour: 'steel', price: 9499.99, was: 10499.99, url: H + 'brands/bosch/laundry' },
    { id: 'defy-daw398', cat: 'washer', kind: 'front', brand: 'Defy', model: 'DAW398', name: 'Defy 12kg Manhattan Grey Front Loader', cap: 12, colour: 'grey', price: 10299.99, url: H + 'brands/defy/laundry/front-loader' },
    { id: 'lg-f0p2cyv2e', cat: 'washer', kind: 'front', brand: 'LG', model: 'F0P2CYV2E', name: 'LG 21kg Black Steel Front Loader Washing Machine', cap: 21, colour: 'black', price: 21999.99, url: H + 'lg-21kg-black-steel-front-loader-washing-machine-f0p2cyv2e' },
    { id: 'samsung-wa80f21', cat: 'washer', kind: 'toploader', brand: 'Samsung', model: 'WA80F21', name: 'Samsung 21kg AI Top Loader Washing Machine', cap: 21, price: 9999.99, feat: ['ai'], url: H + 'brands/samsung/laundry' },
    { id: 'lg-t23x2ehhstx', cat: 'washer', kind: 'toploader', brand: 'LG', model: 'T23X2EHHSTX', name: 'LG 23kg Top Loader Washing Machine', cap: 23, price: 13999.99, was: 14999.99, url: H + 'brands/lg/laundry' },
    { id: 'lg-t25j4efhst4', cat: 'washer', kind: 'toploader', brand: 'LG', model: 'T25J4EFHST4', name: 'LG 25kg Top Loader Washing Machine', cap: 25, price: 16999.99, was: 18999.99, url: H + 'brands/lg/laundry' },
    // ---------- Tumble dryers ----------
    { id: 'hisense-dh5s102bb', cat: 'dryer', kind: 'dryer', brand: 'Hisense', model: 'DH5S102BB', name: 'Hisense 10kg Black Premium Heat Pump Tumble Dryer', cap: 10, colour: 'black', price: 8999.99, was: 9999.99, feat: ['heatpump'], url: H + 'hisense-10kg-black-premium-heat-pump-tumble-dryer-dh5s102bb' },
    { id: 'midea-md200h100bw', cat: 'dryer', kind: 'dryer', brand: 'Midea', model: 'MD200H100BW-T', name: 'Midea 10kg Heat Pump Tumble Dryer', cap: 10, price: 8999.99, was: 10299.99, feat: ['heatpump'], url: H + 'brands/midea/laundry' },
    { id: 'samsung-dv90cgc2a0abfa', cat: 'dryer', kind: 'dryer', brand: 'Samsung', model: 'DV90CGC2A0ABFA', name: 'Samsung 9kg Black Heat Pump Dryer', cap: 9, colour: 'black', price: 9999.99, was: 11399.99, feat: ['heatpump'], url: H + 'samsung-9kg-black-dryer-with-heat-pump-technology-dv90cgc2a0abfa' },
    { id: 'beko-b5t44133w', cat: 'dryer', kind: 'dryer', brand: 'Beko', model: 'B5T44133W', name: 'Beko 10kg Black Heat Pump Tumble Dryer', cap: 10, colour: 'black', price: 10999.99, was: 11899.99, feat: ['heatpump'], url: H + 'beko-10kg-black-heat-pump-tumble-dryer-b5t44133w' },
    { id: 'lg-rh90v9pv8n', cat: 'dryer', kind: 'dryer', brand: 'LG', model: 'RH90V9PV8N', name: 'LG 9kg Dual Inverter Heat Pump Dryer', cap: 9, price: 13999.99, was: 14999.99, feat: ['heatpump', 'inverter'], url: H + 'brands/lg/laundry' },
    // ---------- Dishwashers ----------
    { id: 'samsung-dw60m5070fs', cat: 'dishwasher', kind: 'dish', brand: 'Samsung', model: 'DW60M5070FS', name: 'Samsung 14 Place Stainless Steel Dishwasher', cap: 14, colour: 'steel', price: 6499.99, was: 7999.99, url: H + 'samsung-14pl-stainless-steel-dishwasher-dw60m5070fs' },
    { id: 'bosch-sms46fi20z', cat: 'dishwasher', kind: 'dish', brand: 'Bosch', model: 'SMS46FI20Z', name: 'Bosch Series 4 14 Place Freestanding Dishwasher', cap: 14, price: 6999.99, was: 7499.99, url: H + 'bosch-series-4-14pl-freestanding-dishwasher-sms46fi20z' },
    { id: 'aeg-aegza14dw1', cat: 'dishwasher', kind: 'dish', brand: 'AEG', model: 'AEGZA14DW1', name: 'AEG 14 Place Freestanding Dishwasher', cap: 14, price: 8099.99, url: H + 'brands/aeg/dishwashers' },
    { id: 'lg-dfb512fp', cat: 'dishwasher', kind: 'dish', brand: 'LG', model: 'DFB512FP', name: 'LG 14 Place QuadWash Dishwasher, Platinum Silver', cap: 14, colour: 'silver', price: 9499.99, was: 10449.99, url: H + 'lg-14pl-platinum-silver-quadwash-dishwasher-dfb512fp' },
  ].map(o => {
    const p = item(o);
    if (o.bar) { p.sub = 'Double door bar fridge'; p.specs[1] = 'Type: Double door bar fridge'; p.blurb = p.blurb.replace('bar fridge', 'double door bar fridge'); }
    if (!p.spec.cap) { p.specs = p.specs.filter(s => !s.startsWith('Capacity')); p.blurb = p.blurb.replace(/^0 L, /i, '').replace(/^./, c => c.toUpperCase()); }
    return p;
  });

  // Simulated "owners like you" (seeded, so every load is the same).
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261210);
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const reviews = {};
  for (const p of products) {
    const n = 24 + Math.floor(rnd() * 80);
    const list = [];
    for (let i = 0; i < n; i++) {
      // Most buyers have the household it suits; some bought too small or too big.
      const household = rnd() < 0.78 && p.tags.household.length ? pick(p.tags.household) : pick(['1', '3', '5']);
      const fits = p.tags.household.includes(household) ? rnd() < 0.88 : rnd() < 0.42;
      const power = p.tags.priorities.includes('power') ? rnd() < 0.86 : rnd() < 0.55;
      const noise = rnd() < (p.tags.priorities.includes('power') || p.tags.priorities.includes('energy') ? 0.07 : p.type === 'bar' ? 0.22 : 0.14);
      list.push({ household, fits, power, noise });
    }
    reviews[p.id] = list;
  }

  const CATALOG = { questions, categories, products, reviews, BUDGET, PRIORITY_FOR, STYLE_WORD, COLOUR_WORD };
  if (typeof module !== 'undefined' && module.exports) module.exports = CATALOG;
  else root.CATALOG = CATALOG;
})(typeof window !== 'undefined' ? window : globalThis);
