/* "Skiers like you": simulated owner feedback, filtered to buyers like this shopper
   (same level where level matters, otherwise the same budget segment). */
(function (root) {
  const MIN = 10; // fewer alike than this and we show every buyer instead

  function stats(p, a) {
    a = root.Match.forCat(a, p.category);
    const all = (root.CATALOG.reviews || {})[p.id] || [];
    const keys = root.Match.keysFor(p.category);
    let rs = all, like = null;
    if (a && a.level && keys.includes('level') && (p.tags.level || []).length) {
      const next = all.filter(r => r.level === a.level);
      if (next.length >= MIN) { rs = next; like = 'level'; }
    } else if (a && a.budget && a.budget !== 'any') {
      const want = a.budget === 'mid' ? 'mid' : a.budget;
      const next = all.filter(r => r.seg === want);
      if (next.length >= MIN) { rs = next; like = 'budget'; }
    }
    const n = f => rs.filter(f).length;
    return { rs, like, fits: n(r => r.fits), value: n(r => r.value), issue: n(r => r.issue) };
  }

  const LVL = { beg: T('beginners', 'principianti'), int: T('intermediate skiers', 'sciatori intermedi'), exp: T('advanced and expert skiers', 'sciatori avanzati ed esperti') };
  const SEG = { eco: T('shoppers on a budget', 'chi cerca un prezzo contenuto'), mid: T('mid-range shoppers', 'chi acquista nella fascia media'), top: T('shoppers who want the best', 'chi vuole il top') };
  const ISSUE = {
    ski: T('Took a few days to get used to', 'Ci ho messo qualche giorno ad abituarmi'), skiboot: T('Needed a fitting at the shop', 'Ho dovuto farli adattare in negozio'),
    helmet: T('Runs a little small', 'Veste un po’ piccolo'), goggle: T('Fogs up on very cold days', 'Si appanna nei giorni molto freddi'),
    snowboard: T('Stiffer than I expected', 'Più rigida di quanto pensassi'), sbgear: T('Took time to set up', 'Regolazione un po’ lunga'),
    nordic: T('Needed a proper wax / skin care', 'Richiede cura della sciolina / delle pelli'), nordicboot: T('Snug at first', 'All’inizio un po’ stretti'),
    jacket: T('Sleeves run a little long', 'Maniche un po’ lunghe'), pants: T('Runs a little long', 'Gamba un po’ lunga'), midlayer: T('Sizing runs small', 'Vestibilità un po’ piccola'),
    shoes: T('Needed a few days to break in', 'Servono alcuni giorni per adattarle'), bike: T('Needed a set-up at a dealer', 'Ha richiesto una messa a punto dal rivenditore'),
    gloves: T('Fingers run a little short', 'Dita un po’ corte'), hats: T('Snug fit', 'Calzata aderente'), bags: T('Smaller than it looks', 'Più piccola di quanto sembri'),
  };
  const TIP = {
    ski: T('For carving on piste, pick a length around your height minus 5–10 cm; for powder, a little longer.', 'Per il carving in pista scegli una lunghezza pari alla tua altezza meno 5–10 cm; per la neve fresca un po’ più lunghi.'),
    skiboot: T('Measure your foot in mm (mondopoint) and its width: the last (LV, MV, HV) matters as much as the flex.', 'Misura il piede in mm (mondopoint) e la larghezza: la calzata (LV, MV, HV) conta quanto il flex.'),
    helmet: T('Measure your head circumference above the eyebrows; try it with your goggles on.', 'Misura la circonferenza della testa sopra le sopracciglia e prova il casco con la maschera.'),
    goggle: T('Check helmet compatibility, and keep a lighter lens for cloudy days.', 'Verifica la compatibilità con il casco e tieni una lente chiara per le giornate nuvolose.'),
    snowboard: T('Pick the width from your boot size: from 28 cm (EU 44+) choose a Wide board.', 'Scegli la larghezza in base allo scarpone: da 28 cm (EU 44+) prendi una tavola Wide.'),
    sbgear: T('Bindings and boots should match in size; try boots with your riding socks.', 'Attacchi e scarponi devono corrispondere in taglia; prova gli scarponi con le calze da snowboard.'),
    nordic: T('Ski length and stiffness depend on your weight: check the chart for your technique.', 'Lunghezza e rigidità degli sci dipendono dal peso: controlla la tabella della tua tecnica.'),
    nordicboot: T('Make sure the boot sole matches your bindings (Turnamic / NNN).', 'Verifica che la suola sia compatibile con gli attacchi (Turnamic / NNN).'),
    jacket: T('Layer: base + mid + shell keeps you dry when you work hard and warm when you stop.', 'Vestiti a strati: base + intermedio + guscio ti tengono asciutto quando spingi e caldo quando ti fermi.'),
    pants: T('Check the inside leg: ski pants should cover the top of your boots.', 'Controlla l’interno gamba: i pantaloni da sci devono coprire il gambetto dello scarpone.'),
    midlayer: T('Merino and fleece stay warm when damp; cotton does not.', 'Merino e pile scaldano anche se umidi; il cotone no.'),
    shoes: T('Try trail and hiking shoes at the end of the day, when your feet are larger.', 'Prova le scarpe da trail e trekking a fine giornata, quando il piede è più grande.'),
    bike: T('Choose the frame size by your height and ride it with the dealer’s set-up.', 'Scegli la taglia del telaio in base alla tua altezza e falla regolare dal rivenditore.'),
    gloves: T('Mittens are warmer, gloves give more grip on the poles.', 'Le muffole sono più calde, i guanti danno più presa sui bastoncini.'),
    hats: T('A thin beanie fits under a helmet; save the pompom for après-ski.', 'Un berretto sottile va sotto il casco; il pon pon tienilo per il doposci.'),
    bags: T('Check the bag length against your longest skis.', 'Verifica che la lunghezza della sacca sia adatta agli sci più lunghi.'),
  };
  function render(el, p, a) {
    a = root.Match.forCat(a, p.category);
    const s = stats(p, a);
    if (!s.rs.length) { el.innerHTML = ''; return; }
    const pct = x => Math.round((100 * x) / s.rs.length);
    const bar = (label, x, cls) => `<div class="fit__row"><span>${label}</span><span class="fit__bar"><i class="${cls}" style="width:${pct(x)}%"></i></span><b>${pct(x)}%</b></div>`;
    const who = s.like === 'level' ? LVL[a.level] : s.like === 'budget' ? SEG[a.budget] : '';
    el.innerHTML = `<section class="pdp-sec fit" aria-labelledby="fit-t">
      <div class="pdp-sec__head"><h2 id="fit-t">${T('What do skiers like you say?', 'Cosa dicono gli sciatori come te?')}</h2><span class="sim">${T('Simulated', 'Simulazione')}</span></div>
      <p class="fit__lede">${who ? T(`<b>${s.rs.length} ${who}</b> shared their experience:`, `<b>${s.rs.length} ${who}</b> hanno condiviso la loro esperienza:`) : T(`${s.rs.length} buyers shared their experience:`, `${s.rs.length} acquirenti hanno condiviso la loro esperienza:`)}</p>
      ${bar(T('Met my expectations', 'Ha soddisfatto le aspettative'), s.fits, 'ok')}${bar(T('Worth the price', 'Vale il prezzo'), s.value, 'ok')}${bar(ISSUE[p.category], s.issue, 'warn')}
      <p class="fit__tip"><b>${T('Expert tip', 'Il consiglio dell’esperto')}:</b> ${root.Ui.esc(TIP[p.category])}</p>
    </section>`;
  }

  const Reviews = { stats, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = Reviews;
  else root.Reviews = Reviews;
})(typeof window !== 'undefined' ? window : globalThis);
