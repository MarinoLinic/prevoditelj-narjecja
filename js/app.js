import { createTranslator } from './translator.js';
import { ALPHABET_LABELS, transliterate, toLatin, getAlphabetEntries, getAlphabetDirection } from './alphabets.js';
import { PROFILES } from './profiles.js';
import { parseUrlState, serializeUrlState } from './url-state.js';

const $ = (id) => document.getElementById(id);
const ALPHABET_NOTES = {
  glagolitic: 'Preslovljavanje suvremenog teksta glagoljicom.',
  arebica: 'Transliteracija po uzoru na bosansku arebicu.',
};
const SCRIPT_TAGS = { latin: 'Latn', cyrillic: 'Cyrl', glagolitic: 'Glag', arebica: 'Arab' };
const SCRIPT_FONTS = {
  glagolitic: 'Noto Sans Glagolitic',
  arebica: 'Noto Naskh Arabic',
};
const TYPE_LABELS = {
  noun: 'imenica', verb: 'glagol', adjective: 'pridjev', adverb: 'prilog',
  pronoun: 'zamjenica', preposition: 'prijedlog', conjunction: 'veznik',
  particle: 'čestica', phrase: 'izraz', interjection: 'usklik', numeral: 'broj',
  auxiliary: 'pomoćni glagol', participle: 'glagolski pridjev',
};

const els = {
  sourceLang: $('source-lang'),
  sourceAlpha: $('source-alpha'),
  sourceText: $('source-text'),
  targetLang: $('target-lang'),
  targetAlpha: $('target-alpha'),
  targetText: $('target-text'),
  charCount: $('char-count'),
  clearBtn: $('clear-btn'),
  copyBtn: $('copy-btn'),
  swapBtn: $('swap-btn'),
  statusPrefix: $('status-prefix'),
  changedCount: $('changed-count'),
  statusSuffix: $('status-suffix'),
  highlightToggle: $('highlight-toggle'),
  alternativeBtn: $('alternative-btn'),
  retryBtn: $('retry-btn'),
  sampleSelect: $('sample-select'),
  fontWarning: $('font-warning'),
  themeToggle: $('theme-toggle'),
  dialog: $('info-dialog'),
  dialogTitle: $('dialog-title'),
  dialogNote: $('dialog-note'),
  dialogClose: $('dialog-close'),
  dialogSearch: $('dialog-search'),
  dialogSearchLabel: $('dialog-search-label'),
  dialogList: $('dialog-list'),
  dialogEmpty: $('dialog-empty'),
};

let translator = null;
let samples = [];
let highlightEnabled = false;
let alternativeOffset = 0;
let translationKey = '';
let dialogOpener = null;
let copyTimer = null;
let dialogTimer = null;
let modalRows = [];
let modalKind = 'language';
const fontLoads = new Map();
const infoButtons = [...document.querySelectorAll('.info-button')];

function populateSelects() {
  for (const select of [els.sourceLang, els.targetLang]) {
    const selected = select.value;
    select.replaceChildren(...Object.entries(PROFILES).map(([id, profile]) => new Option(profile.label, id)));
    select.value = selected;
  }
  for (const select of [els.sourceAlpha, els.targetAlpha]) {
    select.replaceChildren(...Object.entries(ALPHABET_LABELS).map(([id, label]) => new Option(label, id)));
  }
}

function updateInfoButtons() {
  for (const button of infoButtons) {
    const control = $(button.dataset.control);
    const kind = button.dataset.infoKind;
    const label = kind === 'language'
      ? PROFILES[control.value].label
      : ALPHABET_LABELS[control.value];
    button.setAttribute('aria-label', kind === 'language' ? `Otvori rječnik: ${label}` : `Otvori pregled pisma: ${label}`);
  }
}

function updateTextScripts() {
  for (const [field, language, alphabet] of [
    [els.sourceText, els.sourceLang.value, els.sourceAlpha.value],
    [els.targetText, els.targetLang.value, els.targetAlpha.value],
  ]) {
    field.dir = getAlphabetDirection(alphabet);
    field.lang = `${PROFILES[language].lang}-${SCRIPT_TAGS[alphabet]}`;
    field.dataset.alphabet = alphabet;
  }
}

function loadScriptFont(alphabet) {
  if (!fontLoads.has(alphabet)) {
    const sample = getAlphabetEntries(alphabet).map(({ target }) => target).join(' ');
    fontLoads.set(alphabet, document.fonts.load(`18px "${SCRIPT_FONTS[alphabet]}"`, sample)
      .then((fonts) => fonts.length > 0).catch(() => false));
  }
  return fontLoads.get(alphabet);
}

