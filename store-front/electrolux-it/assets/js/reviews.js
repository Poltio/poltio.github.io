/* "Owners like you": simulated owner feedback, filtered to buyers with this shopper's household size. */
(function (root) {
  const T = root.T;
  const MIN = 10; // fewer alike than this and we show every buyer instead

  function stats(p, a) {
    const all = (root.CATALOG.reviews || {})[p.id] || [];
    let rs = all, like = false;
    if (a && a.household) {
      const next = all.filter(r => r.household === a.household);
      if (next.length >= MIN) { rs = next; like = true; }
    }
    const n = f => rs.filter(f).length;
    return { rs, like, fits: n(r => r.fits), eco: n(r => r.eco), noise: n(r => r.noise) };
  }

  const WHO = { 1: T('homes of one or two', 'case di una o due persone'), 3: T('families of three or four', 'famiglie di tre o quattro persone'), 5: T('households of five or more', 'famiglie di cinque o più persone') };
  const TIP = {
    washer: T('Size the drum to your biggest wash, not your average one: duvets and sports kit decide it. Leave 2 cm around the machine.', 'Scegli il cestello in base al bucato più grande, non a quello medio: piumoni e capi sportivi fanno la differenza. Lascia 2 cm intorno alla macchina.'),
    washerdryer: T('A washer-dryer dries about half its wash load: run big washes in two drying cycles.', 'Una lavasciuga asciuga circa metà del carico di lavaggio: dividi i bucati grandi in due cicli di asciugatura.'),
    dryer: T('Heat pump dryers take a little longer per load but use far less electricity; clean the lint filter every cycle.', 'Le asciugatrici a pompa di calore impiegano un po’ di più ma consumano molto meno; pulisci il filtro a ogni ciclo.'),
    dishwasher: T('Run it full and on Eco: a full load uses less water than washing the same dishes by hand.', 'Avviala a pieno carico in Eco: consuma meno acqua che lavare gli stessi piatti a mano.'),
    fridge: T('Leave a few centimetres at the back and sides and check the door swing; measure the doorway too.', 'Lascia qualche centimetro dietro e ai lati e verifica l’apertura della porta; misura anche le porte di casa.'),
  };
  function render(el, p, a) {
    const s = stats(p, a);
    if (!s.rs.length) { el.innerHTML = ''; return; }
    const pct = x => Math.round((100 * x) / s.rs.length);
    const bar = (label, x, cls) => `<div class="fit__row"><span>${label}</span><span class="fit__bar"><i class="${cls}" style="width:${pct(x)}%"></i></span><b>${pct(x)}%</b></div>`;
    el.innerHTML = `<section class="pdp-sec fit" aria-labelledby="fit-t">
      <div class="pdp-sec__head"><h2 id="fit-t">${T('What owners like you say', 'Cosa dicono i proprietari come te')}</h2><span class="sim">${T('Simulated', 'Simulato')}</span></div>
      <p class="fit__lede">${T(`${s.rs.length} owners${s.like ? ` from <b>${WHO[a.household]}</b>` : ''} shared how it went:`, `${s.rs.length} proprietari${s.like ? ` di <b>${WHO[a.household]}</b>` : ''} raccontano com’è andata:`)}</p>
      ${bar(T('The size was right for us', 'La capacità era giusta per noi'), s.fits, 'ok')}${bar(T('Our bills stayed low', 'Le bollette sono rimaste basse'), s.eco, 'ok')}${bar(T('The noise bothered us', 'Il rumore ci ha dato fastidio'), s.noise, 'warn')}
      <p class="fit__tip">${root.Ui.esc(TIP[p.category])}</p>
    </section>`;
  }

  const Reviews = { stats, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = Reviews;
  else root.Reviews = Reviews;
})(typeof window !== 'undefined' ? window : globalThis);
