// One test per bug fixed in the refresh. These use only what both builds expose (setConfig,
// hass, render, shouldUpdate, getCardSize, the editor's setConfig), so the same file runs
// against the 4.0.9 release: BAR_CARD_BUNDLE=<old dist/bar-card.js> node --test tests/regressions.test.mjs
// Every test here failed on 4.0.9 (checked 2026-12-24).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCard, makeEditor, makeHass, stateObj } from './helpers/env.mjs';
import { find, findAll } from './helpers/template.mjs';
import { shown, cssVar, currentPercent, indicatorText, triggerAction, backgrounds } from './helpers/card.mjs';

const num = (value, attrs = {}) => stateObj(value, { friendly_name: 'A', ...attrs });

test('min/max outside shows the minimum, not the maximum twice', () => {
  const card = makeCard({ entity: 'sensor.a', min: 5, max: 50, positions: { minmax: 'outside' } }, { 'sensor.a': num('20') });
  const t = card.render();
  assert.equal(find(t, 'bar-card-min').text, '5');
  assert.equal(find(t, 'bar-card-max').text, '50');
});

test('change indicator compares numbers: 10 to 9 is a decrease', () => {
  const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('10') });
  card.render();
  card.hass = makeHass({ 'sensor.a': num('9') });
  assert.equal(indicatorText(card.render()), '▼');
});

test('complementary value has no floating point noise', () => {
  const card = makeCard({ entity: 'sensor.a', max: 1, complementary: true }, { 'sensor.a': num('0.9') });
  assert.equal(find(card.render(), 'bar-card-value').text, '0.1');
});

test('complementary value follows decimal', () => {
  const card = makeCard({ entity: 'sensor.a', max: 1, complementary: true, decimal: 1 }, { 'sensor.a': num('0.7') });
  assert.equal(find(card.render(), 'bar-card-value').text, '0.3');
});

test('limit_value with an unavailable entity does not show NaN', () => {
  const card = makeCard({ entity: 'sensor.a', limit_value: true }, { 'sensor.a': num('unavailable') });
  const t = card.render();
  assert.doesNotMatch(shown(t), /NaN/);
  assert.equal(find(t, 'bar-card-value').text, 'unavailable');
});

test('an unknown state draws an empty bar, not a full one', () => {
  const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('unknown') });
  assert.equal(currentPercent(card.render()), '0%');
});

test('a missing attribute draws an empty bar and no "undefined"', () => {
  const card = makeCard({ entity: 'sensor.a', attribute: 'missing' }, { 'sensor.a': num('5') });
  const t = card.render();
  assert.equal(currentPercent(t), '0%');
  assert.doesNotMatch(shown(t), /undefined/);
});

test('target accepts an entity (issue #6)', () => {
  const card = makeCard({ entity: 'sensor.a', target: 'sensor.t' }, { 'sensor.a': num('20'), 'sensor.t': num('30') });
  const t = card.render();
  assert.equal(cssVar(find(t, 'bar-card-markerbar'), '--bar-target-percent'), '30%');
});

test('a target of 0 is drawn', () => {
  const card = makeCard({ entity: 'sensor.a', min: -10, max: 10, target: 0 }, { 'sensor.a': num('5') });
  assert.equal(findAll(card.render(), 'bar-card-markerbar').length, 1);
});

test('stack: horizontal without an entities list does not throw', () => {
  assert.doesNotThrow(() => makeCard({ entity: 'sensor.a', stack: 'horizontal' }, { 'sensor.a': num('1') }));
});

test('a second setConfig schedules a repaint (HA saving an edit on the live card)', () => {
  const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('1') });
  // Every new Lit element starts with an update pending; mark it done, as after a first paint.
  card.isUpdatePending = false;
  card.setConfig({ type: 'custom:bar-card', entity: 'sensor.a', name: 'Renamed' });
  assert.equal(card.isUpdatePending, true);
});

test('a change to the max entity repaints the bar', () => {
  const states = { 'sensor.a': num('10'), 'sensor.max': num('20') };
  const card = makeCard({ entity: 'sensor.a', max: 'sensor.max' }, states);
  const oldHass = card.hass;
  card.hass = makeHass({ 'sensor.a': states['sensor.a'], 'sensor.max': num('40') });
  assert.equal(card.shouldUpdate(new Map([['hass', oldHass]])), true);
});

