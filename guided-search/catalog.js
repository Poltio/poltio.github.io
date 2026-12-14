// Fictional catalog for the Voltra demo store. Brands, specs and prices are made up.
// In production this is the Typesense collection; `score` is the Poltio product score.
const L = (o) => ({ cat: 'laptop', ...o });
window.CATALOG = [
  // Kestrel Blade: the "I know exactly what I want" family
  L({ id: 'kb14-26', brand: 'Kestrel', line: 'Blade 14', series: 'Blade', year: 2026, size: 14, panel: 'IPS', hz: 165, gpu: 'RTX 5060', tier: 2, cpu: 'Ryzen 9 9955HX', ram: 16, ssd: 1, kg: 1.6, batt: 8, price: 1899, rating: 4.6, reviews: 412, score: 88, use: ['gaming'], hue: 150 }),
  L({ id: 'kb14-26-oled', brand: 'Kestrel', line: 'Blade 14', series: 'Blade', year: 2026, size: 14, panel: 'OLED', hz: 120, gpu: 'RTX 5070', tier: 3, cpu: 'Ryzen 9 9955HX', ram: 32, ssd: 1, kg: 1.65, batt: 7, price: 2399, rating: 4.8, reviews: 268, score: 93, use: ['gaming', 'creator'], hue: 140 }),
  L({ id: 'kb15-26', brand: 'Kestrel', line: 'Blade 15', series: 'Blade', year: 2026, size: 15, panel: 'IPS', hz: 240, gpu: 'RTX 5070', tier: 3, cpu: 'Core Ultra 9 285H', ram: 16, ssd: 1, kg: 2.0, batt: 6, price: 2199, rating: 4.7, reviews: 351, score: 90, use: ['gaming'], hue: 160 }),
  L({ id: 'kb16-26-oled', brand: 'Kestrel', line: 'Blade 16', series: 'Blade', year: 2026, size: 16, panel: 'OLED', hz: 240, gpu: 'RTX 5080', tier: 4, cpu: 'Core Ultra 9 285HX', ram: 32, ssd: 2, kg: 2.2, batt: 6, price: 3299, rating: 4.7, reviews: 190, score: 91, use: ['gaming', 'creator'], hue: 170 }),
  L({ id: 'kb14-25', brand: 'Kestrel', line: 'Blade 14', series: 'Blade', year: 2025, size: 14, panel: 'IPS', hz: 165, gpu: 'RTX 4070', tier: 2, cpu: 'Ryzen 9 8945HS', ram: 16, ssd: 1, kg: 1.7, batt: 7, price: 1499, rating: 4.5, reviews: 1204, score: 85, use: ['gaming'], hue: 130 }),
  // Other gaming
  L({ id: 'fs-g16', brand: 'Fenrir', line: 'Strix G16', series: 'Strix', year: 2026, size: 16, panel: 'IPS', hz: 240, gpu: 'RTX 5070', tier: 3, cpu: 'Core i9-14900HX', ram: 16, ssd: 1, kg: 2.5, batt: 5, price: 1699, rating: 4.6, reviews: 887, score: 91, use: ['gaming'], hue: 0 }),
  L({ id: 'fs-g18', brand: 'Fenrir', line: 'Strix G18', series: 'Strix', year: 2026, size: 18, panel: 'Mini-LED', hz: 240, gpu: 'RTX 5080', tier: 4, cpu: 'Core Ultra 9 275HX', ram: 32, ssd: 2, kg: 3.1, batt: 4, price: 2599, rating: 4.7, reviews: 302, score: 89, use: ['gaming'], hue: 350 }),
  L({ id: 'fs-tuf15', brand: 'Fenrir', line: 'TUF A15', series: 'TUF', year: 2026, size: 15, panel: 'IPS', hz: 144, gpu: 'RTX 5050', tier: 1, cpu: 'Ryzen 7 8845HS', ram: 16, ssd: 0.5, kg: 2.2, batt: 6, price: 999, rating: 4.4, reviews: 2310, score: 84, use: ['gaming'], hue: 15 }),
  L({ id: 'az-14', brand: 'Arcwave', line: 'Zephyr 14', series: 'Zephyr', year: 2026, size: 14, panel: 'OLED', hz: 120, gpu: 'RTX 5060', tier: 2, cpu: 'Ryzen AI 9 HX 370', ram: 16, ssd: 1, kg: 1.5, batt: 10, price: 1599, rating: 4.7, reviews: 640, score: 92, use: ['gaming', 'creator'], hue: 270 }),
  L({ id: 'az-16', brand: 'Arcwave', line: 'Zephyr 16', series: 'Zephyr', year: 2026, size: 16, panel: 'OLED', hz: 240, gpu: 'RTX 5070', tier: 3, cpu: 'Ryzen AI 9 HX 370', ram: 32, ssd: 1, kg: 1.9, batt: 8, price: 2099, rating: 4.6, reviews: 415, score: 90, use: ['gaming', 'creator'], hue: 285 }),
  L({ id: 'nv-7', brand: 'Nimbus', line: 'Vanguard 7 Pro', series: 'Vanguard', year: 2026, size: 16, panel: 'IPS', hz: 240, gpu: 'RTX 5080', tier: 4, cpu: 'Core Ultra 9 275HX', ram: 32, ssd: 2, kg: 2.6, batt: 5, price: 2299, rating: 4.7, reviews: 530, score: 90, use: ['gaming'], hue: 210 }),
  L({ id: 'nv-5', brand: 'Nimbus', line: 'Vanguard 5', series: 'Vanguard', year: 2026, size: 15, panel: 'IPS', hz: 165, gpu: 'RTX 5060', tier: 2, cpu: 'Core i7-14650HX', ram: 16, ssd: 1, kg: 2.3, batt: 6, price: 1199, rating: 4.5, reviews: 1480, score: 89, use: ['gaming'], hue: 220 }),
  L({ id: 'le-15', brand: 'Lumo', line: 'Ember 15', series: 'Ember', year: 2026, size: 15, panel: 'IPS', hz: 144, gpu: 'RTX 5050', tier: 1, cpu: 'Core i5-13420H', ram: 16, ssd: 0.5, kg: 2.1, batt: 6, price: 849, rating: 4.2, reviews: 3020, score: 82, use: ['gaming'], hue: 25 }),
  // Everyday, work, creator
  L({ id: 'la-13', brand: 'Lumo', line: 'Air 13', series: 'Air', year: 2026, size: 13, panel: 'IPS', hz: 60, gpu: 'Integrated', tier: 0, cpu: 'Snapdragon X Plus', ram: 16, ssd: 0.5, kg: 1.2, batt: 16, price: 999, rating: 4.5, reviews: 1890, score: 87, use: ['student', 'work'], hue: 195 }),
  L({ id: 'la-13-oled', brand: 'Lumo', line: 'Air 13', series: 'Air', year: 2026, size: 13, panel: 'OLED', hz: 60, gpu: 'Integrated', tier: 0, cpu: 'Snapdragon X Elite', ram: 16, ssd: 1, kg: 1.25, batt: 15, price: 1199, rating: 4.6, reviews: 740, score: 89, use: ['student', 'work'], hue: 185 }),
  L({ id: 'ns-14', brand: 'Nimbus', line: 'Slim 14', series: 'Slim', year: 2026, size: 14, panel: 'IPS', hz: 60, gpu: 'Integrated', tier: 0, cpu: 'Core Ultra 7 258V', ram: 32, ssd: 1, kg: 1.3, batt: 14, price: 1099, rating: 4.4, reviews: 960, score: 86, use: ['work', 'student'], hue: 225 }),
  L({ id: 'as-16', brand: 'Arcwave', line: 'Studio 16', series: 'Studio', year: 2026, size: 16, panel: 'OLED', hz: 120, gpu: 'RTX 5060', tier: 2, cpu: 'Core Ultra 9 285H', ram: 32, ssd: 2, kg: 2.0, batt: 9, price: 1899, rating: 4.7, reviews: 388, score: 91, use: ['creator'], hue: 300 }),
  L({ id: 'kbook-13', brand: 'Kestrel', line: 'Book 13', series: 'Book', year: 2026, size: 13, panel: 'OLED', hz: 120, gpu: 'Integrated', tier: 0, cpu: 'Core Ultra 7 258V', ram: 16, ssd: 1, kg: 1.3, batt: 13, price: 1299, rating: 4.4, reviews: 455, score: 85, use: ['work', 'creator', 'student'], hue: 120 }),
  L({ id: 'lg-14', brand: 'Lumo', line: 'Go 14', series: 'Go', year: 2026, size: 14, panel: 'IPS', hz: 60, gpu: 'Integrated', tier: 0, cpu: 'Core i5-1334U', ram: 8, ssd: 0.25, kg: 1.4, batt: 11, price: 549, rating: 4.1, reviews: 2750, score: 80, use: ['student'], hue: 40 }),
  // Accessories
  { id: 'kv-mouse', cat: 'mouse', brand: 'Kestrel', name: 'Kestrel Viper V4 Wireless Gaming Mouse', price: 129, rating: 4.8, reviews: 3100, score: 94, use: ['gaming'], hue: 150 },
  { id: 'ns-mouse', cat: 'mouse', brand: 'Nimbus', name: 'Nimbus Quiet Wireless Mouse', price: 39, rating: 4.5, reviews: 5200, score: 88, use: ['work', 'student'], hue: 225 },
  { id: 'fd-headset', cat: 'headset', brand: 'Fenrir', name: 'Fenrir Delta Wireless Gaming Headset', price: 149, rating: 4.6, reviews: 1400, score: 90, use: ['gaming'], hue: 0 },
  { id: 'lt-bp14', cat: 'bag', brand: 'Lumo', name: 'Lumo Transit 14" Laptop Backpack', size: 14, price: 69, rating: 4.6, reviews: 880, score: 89, use: [], hue: 40 },
  { id: 'lt-bp16', cat: 'bag', brand: 'Lumo', name: 'Lumo Transit 16" Laptop Backpack', size: 16, price: 79, rating: 4.6, reviews: 610, score: 89, use: [], hue: 30 },
  { id: 'aw-mon27', cat: 'monitor', brand: 'Arcwave', name: 'Arcwave 27" QHD 240Hz Gaming Monitor', price: 449, rating: 4.7, reviews: 990, score: 91, use: ['gaming'], hue: 270 },
];