async function updateFontWarning() {
  if (!document.fonts) return;
  const selected = [els.sourceAlpha.value, els.targetAlpha.value];
  const scripts = [...new Set(selected)].filter((alphabet) => SCRIPT_FONTS[alphabet]);
  const loaded = await Promise.all(scripts.map(loadScriptFont));
  if (selected[0] !== els.sourceAlpha.value || selected[1] !== els.targetAlpha.value) return;
  const unavailable = scripts.filter((_, index) => !loaded[index]);
  els.fontWarning.textContent = unavailable.length
    ? `Pismo se možda neće ispravno prikazati: ${unavailable.map((id) => ALPHABET_LABELS[id]).join(', ')}.`
    : '';
  els.fontWarning.hidden = unavailable.length === 0;
}

function updateChangedStatus(count) {
  const singular = count % 10 === 1 && count % 100 !== 11;
  els.changedCount.hidden = false;
  els.statusSuffix.hidden = false;
  els.statusPrefix.textContent = singular ? 'Promijenjena' : 'Promijenjeno';
  els.changedCount.textContent = String(count);
  els.statusSuffix.textContent = singular ? 'riječ' : 'riječi';
  els.highlightToggle.hidden = count === 0;
  els.highlightToggle.setAttribute('aria-pressed', String(highlightEnabled));
}

function renderResult(segments) {
  els.targetText.replaceChildren();
  for (const segment of segments) {
    const rendered = transliterate(segment.text, 'latin', els.targetAlpha.value);
    if (highlightEnabled && segment.changed) {
      const mark = document.createElement('mark');
      mark.className = 'changed-word';
      mark.textContent = rendered;
      els.targetText.append(mark);
    } else {
      els.targetText.append(document.createTextNode(rendered));
    }
  }
}

function runTranslation() {
  updateTextScripts();
  updateInfoButtons();
  updateFontWarning();
  const length = [...els.sourceText.value].length;
  els.charCount.textContent = length % 10 === 1 && length % 100 !== 11 ? `${length} znak` : `${length} znakova`;
  if (!translator) return;
  const input = toLatin(els.sourceText.value, els.sourceAlpha.value);
  const key = JSON.stringify([input, els.sourceLang.value, els.targetLang.value]);
  if (key !== translationKey) alternativeOffset = 0;
  translationKey = key;
  const result = translator.inspect(input, els.sourceLang.value, els.targetLang.value, { alternativeOffset });
  renderResult(result.segments);
  updateChangedStatus(result.changed);
  els.alternativeBtn.hidden = !result.hasAlternatives;
  els.copyBtn.disabled = !result.text;
}

function swap() {
  const sourceLang = els.sourceLang.value;
  const sourceAlpha = els.sourceAlpha.value;
  els.sourceLang.value = els.targetLang.value;
  els.sourceAlpha.value = els.targetAlpha.value;
  els.targetLang.value = sourceLang;
  els.targetAlpha.value = sourceAlpha;
  els.sourceText.value = els.targetText.textContent;
  els.sampleSelect.value = '';
  updateHistory('pushState');
  runTranslation();
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark';
  els.themeToggle.setAttribute('aria-pressed', String(!dark));
  els.themeToggle.setAttribute('aria-label', dark ? 'Uključi svijetlu temu' : 'Uključi tamnu temu');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#08111a' : '#eef4f6');
}

function currentUrlState() {
  return {
    from: els.sourceLang.value,
    to: els.targetLang.value,
    fromAlphabet: els.sourceAlpha.value,
    toAlphabet: els.targetAlpha.value,
  };
}

