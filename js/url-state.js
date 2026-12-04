import { ALPHABETS } from './alphabets.js';
import { LANGUAGES } from './profiles.js';

export const DEFAULT_URL_STATE = Object.freeze({
  from: 'standard',
  to: 'chakavian',
  fromAlphabet: 'latin',
  toAlphabet: 'latin',
});

export const URL_STATE_OPTIONS = Object.freeze({
  from: LANGUAGES,
  to: LANGUAGES,
  fromAlphabet: ALPHABETS,
  toAlphabet: ALPHABETS,
});

const PARAMETER_ORDER = Object.keys(DEFAULT_URL_STATE);

export function parseUrlState(search) {
  const params = new URLSearchParams(search ?? '');
  return Object.fromEntries(PARAMETER_ORDER.map((key) => {
    const value = params.get(key);
    return [key, URL_STATE_OPTIONS[key].includes(value) ? value : DEFAULT_URL_STATE[key]];
  }));
}

export function serializeUrlState(state) {
  const params = new URLSearchParams();
  for (const key of PARAMETER_ORDER) {
    const value = URL_STATE_OPTIONS[key].includes(state?.[key]) ? state[key] : DEFAULT_URL_STATE[key];
    params.set(key, value);
  }
  return `?${params.toString()}`;
}
