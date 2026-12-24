import type { BarCardConfig, HomeAssistant } from './types';

type AnyObject = Record<string, unknown>;

const isObject = (value: unknown): value is AnyObject =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Deep merge into a new object. Objects merge key by key; arrays concatenate (an entity's
 * severity list is added after the card's, and the last matching section wins). The inputs
 * are not modified: HA passes a frozen config.
 */
export function mergeDeep(...objects: AnyObject[]): AnyObject {
  return objects.reduce<AnyObject>((prev, obj) => {
    Object.keys(obj).forEach((key) => {
      const pVal = prev[key];
      const oVal = obj[key];
      if (Array.isArray(pVal) && Array.isArray(oVal)) {
        prev[key] = [...pVal, ...oVal];
      } else if (isObject(pVal) && isObject(oVal)) {
        prev[key] = mergeDeep(pVal, oVal);
      } else if (isObject(oVal)) {
        prev[key] = mergeDeep(oVal);
      } else {
        prev[key] = oVal;
      }
    });
    return prev;
  }, {});
}

/** One config per bar: the card config merged with each entry of `entities`. */
export function createConfigArray(config: BarCardConfig): BarCardConfig[] {
  if (!Array.isArray(config.entities)) return [config];
  const base: AnyObject = { ...config };
  delete base.entities;
  return config.entities.map((entry) => {
    const own = typeof entry === 'string' ? { entity: entry } : entry;
    return mergeDeep(base, own as AnyObject) as unknown as BarCardConfig;
  });
}

/**
 * A number from a state or attribute value, or NaN. Only numbers and numeric strings count:
 * Number('') is 0 and Number(true) is 1, which would show an empty or boolean value as a reading.
 */
export function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
}

/** A min, max or target: a number, a numeric string, or the id of an entity whose state is numeric. */
export function resolveNumber(hass: HomeAssistant | undefined, value: unknown): number {
  const direct = toNumber(value);
  if (!Number.isNaN(direct)) return direct;
  if (typeof value === 'string' && hass?.states[value]) {
    return toNumber(hass.states[value].state);
  }
  return NaN;
}

/** Entity ids a bar reads: its entity plus any min, max, target or origin given as an entity. */
export function referencedEntities(config: BarCardConfig): string[] {
  const ids: string[] = [];
  if (typeof config.entity === 'string' && config.entity) ids.push(config.entity);
  for (const value of [config.min, config.max, config.target, config.origin]) {
    if (typeof value === 'string' && Number.isNaN(toNumber(value)) && value.includes('.')) ids.push(value);
  }
  return ids;
}

/** Digits after the decimal point in a number as written ("42.50" -> 2, 7 -> 0). */
export function decimalsOf(value: unknown): number {
  const text = String(value);
  const dot = text.indexOf('.');
  return dot === -1 || /e/i.test(text) ? 0 : text.length - dot - 1;
}

/** A decimal places setting as an integer 0-20, or undefined when unset or invalid. */
export function toPrecision(value: unknown): number | undefined {
  const n = toNumber(value);
  return Number.isInteger(n) && n >= 0 && n <= 20 ? n : undefined;
}

/** hass.locale: the user's language and number format (Profile > Number format). */
export interface LocaleOptions {
  language?: string;
  number_format?: string;
}

// The locale for a number format, as HA's frontend maps it (src/common/number/format_number.ts).
function numberLocale(locale?: LocaleOptions): string | string[] | undefined {
  switch (locale?.number_format) {
    case 'comma_decimal':
      return ['en-US', 'en'];
    case 'decimal_comma':
      return ['de', 'es', 'it'];
    case 'space_comma':
      return ['fr', 'sv', 'cs'];
    case 'quote_decimal':
      return ['de-CH'];
    case 'system':
      return undefined;
    case 'none':
      return 'en-US';
    default:
      return locale?.language;
  }
}

const formatters = new Map<string, Intl.NumberFormat>();

/**
 * A number with `digits` decimal places in the user's number format, as HA shows states:
 * 1234.5 is "1,234.5" in English, "1.234,5" in German, "1234.5" with number format none.
 * A negative value that rounds to zero is "0", not "-0".
 */
export function formatNumber(value: number, digits: number, locale?: LocaleOptions): string {
  const fraction = Math.min(digits, 100);
  const grouping = locale?.number_format !== 'none';
  const key = JSON.stringify([locale?.number_format, locale?.language, fraction]);
  let formatter = formatters.get(key);
  if (!formatter) {
    const options = { minimumFractionDigits: fraction, maximumFractionDigits: fraction, useGrouping: grouping };
    try {
      formatter = new Intl.NumberFormat(numberLocale(locale), options);
    } catch {
      // A language tag Intl does not accept
      formatter = new Intl.NumberFormat('en-US', options);
    }
    formatters.set(key, formatter);
  }
  return formatter.format(value <= 0 && formatter.format(-value) === formatter.format(0) ? 0 : value);
}

export function fireEvent(node: EventTarget, type: string, detail: unknown): void {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

/**
 * A number field's value for the config, or undefined to remove the key. HA's number selector
 * sends undefined when a field is cleared; Number() of that would save NaN.
 */
export function editorNumber(value: unknown): number | undefined {
  if (value === '' || value === null || value === undefined) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}
