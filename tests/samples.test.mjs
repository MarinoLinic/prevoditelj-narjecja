import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTranslator } from '../js/translator.js';
import { loadProfileData } from '../js/profile-data.js';
import { LANGUAGES } from '../js/profiles.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = (id) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${id}.json`), 'utf8'));
const languages = LANGUAGES.filter((id) => id !== 'standard');
const samples = data('samples');
const translator = createTranslator({ profiles: await loadProfileData(data) });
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

test('svih 20 primjera u 49 smjerova zadržava segmente, razmake redaka i interpunkciju', () => {
  for (const sample of samples) {
    for (const source of LANGUAGES) {
      const example = translator.translate(sample.text, 'standard', source);
      for (const target of LANGUAGES) {
        const label = `${sample.title} (${source} → ${target})`;
        const { text, segments } = translator.inspect(example, source, target);
        assert.equal(segments.map((segment) => segment.text).join(''), text, label);
        assert.equal(punctuation(text), punctuation(sample.text), label);
        assert.equal(text.match(/\r?\n/g)?.length, sample.text.match(/\r?\n/g)?.length, label);
      }
    }
  }
});
