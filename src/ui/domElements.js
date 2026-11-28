const qs = (selector) => document.querySelector(selector);

export const queryStageDom = () => ({
    stage: qs('#stage'),
    search: qs('#search'),
    results: qs('#results'),
    saved: qs('#saved'),
    shelfBtn: qs('#shelf'),
    counter: qs('#counter'),
    panel: qs('.panel'),
    closeBtn: qs('.close'),
    nav: qs('.nav'),
    cta: qs('.cta'),
    chips: qs('.chips'),
    hero: qs('.hero'),
    miniBtn: qs('.mini'),
    miniImg: qs('#miniImg'),
    tip: qs('#tip'),
    toast: qs('#toast'),
    layoutBtns: document.querySelectorAll('[data-layout]'),
    getAddButton: () => qs('#add')
});
