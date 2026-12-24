// Test environment for the built card.
//
// The tests load tests/.build/bar-card.js, built by `npm test` (pretest) from the same source
// and config as dist/bar-card.js, with inline source maps added for coverage. It runs in
// plain Node with the few browser globals below. Elements are never connected to a
// document, so Lit never renders to a DOM: tests call render() and inspect the returned
// template with ./template.mjs.
//
// BAR_CARD_BUNDLE=<path> loads another build instead (used once to confirm that the
// regression tests fail on the 4.0.9 release).

import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const registry = new Map();

class FakeClassList {
  constructor() { this._set = new Set(); }
  add(c) { this._set.add(c); }
  remove(c) { this._set.delete(c); }
  contains(c) { return this._set.has(c); }
  toggle(c, force) { (force ?? !this._set.has(c)) ? this._set.add(c) : this._set.delete(c); }
}

export class FakeHTMLElement {
  constructor() {
    this.classList = new FakeClassList();
    this.style = {};
    this.dispatchedEvents = [];
    this.listeners = {};
    this.attributes = {};
    this.shadowRoot = null;
    this.isConnected = false;
  }
  dispatchEvent(event) {
    this.dispatchedEvents.push(event);
    (this.listeners[event.type] || []).forEach((fn) => fn(event));
    return true;
  }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter((f) => f !== fn); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  removeAttribute(name) { delete this.attributes[name]; }
  hasAttribute(name) { return name in this.attributes; }
  appendChild(child) { return child; }
  querySelector() { return null; }
  attachShadow() { throw new Error('attachShadow is not available in the test environment'); }
}

globalThis.window = globalThis;
globalThis.HTMLElement = FakeHTMLElement;
globalThis.Element = class {};
globalThis.Document = class {};
globalThis.ShadowRoot = class {};
globalThis.CSSStyleSheet = class { replaceSync() {} };
globalThis.localStorage = { getItem: () => null };
globalThis.document = {
  body: new FakeHTMLElement(),
  createTreeWalker: () => ({}),
  createComment: () => ({}),
  importNode: () => ({}),
  createElement: (tag) => {
    const cls = registry.get(tag);
    return cls ? new cls() : { tagName: tag.toUpperCase() };
  },
};
globalThis.customElements = {
  define(name, cls) {
    if (registry.has(name)) throw new Error(`${name} already defined`);
    registry.set(name, cls);
  },
  get(name) { return registry.get(name); },
  whenDefined(name) { return Promise.resolve(registry.get(name)); },
};

// CSS.supports('color', value) stand-in: hex (3, 4, 6, 8 digits), rgb()/hsl(), var(--x) and named colors.
const NAMED_COLORS = new Set(['red', 'green', 'blue', 'black', 'white', 'orange', 'yellow', 'purple', 'gray', 'transparent']);
globalThis.CSS = {
  supports(property, value) {
    if (property !== 'color' || typeof value !== 'string') return false;
    const v = value.trim().toLowerCase();
    return /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(v)
      || /^(rgb|rgba|hsl|hsla)\([^()]*\)$/.test(v)
      || /^var\(--[\w-]+(,.*)?\)$/.test(v)
      || NAMED_COLORS.has(v);
  },
};

// The console banner, captured so a test can check it.
export const infoLog = [];
const originalInfo = console.info;
console.info = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('BAR-CARD')) { infoLog.push(args); return; }
  originalInfo(...args);
};

const here = path.dirname(fileURLToPath(import.meta.url));
const bundlePath = process.env.BAR_CARD_BUNDLE
  ? path.resolve(process.env.BAR_CARD_BUNDLE)
  : path.resolve(here, '../.build/bar-card.js');
export const bundle = await import(pathToFileURL(bundlePath).href);

export const BarCard = registry.get('bar-card');
export const BarCardEditor = registry.get('bar-card-editor');
export const definedElements = registry;

export function stateObj(state, attributes = {}) {
  return { state, attributes, entity_id: undefined, last_changed: '', last_updated: '', context: {} };
}

// hass with a states map. Entities get their entity_id filled in.
export function makeHass(states = {}, extra = {}) {
  for (const [id, s] of Object.entries(states)) s.entity_id = id;
  return { states, language: 'en', locale: { language: 'en' }, ...extra };
}

// A card with config applied and hass set, in HA's order (setConfig, then hass).
export function makeCard(config = {}, states = {}, extra = {}) {
  const card = new BarCard();
  card.setConfig({ type: 'custom:bar-card', ...config });
  card.hass = makeHass(states, extra);
  return card;
}

export function makeEditor(config = { type: 'custom:bar-card', entity: 'sensor.a' }, hass = makeHass({ 'sensor.a': stateObj('1') })) {
  const editor = new BarCardEditor();
  editor.setConfig(config);
  editor.hass = hass;
  return editor;
}

export function lastConfig(editor) {
  const events = editor.dispatchedEvents.filter((e) => e.type === 'config-changed');
  return events.length ? events[events.length - 1].detail.config : undefined;
}