// Long tail: generated (deterministic) so broad searches return realistic counts (100+) for the results page.
(() => {
  let s = 42;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(r() * a.length)];
  const GPU = ['Integrated', 'RTX 5050', 'RTX 5060', 'RTX 5070', 'RTX 5080'];
  const CPU = { gaming: ['Ryzen 7 8845HS', 'Core i7-14650HX', 'Ryzen 9 9955HX', 'Core Ultra 9 275HX'], creator: ['Core Ultra 9 285H', 'Ryzen AI 9 HX 370'], everyday: ['Core Ultra 5 226V', 'Snapdragon X Plus', 'Core i5-1334U', 'Ryzen 5 8640U'] };
  // [brand, series, profile, sizes]
  const LINES = [
    ['Kestrel', 'Talon', 'gaming', [15, 16]], ['Kestrel', 'Raven', 'everyday', [13, 14]],
    ['Fenrir', 'Raptor', 'gaming', [15, 16, 17]], ['Fenrir', 'Helix', 'creator', [14, 16]],
    ['Arcwave', 'Prism', 'creator', [14, 16]], ['Arcwave', 'Nova', 'everyday', [13, 15]],
    ['Nimbus', 'Stratus', 'gaming', [15, 16]], ['Nimbus', 'Cirrus', 'everyday', [13, 14, 15]],
    ['Lumo', 'Flux', 'gaming', [15, 16]], ['Lumo', 'Spark', 'everyday', [14, 15]],
    ['Orbis', 'Atlas', 'gaming', [16, 17]], ['Orbis', 'Terra', 'everyday', [14, 15]],
    ['Vexa', 'Pulse', 'gaming', [14, 15, 16]], ['Vexa', 'Canvas', 'creator', [14, 16]],
  ];
  for (const [brand, series, prof, sizes] of LINES) {
    const hue = Math.floor(r() * 360);
    for (const size of sizes) for (const panel of prof === 'everyday' ? ['IPS', 'OLED'] : ['IPS', 'OLED', ...(prof === 'gaming' && size >= 16 ? ['Mini-LED'] : [])]) {
      const tier = prof === 'gaming' ? 1 + Math.floor(r() * 4) : prof === 'creator' ? 2 + Math.floor(r() * 2) : 0;
      const oled = panel !== 'IPS';
      const ram = tier >= 3 || prof === 'creator' ? 32 : pick([8, 16, 16]);
      const kg = +((prof === 'everyday' ? 0.75 : prof === 'creator' ? 1.0 : 1.2) + (size - 13) * 0.25 + tier * 0.08 + r() * 0.2).toFixed(2);
      window.CATALOG.push({
        id: `${brand.slice(0, 2)}-${series}-${size}-${panel}`.toLowerCase(), cat: 'laptop', brand, line: `${series} ${size}`, series, year: r() < 0.75 ? 2026 : 2025,
        size, panel, hz: prof === 'everyday' ? (oled ? 90 : 60) : oled ? pick([120, 240]) : pick([144, 165, 240]), gpu: GPU[tier], tier, cpu: pick(CPU[prof]),
        ram, ssd: ram >= 32 ? pick([1, 2]) : pick([0.5, 1]), kg, batt: Math.round((prof === 'everyday' ? 15 : 9) - tier - (size - 13) * 0.5),
        price: Math.round((450 + tier * 380 + (size - 13) * 90 + (oled ? 220 : 0) + (ram - 8) * 9) / 50) * 50 - 1,
        rating: +(4 + r() * 0.8).toFixed(1), reviews: Math.floor(40 + r() * 2400), score: Math.floor(78 + r() * 14),
        use: prof === 'gaming' ? (oled ? ['gaming', 'creator'] : ['gaming']) : prof === 'creator' ? ['creator', 'work'] : ['student', 'work'], hue: (hue + size * 7) % 360,
      });
    }
  }
  const ACC = [
    ['mouse', 'Kestrel', 'Viper Mini Gaming Mouse', 59, ['gaming']], ['mouse', 'Fenrir', 'Gladius Pro Wireless Mouse', 99, ['gaming']], ['mouse', 'Lumo', 'Glide Travel Mouse', 29, ['student', 'work']], ['mouse', 'Vexa', 'Pulse Ultralight Mouse', 79, ['gaming']], ['mouse', 'Orbis', 'Ergo Vertical Mouse', 49, ['work']],
    ['headset', 'Kestrel', 'Kraken V4 Gaming Headset', 99, ['gaming']], ['headset', 'Nimbus', 'Calm ANC Headphones', 199, ['work', 'student']], ['headset', 'Vexa', 'Pulse Wireless Gaming Headset', 129, ['gaming']], ['headset', 'Arcwave', 'Studio Monitor Headphones', 169, ['creator']],
    ['bag', 'Nimbus', 'Commuter 13" Laptop Sleeve', 39, [], 13], ['bag', 'Fenrir', 'Rogue 17" Gaming Backpack', 109, ['gaming'], 17], ['bag', 'Orbis', 'Everyday 15" Laptop Backpack', 59, [], 15], ['bag', 'Arcwave', 'Folio 14" Leather Sleeve', 89, ['work'], 14],
    ['monitor', 'Fenrir', '27" QHD 180Hz Gaming Monitor', 299, ['gaming']], ['monitor', 'Nimbus', '27" 4K USB-C Monitor', 399, ['work', 'creator']], ['monitor', 'Kestrel', '32" 4K OLED 240Hz Gaming Monitor', 1099, ['gaming']], ['monitor', 'Lumo', '24" FHD Office Monitor', 149, ['work', 'student']], ['monitor', 'Vexa', '34" Ultrawide 165Hz Monitor', 549, ['gaming', 'creator']],
  ];
  for (const [cat, brand, model, price, use, size] of ACC) window.CATALOG.push({
    id: `${brand.slice(0, 2)}-${model}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), cat, brand, name: `${brand} ${model}`, ...(size && { size }), price,
    rating: +(4.1 + r() * 0.7).toFixed(1), reviews: Math.floor(60 + r() * 3000), score: Math.floor(80 + r() * 12), use, hue: Math.floor(r() * 360),
  });
})();
