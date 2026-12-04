import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTranslator } from '../js/translator.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = (id) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${id}.json`), 'utf8'));
const languages = ['chakavian', 'dalmatian', 'kajkavian', 'serbian'];
const samples = data('samples');
const translator = createTranslator({
  chakavian: data('chakavian'),
  dalmatian: data('dalmatian'),
  grammar: { dalmatian: data('dalmatian-grammar') },
  profiles: Object.fromEntries(languages.slice(2).map((id) => [
    id, { entries: data(id), grammar: data(`${id}-grammar`) },
  ])),
});
const punctuation = (text) => [...text].filter((char) => /\p{P}/u.test(char)).join('');

test('datoteka sadrži 20 duljih primjera s naslovom i tekstom', () => {
  assert.equal(samples.length, 20);
  for (const sample of samples) {
    assert.ok(sample.title && sample.text);
    assert.ok(sample.text.length > 120, sample.title);
  }
});

test('svi primjeri imaju podudaranje u svakom profilu i čuvaju interpunkciju', () => {
  for (const sample of samples) {
    for (const target of languages) {
      const { text, changed } = translator.inspect(sample.text, 'standard', target);
      assert.ok(changed > 0, `${sample.title}: ${target}`);
      assert.equal(punctuation(text), punctuation(sample.text), `${sample.title}: ${target}`);
      assert.equal(punctuation(translator.translate(text, target, 'standard')), punctuation(sample.text));
    }
  }
});

test('uobičajene kvarnerske riječi biraju potvrđeni oblik umjesto užeg značenja', () => {
  const normal = (text) => translator.translate(text, 'standard', 'chakavian');
  assert.equal(normal('Vjetar, vrijeme, posuđe.'), 'Vetar, vrime, posuđe.');
  assert.equal(normal('Dati, zašto, doći.'), 'Dat, zač, prit.');
  assert.equal(translator.translate('Da, gren va kuću.', 'chakavian', 'standard'), 'Da, idem u kuću.');
});
