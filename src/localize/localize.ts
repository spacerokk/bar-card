import en from './languages/en.json';
import nb from './languages/nb.json';
import type { HomeAssistant } from '../types';

type Strings = Record<string, Record<string, string>>;

const languages: Record<string, Strings> = { en, nb };

// The user's HA language (hass.locale, then hass.language), falling back to English for a
// language or a string that has no translation. The card used to read localStorage, which
// HA no longer sets, so it always showed English.
export function localize(key: string, hass?: HomeAssistant): string {
  const [section, name] = key.split('.');
  const lang = (hass?.locale?.language ?? hass?.language ?? 'en').toLowerCase();
  const strings = languages[lang] ?? languages[lang.split('-')[0]];
  // Every key the card uses is in en.json.
  return strings?.[section]?.[name] ?? (en as Strings)[section][name];
}
