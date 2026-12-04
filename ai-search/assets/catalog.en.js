// English demo catalog for the Poltio AI search prototype. Brands, products and prices are fictional.
// Internal keys (supurge, hali, sarjli…) match catalog.js so app.en.js mirrors app.js; only labels differ.
window.CATALOG = {
  products: [
    // Vacuums: these have a guided flow (FLOW below)
    { id: 'r20', cat: 'supurge', type: 'robot', brand: 'Aurix', name: 'Aurix R20 Omni Robot Vacuum', price: 449, rating: 4.7, floors: ['parke', 'seramik'], pet: true, quiet: false, big: true, db: 62, power: '180 min battery', exact: /\br ?20\b/, color: '#d46fde', blurb: 'Mapping robot with a mop-washing dock.' },
    { id: 'r10', cat: 'supurge', type: 'robot', brand: 'Aurix', name: 'Aurix R10 Robot Vacuum', price: 299, rating: 4.3, floors: ['parke', 'seramik'], pet: false, quiet: true, big: false, db: 55, power: '120 min battery', exact: /\br ?10\b/, color: '#ff6a4e', blurb: 'Quiet, compact robot for small homes.' },
    { id: 's7', cat: 'supurge', type: 'robot', brand: 'Vortek', name: 'Vortek S7 Max Robot Vacuum', price: 499, rating: 4.6, floors: ['hali', 'parke'], pet: true, quiet: false, big: true, db: 65, power: '200 min battery', exact: /\bs ?7\b/, color: '#ffc000', blurb: 'Boosts suction on carpet and empties itself.' },
    { id: 'x60', cat: 'supurge', type: 'robot', brand: 'Nova', name: 'Nova X60 Ultra Robot Vacuum', price: 949, rating: 4.9, floors: ['hali', 'parke', 'seramik'], pet: true, quiet: true, big: true, db: 52, power: '240 min battery', exact: /\bx ?60\b/, color: '#039fee', blurb: 'Top of the range: every floor, fully automatic.' },
    { id: 'v8', cat: 'supurge', type: 'sarjli', brand: 'Kleen', name: 'Kleen V8 Pet Cordless Stick Vacuum', price: 399, rating: 4.5, floors: ['hali', 'parke'], pet: true, quiet: false, big: false, db: 74, power: '45 min battery', exact: /\bv ?8\b/, color: '#d46fde', blurb: 'Detachable handheld for sofas and the car.' },
    { id: 'v12', cat: 'supurge', type: 'sarjli', brand: 'Kleen', name: 'Kleen V12 Slim Cordless Stick Vacuum', price: 549, rating: 4.8, floors: ['hali', 'parke', 'seramik'], pet: true, quiet: true, big: true, db: 68, power: '60 min battery', exact: /\bv ?12\b/, color: '#039fee', blurb: 'Light stick vacuum with a dust-revealing laser.' },
    { id: 'aqua', cat: 'supurge', type: 'sarjli', brand: 'Silva', name: 'Silva Aqua 3-in-1 Wet & Dry Vacuum', price: 329, rating: 4.2, floors: ['parke', 'seramik'], pet: false, quiet: true, big: false, db: 70, power: '35 min battery', exact: /silva aqua/, color: '#ffc000', blurb: 'Vacuums, mops and dries hard floors.' },
    { id: 'lite', cat: 'supurge', type: 'sarjli', brand: 'Nova', name: 'Nova Stick Lite Cordless Vacuum', price: 199, rating: 4.0, floors: ['parke', 'seramik'], pet: false, quiet: true, big: false, db: 69, power: '30 min battery', exact: /stick lite/, color: '#ff6a4e', blurb: 'Light and affordable for quick daily cleans.' },
    { id: 'cyclone', cat: 'supurge', type: 'kablolu', brand: 'Vortek', name: 'Vortek PowerCyclone Corded Vacuum', price: 169, rating: 4.4, floors: ['hali', 'parke'], pet: true, quiet: false, big: true, db: 79, power: '2,000 W', exact: /powercyclone/, color: '#039fee', blurb: 'Bagless classic with strong suction.' },
    { id: 'silence', cat: 'supurge', type: 'kablolu', brand: 'Silva', name: 'Silva Silence 900 Corded Vacuum', price: 219, rating: 4.6, floors: ['hali', 'parke', 'seramik'], pet: false, quiet: true, big: true, db: 59, power: '900 W', exact: /silence ?900/, color: '#d46fde', blurb: 'One of the quietest in its class, for every floor.' },
    { id: 'turbo', cat: 'supurge', type: 'kablolu', brand: 'Aurix', name: 'Aurix TurboPet Corded Vacuum', price: 269, rating: 4.5, floors: ['hali'], pet: true, quiet: false, big: true, db: 77, power: '2,200 W', exact: /turbopet/, color: '#ffc000', blurb: 'Turbo brush built for carpet and pet hair.' },
    { id: 'compact', cat: 'supurge', type: 'kablolu', brand: 'Kleen', name: 'Kleen Compact Bagged Vacuum', price: 119, rating: 4.1, floors: ['parke', 'seramik'], pet: false, quiet: true, big: false, db: 66, power: '750 W', exact: /kleen compact/, color: '#ff6a4e', blurb: 'Compact and economical for small homes.' },

    // Headphones: no guided flow, so they go through hybrid catalog search
    { id: 'q30', cat: 'kulaklik', form: 'ustu', brand: 'Sonix', name: 'Sonix Q30 ANC Over-Ear Headphones', price: 129, rating: 4.6, feats: ['anc', 'ustu'], power: '50 h', exact: /\bq ?30\b/, color: '#039fee', tags: 'wireless bluetooth noise cancelling anc over-ear headphones travel flight', blurb: 'Foldable travel headphones with long battery life.' },
    { id: 'budspro', cat: 'kulaklik', form: 'ici', brand: 'Sonix', name: 'Sonix Buds Pro In-Ear Earbuds', price: 99, rating: 4.5, feats: ['anc', 'ici'], power: '30 h', exact: /buds pro/, color: '#d46fde', tags: 'wireless bluetooth noise cancelling anc in-ear earbuds true wireless', blurb: 'Strong noise cancelling in a tiny case.' },
    { id: 'sport', cat: 'kulaklik', form: 'ici', brand: 'Bassline', name: 'Bassline Sport Wireless Earbuds', price: 49, rating: 4.3, feats: ['spor', 'ici'], power: '24 h', exact: /bassline sport/, color: '#ffc000', tags: 'wireless bluetooth sport running waterproof sweat in-ear earbuds', blurb: 'IPX7 waterproof sport model with ear hooks.' },
    { id: 'studio', cat: 'kulaklik', form: 'ustu', brand: 'Aurix', name: 'Aurix Studio Over-Ear Headphones', price: 249, rating: 4.8, feats: ['anc', 'ustu'], power: '40 h', exact: /aurix studio/, color: '#ff6a4e', tags: 'wireless bluetooth noise cancelling anc over-ear headphones hi-res music', blurb: 'Hi-Res sound and premium noise cancelling.' },
    { id: 'kids', cat: 'kulaklik', form: 'ustu', brand: 'Kleen', name: 'Kleen Kids Headphones', price: 29, rating: 4.4, feats: ['cocuk', 'ustu'], power: '20 h', exact: /kleen kids/, color: '#d46fde', tags: 'wireless bluetooth kids children volume limit headphones', blurb: 'Flexible kids headphones with an 85 dB limiter.' },
    { id: 'air', cat: 'kulaklik', form: 'ici', brand: 'Bassline', name: 'Bassline Air Wireless Earbuds', price: 69, rating: 4.2, feats: ['ici'], power: '28 h', exact: /bassline air/, color: '#039fee', tags: 'wireless bluetooth in-ear earbuds everyday', blurb: 'Light and affordable for everyday use.' },
  ],

  // The guided flow for vacuums: the same questions the Poltio widget asks
  flow: {
    id: 'supurge',
    questions: [
      { key: 'type', text: 'What kind of vacuum do you have in mind?', answers: [
        { v: 'robot', l: 'Robot', icon: 'robot' }, { v: 'sarjli', l: 'Cordless stick', icon: 'stick' },
        { v: 'kablolu', l: 'Corded', icon: 'canister' }, { v: 'any', l: 'Not sure', icon: 'q' } ] },
      { key: 'floor', text: 'What floors do you mostly have?', answers: [
        { v: 'hali', l: 'Carpet', icon: 'rug' }, { v: 'parke', l: 'Hardwood', icon: 'planks' },
        { v: 'seramik', l: 'Tile', icon: 'tiles' }, { v: 'karisik', l: 'Mixed', icon: 'mix' } ] },
      { key: 'pet', text: 'Do you have a furry friend who sheds?', answers: [
        { v: true, l: 'Yes', icon: 'paw' }, { v: false, l: 'No', icon: 'nopaw' } ] },
      { key: 'budget', text: "What's your budget?", answers: [
        { v: 250, l: 'Under $250', big: '$250' }, { v: 500, l: 'Under $500', big: '$500' },
        { v: 800, l: 'Under $800', big: '$800' }, { v: 'any', l: "Doesn't matter", big: '∞' } ] },
    ],
  },
};
