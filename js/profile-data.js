import { CHAKAVIAN_GRAMMAR } from './chakavian-grammar.js';
import { LANGUAGES, PROFILES } from './profiles.js';

export async function loadProfileData(readData) {
  const regional = LANGUAGES.filter((id) => id !== 'standard');
  const profiles = await Promise.all(regional.map(async (id) => {
    const [entries, grammar] = await Promise.all([
      readData(id),
      id === 'chakavian' ? CHAKAVIAN_GRAMMAR : readData(`${id}-grammar`),
    ]);
    return [id, { label: PROFILES[id].label, entries, grammar }];
  }));
  return Object.fromEntries(profiles);
}
