import { readFile } from 'node:fs/promises';
import { buildMorphology } from '../js/morphology.js';
import { loadProfileData } from '../js/profile-data.js';
import { createTranslator } from '../js/translator.js';

const read = async (id) => JSON.parse(await readFile(new URL(`../data/${id}.json`, import.meta.url), 'utf8'));
const profiles = await loadProfileData(read);
const translator = createTranslator({ profiles });
const prepositions = { gen: 'bez', dat: 'prema', acc: 'kroz', loc: 'o', ins: 's' };
const results = [];

for (const [id, { entries, grammar }] of Object.entries(profiles)) {
  for (const from of ['standard', 'dialect']) {
    const to = from === 'standard' ? 'dialect' : 'standard';
    const source = from === 'standard' ? from : id;
    const target = to === 'standard' ? to : id;
    let checked = 0;
    let errors = 0;
    for (const [word, senses] of buildMorphology(grammar, entries, from, to)) {
      for (const [grammaticalCase, prefix] of Object.entries(prepositions)) {
        const matching = senses.filter(({ type, slot }) => type === 'noun' && slot.startsWith(grammaticalCase + '_'));
        if (!matching.length || new Set(matching.map(({ targetLemma }) => targetLemma)).size > 1) continue;
        // "s" and "z" also govern the genitive in the sense of "off/about".
        if (grammaticalCase === 'ins' && senses.some(({ slot }) => slot.startsWith('gen_'))) continue;
        const preposition = grammaticalCase === 'ins' && source !== 'standard' ? 'z' : prefix;
        const input = preposition + ' ' + word;
        const actual = translator.translate(input, source, target).split(' ').at(-1);
        const expected = new Set(matching.flatMap(({ targets }) => targets));
        checked += 1;
        if (expected.has(actual)) continue;
        errors += 1;
        console.error(`${source} → ${target} | ${input} | ${actual} ≠ ${[...expected].join(' / ')}`);
      }
    }
    results.push({ source, target, checked, errors });
  }
}

console.table(results);
const totals = results.reduce(({ checked, errors }, row) => ({
  checked: checked + row.checked,
  errors: errors + row.errors,
}), { checked: 0, errors: 0 });
console.log(`${totals.checked} provjera, ${totals.errors} odstupanja.`);
if (totals.errors || results.some(({ checked }) => !checked)) process.exitCode = 1;
