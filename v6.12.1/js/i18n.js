// Localize presentation only. Saved games, identifiers and simulation comparisons
// keep the same values in either language, including older Russian save slots.
(function (WW) {
  const catalog = WW.english;
  const escapeRegex = value => value.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&');
  const build = () => { const entries = Object.keys(catalog).sort((left, right) => right.length - left.length); return new RegExp('(?<![а-яё])(?:' + entries.map(escapeRegex).join('|') + ')(?![а-яё])', 'giu'); };
  let terms;
  // v6.9.3: словарь пересобирается, когда модуль, загруженный позже переводчика, добавляет свои строки (add)
  function rebuild() { terms = build(); cache.clear(); }
  const attributes = ['title', 'placeholder', 'aria-label', 'alt'];
  const originals = new WeakMap();
  const cache = new Map();
  const storageKey = 'ww_release_v45m_language';
  let language = 'ru';
  let preferred;
  try { preferred = localStorage.getItem(storageKey); } catch {}
  if (!['ru', 'en'].includes(preferred)) preferred = 'en';

  function english(source) {
    if (!/[а-яё]/i.test(source)) return source;
    if (cache.has(source)) return cache.get(source);
    const prepared = source.replace(/(\d+(?:[.,]\d+)?) с(?=\s*(?:$|[·.,)→]))/giu, '$1 s')
      .replace(/(\d+)-е место из (\d+)/giu, 'place $1 of $2')
      .replace(/(\d+)-е место/giu, 'place $1')
      .replace(/Заявка на (\d+)-й этап принята/giu, 'Entry accepted for round $1')
      .replace(/(\d+) из (\d+)/giu, '$1 of $2').replace(/(\d+) л\.\s?с\./giu, '$1 hp');   // v6.1
    const result = prepared.replace(terms, term => {
      const value = catalog[term.toLowerCase()];
      if (term.length > 1 && term === term.toUpperCase() && /[а-яё]{2}/i.test(term)) return value.toUpperCase();
      // v5.0: регистр первой буквы берём из оригинала (новые строки хранятся со строчной)
      if (/^\p{Lu}/u.test(term) && /^[a-z]/.test(value)) return value[0].toUpperCase() + value.slice(1);
      // v6.1: русское слово со строчной — и по-английски со строчной (кроме имён и аббревиатур)
      if (/^\p{Ll}/u.test(term) && /^[A-Z][a-z]/.test(value) && !/^(I|I'|Pops|Halford|Corvan|Tomiya|Nisora|Big|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|English|Russian|Georgia|America|Detroit|Texas)\b/.test(value)) return value[0].toLowerCase() + value.slice(1);
      return value;
    }).replace(/(^|[.!?]\s+|\n)([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/«/g, '“').replace(/»/g, '”');   // v6.1: начало предложения — с заглавной
    if (cache.size >= 4096) cache.clear();
    cache.set(source, result);
    return result;
  }

  function text(value) {
    return language === 'en' && typeof value === 'string' ? english(value) : value;
  }

  function update(node, attribute) {
    const current = attribute ? node.getAttribute(attribute) : node.data;
    if (current === null) return;
    const record = originals.get(node);
    const old = record && record.get(attribute);
    const source = old && old.output === current ? old.source : current;
    const output = text(source);
    if (output !== source) {
      const saved = record || new Map();
      saved.set(attribute, { source, output });
      originals.set(node, saved);
    } else if (record) record.delete(attribute);
    if (current === output) return;
    if (attribute) node.setAttribute(attribute, output);
    else node.data = output;
  }

  const skip = 'script, style, textarea, [translate="no"]';
  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement && !node.parentElement.closest(skip)) update(node, null);
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'TEXTAREA') { if (node.hasAttribute('placeholder')) update(node, 'placeholder'); return; }
    if (node.nodeType !== Node.ELEMENT_NODE || node.closest(skip)) return;
    for (const name of attributes) if (node.hasAttribute(name)) update(node, name);
    for (const child of node.childNodes) visit(child);
  }

  const observer = new MutationObserver(records => {
    for (const change of records) {
      if (!change.target.isConnected) continue;
      if (change.type === 'attributes') {
        if (!change.target.closest(skip)) update(change.target, change.attributeName);
      } else if (change.type === 'characterData') visit(change.target);
      else for (const node of change.addedNodes) if (node.isConnected) visit(node);
    }
  });

  function select(next) {
    if (next !== 'en' && next !== 'ru') return;
    observer.disconnect();
    language = preferred = next;
    try { localStorage.setItem(storageKey, next); } catch {}
    document.documentElement.lang = next;
    visit(document.body);
    if (next === 'en') observer.observe(document.body, {
      subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: attributes
    });
  }

  function controls(action) {
    const active = action === 'chooseLanguage' ? preferred : language;
    return '<div class="row" translate="no">' +
      [['en', 'EN · English'], ['ru', 'RU · Русский']].map(([code, label]) =>
        '<button type="button" lang="' + code + '" class="btn' + (code === active ? ' pri' : '') +
        '" data-a="' + action + '" data-lang="' + code + '"' +
        (action === 'changeLanguage' ? ' aria-pressed="' + (code === active) + '"' : '') +
        '>' + label + '</button>').join('') + '</div>';
  }

  rebuild();
  function add(map) { Object.assign(catalog, map); rebuild(); }
  function apply(node) { if (language === 'en') visit(node); }

  WW.I18n = { add, apply, text, select, controls, get language() { return language; }, get preferred() { return preferred; } };
})(globalThis.WW);
