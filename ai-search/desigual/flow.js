// The live Poltio "Find Your Dress" content for Desigual (poltio.com/widget/df20dba0-b4ee-4fc0-a7be-1f3e04325052),
// read on 2026-12-08: its questions, answers and images, and the products its colour, sleeve and silhouette answers
// point to (by Desigual SKU). The AI search asks these questions in this order and maps free text onto their answers.
window.FLOW = {
  id: 'df20dba0-b4ee-4fc0-a7be-1f3e04325052',
  url: 'https://www.poltio.com/widget/df20dba0-b4ee-4fc0-a7be-1f3e04325052',
  title: 'Find Your Dress',
  img: 'https://cdn.poltio.com/480x640/content/gcp/',
  // [answer id, label, state key, image]; a "skip:" key is the no-preference answer.
  questions: [
    { id: 271109, key: 'occ', short: 'occasion', title: 'Where will you wear it?', answers: [
      [1286472, 'Everyday / Casual', 'occ:casual'], [1286477, 'Work', 'occ:work'], [1286481, 'Night out', 'occ:party'],
      [1286486, 'Special occasion', 'occ:wedding'], [1286488, 'Holiday', 'season:summer'], [1286490, 'Just browsing', 'skip:occ'],
    ] },
    { id: 271112, key: 'length', short: 'length', title: 'How long would you like your dress to be?', answers: [
      [1286464, 'Short', 'length:short', '1796730291.7934.jpg'], [1286474, 'Midi', 'length:midi', '1796730290.5317.jpg'],
      [1286479, 'Long / Maxi', 'length:long', '1796730292.7212.jpg'], [1286482, 'No preference', 'skip:length', '1796731703.5811.jpg'],
    ] },
    { id: 271111, key: 'colour', short: 'colour', title: 'Do you have a preferred colour?', answers: [
      [1286470, 'Beige', 'color:beige'], [1286475, 'Black', 'color:black'], [1286480, 'Blue', 'color:blue'], [1286483, 'Brown', 'color:brown'],
      [1286484, 'Burgundy', 'color:burgundy'], [1286485, 'Green', 'color:green'], [1286487, 'Grey', 'color:grey'], [1286489, 'Multicolour', 'color:multicolor'],
      [1286491, 'Navy', 'color:navy'], [1286492, 'Orange', 'color:orange'], [1286493, 'Pink', 'color:pink'], [1286494, 'Purple', 'color:purple'],
      [1286495, 'Red', 'color:red'], [1286496, 'No preference', 'skip:colour'],
    ] },
    { id: 271110, key: 'sleeve', short: 'sleeves', title: 'Which sleeve style do you prefer?', answers: [
      [1286467, 'Sleeveless / Strappy', 'sleeve:none', '1796730287.6532.jpg'], [1286469, 'Short sleeves', 'sleeve:short', '1796730296.8789.jpg'],
      [1286473, 'Long sleeves', 'sleeve:long', '1796730291.2307.jpg'], [1286478, 'No preference', 'skip:sleeve', '1796731704.5155.jpg'],
    ] },
    { id: 271108, key: 'fit', short: 'silhouette', title: 'What kind of silhouette feels like you?', answers: [
      [1286465, 'Fitted', 'fit:fitted', '1796731256.3859.png'], [1286466, 'Straight cut', 'fit:straight', '1796731255.9044.png'],
      [1286468, 'Loose fit', 'fit:loose', '1796731257.4684.png'], [1286471, 'A-line / Flared', 'fit:flared', '1796731256.9368.png'],
      [1286476, 'No preference', 'skip:fit', '1796731259.5468.png'],
    ] },
  ],
  // The content's own tagging, applied on top of what the demo derives from the product copy.
  tags: {
    color: {
      beige: '26WWVW392000', brown: '26WWVKY56038,26SWVWXJ3021,26SWVKX86000', burgundy: '26WWVF033029',
      green: '26WWVKXO4081,26SWVWXJ3021,26WWVK444000', grey: '26WWVKXW2006,25WWVW052002', navy: '27SWVKXB5001',
      multicolor: '27SWVW366057,27SWVK253092,26SWVKXD2000,25WWVFX93049,25SWVWAR5029,25WWVKYJ3117,26SWVWXJ3021,26WWVK505000,26WWVK444000',
      orange: '24WWVKXZ7023', pink: '26SWVKXD2000,26SWVFX43000,26SWVWXJ3021', purple: '25WWVK333028', red: '26WWVK172000,26SWVKXD2000,26SWVFX43000',
      black: '26WWVKX72007,27SWVWX12000,26WWVKXS2000,26WWVW432000,26WWVKXQ2000,26WWVKXW2006,26WWVW392000,26WWVK252000,26WWVK172000,26WWVW232000,26WWVKY12000,26SWVKXD2000,26SWVKXM2000,25WWVD035053',
    },
    sleeve: {
      none: '26WWVKX72007,27SWVKXB5001,26WWVKXS2000,26WWVW392000,26WWVKXO4081,26WWVKY12000,26SWVWXJ3021,25WWVK333028,26SWVKX86000,26SWVKX05003,24WWVKXZ7023,25WWVD035053,26WWVK505000,26WWVK376000,26WWVK444000',
      short: '27SWVK253092,26WWVW232000,26SWVFX43000',
      long: '26WWVKY56038,27SWVWX12000,26WWVW432000,27SWVW366057,26WWVKXQ2000,26WWVKXW2006,26WWVF033029,26WWVK252000,26WWVK172000,26WWVK185030,26SWVKXD2000,26SWVKXM2000,25WWVW052002,25WWVFX93049,25SWVWAR5029,25WWVKYJ3117',
    },
    fit: {
      fitted: '26WWVKX72007,26WWVKY56038,27SWVKXB5001,26WWVKXQ2000,26WWVKXW2006,26WWVF033029,26WWVW392000,26WWVK252000,26WWVK172000,26WWVK185030,26WWVKXO4081,26WWVKY12000,26SWVKXD2000,26SWVFX43000,26SWVWXJ3021,25WWVK333028,26SWVKX86000,26SWVKX05003,24WWVKXZ7023,25WWVD035053,26WWVK376000,26WWVK444000',
      straight: '26WWVK252000,26WWVK172000,26WWVW232000,26WWVK185030,26WWVKXO4081,26WWVKY12000,26SWVKXM2000',
      loose: '26WWVW432000,25SWVWAR5029',
      flared: '26WWVKY56038,26WWVKXS2000,26WWVK376000',
    },
  },
};
