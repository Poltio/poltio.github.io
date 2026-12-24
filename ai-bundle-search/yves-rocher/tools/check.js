// Self-check for the routine builder's reasoning. Run from ai-bundle-search/yves-rocher/: node tools/check.js
const vm = require('vm'), fs = require('fs'), assert = require('assert');
const D = __dirname + '/..', SF = D + '/../../store-front/yves-rocher/';
const g = {}; vm.createContext(g); g.window = g;
for (const f of [SF + 'data/feed.js', SF + 'data/campaigns.js', SF + 'assets/js/catalog.js', SF + 'assets/js/brain.js', D + '/routine.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), g);
const R = g.Routine;
// Fill a routine the way the chat does: every needed step, top pick first.
function build(t, prof, budget) {
  const S = R.fresh(); S.prof[t] = prof; S.budget = budget || null;
  R.needed(S, t).forEach(s => { const x = R.rank(s, S).list[0]; if (x) S.cart[s] = x.p; });
  return S;
}
const show = S => Object.entries(S.cart).map(([s, p]) => `${s}:${p.id} ${p.brand || ''} ${p.primary_routine_code || p.label3_product_target || p.ana_nota || ''}`);

// Dry skin, weekly routine: the four steps, all mapped, no repeats, mostly the dry-skin routine (R03).
let S = build('cilt', { skin: 'kuru', concern: 'nem', level: 'haftalik' });
console.log('kuru:', show(S));
assert.deepStrictEqual(Object.keys(S.cart).sort(), ['maske', 'nem', 'serum', 'temiz']);
assert(Object.values(S.cart).every(p => p.concern_tags));
assert.strictEqual(new Set(Object.values(S.cart).map(p => p.id)).size, 4);
assert(Object.values(S.cart).filter(p => p.primary_routine_code === 'R03').length >= 3);
// No two cards of the same product in one step (sizes collapse).
for (const s of Object.keys(R.SLOTS)) { const ids = R.SLOTS[s].pool.map(p => R.uniq([p])[0].name.toLowerCase()); assert.strictEqual(new Set(ids).size, ids.length, s); }
// R07 (firmness) has two products: the routine still fills every step.
S = build('cilt', { concern: 'yas', age: 38, level: 'tam' });
console.log('yas 38:', show(S));
assert.strictEqual(Object.keys(S.cart).length, 3);
// Oily skin never gets a dry-skin cream.
S = build('cilt', { skin: 'yagli', concern: 'yag', level: 'haftalik' });
console.log('yagli:', show(S));
assert(!/kuru/i.test(S.cart.nem.skin_type_fit));
// Coloured hair: shampoo, conditioner and mask from the colour line.
S = build('sac', { type: 'boyali', concern: 'cansiz', level: 'medium' });
console.log('boyali:', show(S));
assert(['sampuan', 'krem', 'smaske'].every(s => /renk koruma/i.test(S.cart[s].label3_product_target)));
// Perfume layering: a floral perfume, then body products that suit it; a man's routine has no women's perfume.
S = build('koku', { gender: 'kadin', fam: 'ciceksi', intensity: 'orta' });
console.log('koku kadin:', show(S));
assert.strictEqual(R.pfam(S.cart.parfum), 'ciceksi');
assert(!R.MALE(S.cart.dus) && !R.MALE(S.cart.losyon));
S.extra.push('parfum2'); S.cart.parfum2 = R.rank('parfum2', S).list[0].p;
console.log('  ikinci:', S.cart.parfum2.name, S.cart.parfum2.yogunluk, '<', S.cart.parfum.yogunluk);
assert(R.level(S.cart.parfum2) < R.level(S.cart.parfum));
S = build('koku', { gender: 'erkek', fam: 'odunsu' });
console.log('koku erkek:', show(S));
assert(R.MALE(S.cart.parfum) && R.MALE(S.cart.dus));
// Budget: the routine stays under it when it can.
S = build('cilt', { skin: 'karma', concern: 'yag', pore: true, level: 'haftalik' }, 2500);
console.log('karma 2500:', show(S), R.totals(S.cart).pay);
assert(R.totals(S.cart).sum <= 2500);
// Campaigns: two skin-care products unlock the demo "2+ cilt %25".
const T = R.totals(S.cart);
assert(T.disc.length === 1 && Math.abs(T.disc[0].v - T.sum * 0.25) < 0.01);
// Cheaper swaps keep the routine (still a mapped product of the same step).
const full = build('cilt', { skin: 'kuru', concern: 'yas', age: 50, level: 'haftalik' });
const ch = R.cheaper('nem', full);
console.log('cheaper nem:', full.cart.nem.sale, '→', ch.slice(0, 2).map(x => x.p.sale));
assert(ch.every(x => x.p.sale < full.cart.nem.sale && R.SLOTS.nem.pool.includes(x.p)));
// Schedule: SPF only in the morning, the mask weekly.
full.cart.spf = R.SLOTS.spf.pool[0];
const pl = Object.fromEntries(R.plan('cilt', full));
assert(pl.Sabah.includes('spf') && !(pl['Akşam'] || []).includes('spf') && pl['Haftada 1–2 akşam'].includes('maske'));
// Reading free text.
const r = t => JSON.parse(JSON.stringify(R.read(t)));
let m = r('Karma cildim var, siyah noktalar için rutin, 2.500 TL altı');
console.log(m); assert.strictEqual(m.track, 'cilt'); assert.strictEqual(m.cilt.skin, 'karma'); assert(m.cilt.pore); assert.strictEqual(m.budget, 2500);
m = r('Boyalı saçlarım için şampuan, krem ve maske'); assert.strictEqual(m.track, 'sac'); assert.strictEqual(m.sac.type, 'boyali');
m = r('Çiçeksi bir parfüm ve onunla katmanlanacak duş jeli'); assert.strictEqual(m.track, 'koku'); assert.strictEqual(m.koku.fam, 'ciceksi');
m = r('48 yaşındayım, kırışıklık için tam bakım'); assert.strictEqual(m.track, 'cilt'); assert.strictEqual(m.cilt.concern, 'yas'); assert.strictEqual(m.cilt.age, 48);
m = r('Kuru cildim var, 4 adımlı bir rutin istiyorum'); assert.strictEqual(m.cilt.level, 'haftalik');
m = r('3 bin altı, göz kremi de olsun'); assert.strictEqual(m.budget, 3000); assert(m.add.includes('goz'));
console.log('ok');