test('opening the editor does not rewrite a config with entity and entities (issue #16)', () => {
  const config = { type: 'custom:bar-card', entity: 'sensor.a', entities: [{ entity: 'sensor.a' }, { entity: 'sensor.b' }] };
  const editor = makeEditor(config);
  assert.equal(editor.dispatchedEvents.filter((e) => e.type === 'config-changed').length, 0);
});

test('tap_action with perform-action reaches Home Assistant (issue #19)', () => {
  const tap = { action: 'perform-action', perform_action: 'vacuum.send_command', data: { command: 'x' }, confirmation: { text: 'Reset?' } };
  const card = makeCard({ entity: 'sensor.a', tap_action: tap }, { 'sensor.a': num('1') });
  triggerAction(card, card.render(), 'tap');
  const event = card.dispatchedEvents.find((e) => e.type === 'hass-action');
  assert.ok(event, 'no hass-action event');
  assert.deepEqual(event.detail, { config: { entity: 'sensor.a', tap_action: tap }, action: 'tap' });
});

test('getCardSize with a height that is not in pixels is a number', () => {
  const card = makeCard({ entity: 'sensor.a', height: '3em' }, { 'sensor.a': num('1') });
  assert.ok(Number.isFinite(card.getCardSize()));
});

test('an unavailable bar uses the disabled color even with severity set', () => {
  const card = makeCard({ entity: 'sensor.a', severity: [{ from: 0, to: 10, color: 'red' }] }, { 'sensor.a': num('unavailable') });
  assert.match(cssVar(find(card.render(), 'bar-card-currentbar'), '--bar-color'), /--bar-card-disabled-color/);
});

test("an attribute's value does not get the state's unit", () => {
  const card = makeCard({ entity: 'sensor.a', attribute: 'level' }, { 'sensor.a': num('20', { unit_of_measurement: '°C', level: 3 }) });
  assert.equal(find(card.render(), 'bar-card-value').text, '3');
});

test("decimal unset uses the entity's display precision (issue #4)", () => {
  const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('21.4567') }, { entities: { 'sensor.a': { display_precision: 1 } } });
  assert.equal(find(card.render(), 'bar-card-value').text, '21.5');
});

test('a repaint for another bar keeps this bar\'s indicator', () => {
  const config = { entities: ['sensor.a', 'sensor.b'] };
  const card = makeCard(config, { 'sensor.a': num('1'), 'sensor.b': num('1') });
  card.render();
  card.hass = makeHass({ 'sensor.a': num('2'), 'sensor.b': num('1') });
  card.render();
  card.hass = makeHass({ 'sensor.a': num('2'), 'sensor.b': num('5') });
  const t = card.render();
  assert.equal(indicatorText(t, 0), '▲');
  assert.equal(indicatorText(t, 1), '▲');
});

test('without a friendly name the bar is named after its entity', () => {
  const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': stateObj('1') });
  assert.equal(find(card.render(), 'bar-card-name').text, 'sensor.a');
});

test('the bar is a keyboard button with a name (guide D4, D5)', () => {
  const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('42', { unit_of_measurement: '%' }) });
  const bar = backgrounds(card.render())[0];
  assert.equal(bar.attrs.role, 'button');
  assert.equal(bar.attrs.tabindex, '0');
  assert.equal(bar.attrs['aria-label'], 'A: 42 %');
});

test("the default icon is the entity's own (state and device class aware)", () => {
  const card = makeCard({ entity: 'binary_sensor.door' }, { 'binary_sensor.door': num('off', { device_class: 'door' }) });
  assert.equal(findAll(card.render(), 'ha-state-icon').length, 1);
});

// Issue #8: config-template-card fills in `max: ${vars[0]}` as a string ('180.0'). The v4.0.8
// release read any string max as an entity id, found none, used 0 and drew
// --bar-percent: Infinity%, so no bar. Fixed on main after v4.0.8, so unlike the tests above
// this one passes on 4.0.9; it fails on v4.0.8 (checked 2026-12-24).
test('#8: a numeric string max from config-template-card draws the bar', () => {
  for (const max of ['180.0', '180', ' 180 ']) {
    const card = makeCard({ entity: 'sensor.a', min: '0', max }, { 'sensor.a': num('103') });
    assert.match(currentPercent(card.render()), /^57\.22\d*%$/, `max ${JSON.stringify(max)}`);
  }
});