function updateHistory(method, state = currentUrlState()) {
  const url = new URL(window.location.href);
  url.search = serializeUrlState(state);
  window.history[method](window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
}

function persistTheme(theme) {
  try {
    localStorage.setItem('prevoditelj-narjecja-theme', theme);
  } catch {
  }
}

function applyUrlState(state) {
  els.sourceLang.value = state.from;
  els.targetLang.value = state.to;
  els.sourceAlpha.value = state.fromAlphabet;
  els.targetAlpha.value = state.toAlphabet;
}

function resolveTheme(search) {
  const urlTheme = new URLSearchParams(search).get('theme');
  if (urlTheme === 'dark' || urlTheme === 'light') return urlTheme;
  try {
    const stored = localStorage.getItem('prevoditelj-narjecja-theme');
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
  }
  try {
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
  } catch {
  }
  return 'dark';
}

function initializeHighlightPreference() {
  try {
    highlightEnabled = localStorage.getItem('prevoditelj-narjecja-highlight') === 'true';
  } catch {
    highlightEnabled = false;
  }
}

function persistHighlightPreference() {
  try {
    localStorage.setItem('prevoditelj-narjecja-highlight', String(highlightEnabled));
  } catch {
  }
}

function initializeUrlState() {
  const state = parseUrlState(window.location.search);
  const theme = resolveTheme(window.location.search);
  applyTheme(theme);
  persistTheme(theme);
  applyUrlState(state);
  updateHistory('replaceState', state);
}

function restoreUrlState() {
  const state = parseUrlState(window.location.search);
  applyUrlState(state);
  updateHistory('replaceState', state);
  runTranslation();
}

function populateSamples() {
  for (const [index, sample] of samples.entries()) {
    els.sampleSelect.add(new Option(sample.title, String(index)));
  }
  els.sampleSelect.disabled = samples.length === 0;
}

function insertSample(index) {
  const sample = samples[index];
  if (!sample) return;
  const sourceLanguageChanged = els.sourceLang.value !== 'standard';
  els.sourceLang.value = 'standard';
  els.sourceText.value = transliterate(sample.text, 'latin', els.sourceAlpha.value);
  if (sourceLanguageChanged) updateHistory('pushState');
  runTranslation();
}

function appendLanguageRows(rows) {
  const fragment = document.createDocumentFragment();
  const isAlphabet = modalKind === 'alphabet';
  for (const row of rows) {
    const element = document.createElement('div');
    element.className = isAlphabet ? 'alphabet-row' : 'lexicon-row';
    const first = document.createElement('span');
    const second = document.createElement('span');
    first.textContent = isAlphabet || row.profile ? row.source : row.target;
    second.textContent = isAlphabet || row.profile ? row.target : row.source;
    second.className = isAlphabet ? 'alphabet-target' : 'lexicon-source';
    element.append(first, second);
    if (row.profile) {
      const badge = document.createElement('span');
      badge.className = 'profile-badge';
      badge.textContent = PROFILES[row.profile]?.label ?? row.profile;
      element.append(badge);
    }
    const details = [TYPE_LABELS[row.type], row.note !== row.source ? row.note : ''].filter(Boolean).join(' · ');
    if (details) {
      const description = document.createElement('small');
      description.className = 'lexicon-detail';
      description.textContent = details;
      element.append(description);
    }
    fragment.append(element);
  }
  els.dialogList.replaceChildren(fragment);
  els.dialogList.scrollTop = 0;
  els.dialogEmpty.hidden = rows.length > 0;
  els.dialogList.hidden = rows.length === 0;
}

function renderModalRows(query = '') {
  const needle = query.normalize('NFC').toLocaleLowerCase('hr').trim();
  appendLanguageRows(needle ? modalRows.filter(({ search }) => search.includes(needle)) : modalRows);
}

function openInfo(button) {
  if (!translator || els.dialog.open) return;
  dialogOpener = button;
  modalKind = button.dataset.infoKind;
  els.dialogList.classList.toggle('alphabet-list', modalKind === 'alphabet');
  els.dialogSearch.hidden = modalKind !== 'language';
  els.dialogSearchLabel.hidden = modalKind !== 'language';
  let rows;
  let note;
  delete els.dialogList.dataset.alphabet;
  if (modalKind === 'language') {
    const language = $(button.dataset.control).value;
    els.dialogTitle.textContent = PROFILES[language].label;
    note = PROFILES[language].note;
    rows = translator.getLexicon(language);
  } else {
    const alphabet = $(button.dataset.control).value;
    els.dialogTitle.textContent = ALPHABET_LABELS[alphabet];
    els.dialogList.dataset.alphabet = alphabet;
    note = ALPHABET_NOTES[alphabet];
    rows = getAlphabetEntries(alphabet);
  }
  els.dialogNote.textContent = note ?? '';
  els.dialogNote.hidden = !note;
  modalRows = rows.map((row) => ({
    ...row,
    search: [row.source, row.target, row.note, TYPE_LABELS[row.type], PROFILES[row.profile]?.label ?? row.profile]
      .filter(Boolean).join(' ').normalize('NFC').toLocaleLowerCase('hr'),
  }));
  els.dialogSearch.value = '';
  renderModalRows();
  els.dialog.showModal();
  if (modalKind === 'language') els.dialogSearch.focus();
  else els.dialogList.focus();
}

function closeDialog() {
  if (!els.dialog.open || els.dialog.classList.contains('is-closing')) return;
  els.dialog.classList.add('is-closing');
  clearTimeout(dialogTimer);
  dialogTimer = setTimeout(() => {
    els.dialog.close();
    els.dialog.classList.remove('is-closing');
    dialogOpener?.focus();
    dialogOpener = null;
  }, 130);
}

function showCopyStatus(copied) {
  clearTimeout(copyTimer);
  els.copyBtn.textContent = copied ? 'Kopirano' : 'Kopiranje nije uspjelo';
  copyTimer = setTimeout(() => {
    els.copyBtn.textContent = 'Kopiraj';
  }, 1200);
}

async function copyResult() {
  const text = els.targetText.textContent;
  try {
    await navigator.clipboard.writeText(text);
    showCopyStatus(true);
  } catch {
    const temporary = document.createElement('textarea');
    temporary.value = text;
    temporary.setAttribute('readonly', '');
    temporary.style.position = 'fixed';
    temporary.style.opacity = '0';
    document.body.append(temporary);
    temporary.select();
    try {
      showCopyStatus(document.execCommand('copy'));
    } catch {
      showCopyStatus(false);
    } finally {
      temporary.remove();
      els.copyBtn.focus();
    }
  }
}

els.sourceText.addEventListener('input', () => {
  els.sampleSelect.value = '';
  runTranslation();
});
for (const select of [els.sourceLang, els.sourceAlpha, els.targetLang, els.targetAlpha]) {
  select.addEventListener('change', () => {
    updateHistory('pushState');
    runTranslation();
  });
}
els.swapBtn.addEventListener('click', swap);
els.clearBtn.addEventListener('click', () => {
  els.sourceText.value = '';
  els.sampleSelect.value = '';
  runTranslation();
  els.sourceText.focus();
});
els.copyBtn.addEventListener('click', copyResult);
els.highlightToggle.addEventListener('click', () => {
  highlightEnabled = !highlightEnabled;
  persistHighlightPreference();
  runTranslation();
});
els.alternativeBtn.addEventListener('click', () => {
  alternativeOffset += 1;
  runTranslation();
});
els.sampleSelect.addEventListener('change', () => {
  if (els.sampleSelect.value !== '') insertSample(Number(els.sampleSelect.value));
});
els.themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  persistTheme(next);
});
for (const button of infoButtons) {
  button.disabled = true;
  button.addEventListener('click', () => openInfo(button));
}
els.dialogClose.addEventListener('click', closeDialog);
els.dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeDialog();
});
els.dialog.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeDialog();
  }
});
els.dialog.addEventListener('click', (event) => {
  if (event.target === els.dialog) closeDialog();
});
els.dialogSearch.addEventListener('input', () => renderModalRows(els.dialogSearch.value));
els.dialog.addEventListener('close', () => {
  clearTimeout(dialogTimer);
  els.dialog.classList.remove('is-closing');
  dialogOpener?.focus();
  dialogOpener = null;
});

