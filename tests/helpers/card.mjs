// Helpers for reading the card's rendered template.
import { toHTML, findAll } from './template.mjs';

// What the card shows as text: the <style> block and tags removed, whitespace collapsed.
export function shown(t) {
  return toHTML(t)
    .replace(/<style>[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// A CSS custom property from an element's inline style (e.g. '--bar-percent').
export function cssVar(el, name) {
  const match = String(el.attrs.style).match(new RegExp(`${name}:\\s*([^;]+)`));
  return match ? match[1].trim() : undefined;
}

export const backgrounds = (t) => findAll(t, 'bar-card-background');
export const currentPercent = (t, i = 0) => cssVar(findAll(t, 'bar-card-currentbar')[i], '--bar-percent');
export const indicatorText = (t, i = 0) => findAll(t, 'bar-card-indicator')[i]?.text;

// Fire a bar's action the way the action handler does, with an event both builds accept.
// Lit calls event listeners with the host as `this`, so the handler is called on the card.
export function triggerAction(card, t, action, i = 0) {
  const el = backgrounds(t)[i];
  el.attrs['@action'].call(card, { detail: { action }, target: { dataset: { configIndex: String(i) } } });
}
