/* One question, rendered as a hero slide, grid card, inline block or in the profile sheet. */
(function (root) {
  const { esc } = root.Ui;
  const T = root.T;

  /**
   * render(container, question, currentValue, onAnswer, opts)
   * opts: { variant: 'hero'|'card'|'inline'|'chip', sub?: string, onSkip?: fn, onBack?: fn, step?: string }
   */
  function render(container, q, current, onAnswer, opts = {}) {
    const variant = opts.variant || 'inline';
    // Multi questions keep a local selection; "Done" (or every tap, for filter chips) reports it as "a,b".
    const sel = new Set(q.multi && current ? String(current).split(',') : []);
    const on = k => (q.multi ? sel.has(k) : k === current);
    const answers = q.answers.map(a => {
      const visual = q.type === 'chips' ? '' :
        `<span class="ans__visual" style="background:${esc(a.visual)}"></span>`;
      return `<button type="button" class="ans" data-ans="${esc(a.key)}" aria-pressed="${on(a.key)}">
        ${visual}<span class="ans__text"><span class="ans__title">${esc(a.title)}</span>${a.hint ? `<span class="ans__hint">${esc(a.hint)}</span>` : ''}</span>
      </button>`;
    }).join('');
    const back = opts.onBack ? '<button type="button" class="link-btn q__back" data-back>' + T('← Back', '← Indietro') + '</button>' : '';
    container.innerHTML = `<div class="q q--${variant}" role="group" aria-labelledby="q-${q.key}-${variant}">
      ${opts.step ? `<div class="eyebrow">${esc(opts.step)}</div>` : ''}
      <h3 class="q__title" id="q-${q.key}-${variant}">${esc(q.title)}</h3>
      ${opts.sub || q.sub ? `<p class="q__sub">${esc(opts.sub || q.sub)}</p>` : ''}
      <div class="q__answers q__answers--${q.type}">${answers}</div>
      ${q.multi && variant !== 'chip' ? `<div class="q__foot">${back}<button type="button" class="btn btn--primary" data-done>${T('Done', 'Fatto')}</button>${opts.onSkip ? `<button type="button" class="link-btn" data-skip>${T('Skip →', 'Salta →')}</button>` : ''}</div>`
        : opts.onSkip || opts.onBack ? `<div class="q__foot">${back || '<span></span>'}${opts.onSkip ? `<button type="button" class="link-btn" data-skip>${T('Skip →', 'Salta →')}</button>` : ''}</div>` : ''}
    </div>`;
    const backBtn = container.querySelector('[data-back]');
    if (backBtn) backBtn.addEventListener('click', opts.onBack);
    const joined = () => [...sel].sort().join(',');
    container.querySelectorAll('[data-ans]').forEach(b => b.addEventListener('click', () => {
      if (!q.multi) return onAnswer(b.dataset.ans);
      sel.has(b.dataset.ans) ? sel.delete(b.dataset.ans) : sel.add(b.dataset.ans);
      b.setAttribute('aria-pressed', sel.has(b.dataset.ans));
      if (variant === 'chip') onAnswer(joined());
    }));
    const done = container.querySelector('[data-done]');
    if (done) done.addEventListener('click', () => onAnswer(joined()));
    const skip = container.querySelector('[data-skip]');
    if (skip) skip.addEventListener('click', opts.onSkip);
  }

  root.Question = { render };
})(window);