async function loadData(name) {
  const response = await fetch(`data/${name}.json`);
  if (!response.ok) throw new Error(`data/${name}.json (${response.status})`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error(`data/${name}.json`);
  return rows;
}

async function initializeDictionaries() {
  els.statusPrefix.textContent = 'Učitavanje rječnika…';
  els.retryBtn.hidden = true;
  try {
    const [chakavian, dalmatian, splitGrammar, kajkavian, kajkavianGrammar, serbian, serbianGrammar] = await Promise.all([
      loadData('chakavian'),
      loadData('dalmatian'),
      loadData('dalmatian-grammar'),
      loadData('kajkavian'),
      loadData('kajkavian-grammar'),
      loadData('serbian'),
      loadData('serbian-grammar'),
    ]);
    translator = createTranslator({
      chakavian,
      dalmatian,
      grammar: { dalmatian: splitGrammar },
      profiles: {
        kajkavian: { label: PROFILES.kajkavian.label, entries: kajkavian, grammar: kajkavianGrammar },
        serbian: { label: PROFILES.serbian.label, entries: serbian, grammar: serbianGrammar },
      },
    });
    for (const button of infoButtons) button.disabled = false;
    els.swapBtn.disabled = false;
    runTranslation();
  } catch (error) {
    console.error('Učitavanje rječnika nije uspjelo.', error);
    els.statusPrefix.textContent = 'Rječnici se nisu učitali.';
    els.retryBtn.hidden = false;
  }
}

populateSelects();
initializeHighlightPreference();
initializeUrlState();
window.addEventListener('popstate', restoreUrlState);
els.retryBtn.addEventListener('click', initializeDictionaries);
runTranslation();
initializeDictionaries();
loadData('samples').then((loaded) => {
  samples = loaded;
  populateSamples();
}).catch(() => {
  els.sampleSelect.options[0].textContent = 'Primjeri nisu dostupni';
});
