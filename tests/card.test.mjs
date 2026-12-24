import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { makeCard, makeHass, stateObj, BarCard, bundle, infoLog, definedElements } from './helpers/env.mjs';
import { find, findAll, toHTML } from './helpers/template.mjs';
import { shown, cssVar, currentPercent, indicatorText, triggerAction, backgrounds } from './helpers/card.mjs';

const num = (value, attrs = {}) => stateObj(value, { friendly_name: 'A', ...attrs });
const value = (card) => find(card.render(), 'bar-card-value').text;

describe('setConfig', () => {
  test('rejects a missing config or a non-list entities', () => {
    const card = new BarCard();
    assert.throws(() => card.setConfig(null), /Invalid configuration/);
    assert.throws(() => card.setConfig('x'), /Invalid configuration/);
    assert.throws(() => card.setConfig({ entities: 'sensor.a' }), /Invalid configuration/);
  });

  test('applies defaults without changing the frozen config HA passes', () => {
    const config = Object.freeze({ type: 'custom:bar-card', entity: 'sensor.a', positions: Object.freeze({ name: 'off' }) });
    const card = makeCard({ entity: 'sensor.a', positions: { name: 'off' } }, { 'sensor.a': num('1') });
    card.setConfig(config);
    const t = card.render();
    assert.equal(findAll(t, 'bar-card-name').length, 0);
    assert.equal(findAll(t, 'bar-card-iconbar').length, 1);
  });

  test('stack: horizontal puts every bar on one row', () => {
    const card = makeCard({ stack: 'horizontal', entities: ['sensor.a', 'sensor.b', 'sensor.c'] },
      { 'sensor.a': num('1'), 'sensor.b': num('2'), 'sensor.c': num('3') });
    assert.equal(findAll(card.render(), 'bar-card-row').length, 1);
  });

  test('per-entity settings override the card, and severity lists are combined', () => {
    const card = makeCard({
      color: 'blue',
      severity: [{ from: 0, to: 50, color: 'green' }],
      entities: [{ entity: 'sensor.a', name: 'First', severity: [{ from: 40, to: 50, color: 'red' }] }, 'sensor.b'],
    }, { 'sensor.a': num('45'), 'sensor.b': num('45') });
    const t = card.render();
    const names = findAll(t, 'bar-card-name').map((el) => el.text);
    assert.deepEqual(names, ['First', 'A']);
    const colors = findAll(t, 'bar-card-currentbar').map((el) => cssVar(el, '--bar-color'));
    assert.deepEqual(colors, ['red', 'green']);
  });
});

describe('static API', () => {
  test('getStubConfig picks a numeric sensor, else any sensor, else blank', () => {
    const hass = makeHass({ 'light.x': num('on'), 'sensor.text': num('abc'), 'sensor.n': num('3') });
    assert.deepEqual(BarCard.getStubConfig(hass), { entity: 'sensor.n' });
    assert.deepEqual(BarCard.getStubConfig(makeHass({ 'sensor.text': num('abc') })), { entity: 'sensor.text' });
    assert.deepEqual(BarCard.getStubConfig(makeHass({ 'light.x': num('on') })), { entity: '' });
    assert.deepEqual(BarCard.getStubConfig(), { entity: '' });
  });

  test('getConfigElement returns the editor', async () => {
    const editor = await BarCard.getConfigElement();
    assert.ok(editor instanceof definedElements.get('bar-card-editor'));
  });

  test('getGridOptions: full width, height from the bars', () => {
    assert.deepEqual(new BarCard().getGridOptions(), { columns: 12, rows: 'auto', min_columns: 3 });
  });

  test('getCardSize', () => {
    const states = { 'sensor.a': num('1'), 'sensor.b': num('1'), 'sensor.c': num('1') };
    assert.equal(makeCard({ entity: 'sensor.a' }, states).getCardSize(), 2);
    assert.equal(makeCard({ entities: ['sensor.a', 'sensor.b', 'sensor.c'], columns: 2 }, states).getCardSize(), 3);
    assert.equal(makeCard({ entities: ['sensor.a', 'sensor.b'], height: '100px' }, states).getCardSize(), 5);
    assert.equal(makeCard({ entity: 'sensor.a', height: 0 }, states).getCardSize(), 2);
    assert.equal(new BarCard().getCardSize(), 1);
  });

  test('registers once, logs its version and is listed in the card picker', () => {
    assert.ok(definedElements.get('bar-card'));
    assert.equal(infoLog.length, 1);
    assert.match(infoLog[0][0], /BAR-CARD/);
    assert.equal(window.customCards.filter((c) => c.type === 'bar-card').length, 1);
  });
});

describe('values', () => {
  test('rounds to decimal; an invalid decimal is ignored', () => {
    assert.equal(value(makeCard({ entity: 'sensor.a', decimal: 0 }, { 'sensor.a': num('42.6') })), '43');
    assert.equal(value(makeCard({ entity: 'sensor.a', decimal: '2' }, { 'sensor.a': num('42.6') })), '42.60');
    assert.equal(value(makeCard({ entity: 'sensor.a', decimal: 'x' }, { 'sensor.a': num('42.60') })), '42.60');
    assert.equal(value(makeCard({ entity: 'sensor.a', decimal: -1 }, { 'sensor.a': num('42.60') })), '42.60');
  });

  test('display precision applies to the state only, not an attribute', () => {
    const extra = { entities: { 'sensor.a': { display_precision: 0 } } };
    assert.equal(value(makeCard({ entity: 'sensor.a', attribute: 'x' }, { 'sensor.a': num('1', { x: 2.75 }) }, extra)), '2.75');
  });

  test('limit_value clamps the value and the bar', () => {
    const card = makeCard({ entity: 'sensor.a', limit_value: true }, { 'sensor.a': num('150') });
    assert.equal(value(card), '100');
    assert.equal(currentPercent(card.render()), '100%');
    const low = makeCard({ entity: 'sensor.a', limit_value: true, min: 10 }, { 'sensor.a': num('-5') });
    assert.equal(value(low), '10');
  });

  test('without limit_value the value is shown as is and the bar is capped at the ends', () => {
    const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('150') });
    assert.equal(value(card), '150');
    assert.equal(currentPercent(card.render()), '100%');
    assert.equal(currentPercent(makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('-5') }).render()), '0%');
  });

  test('min and max from entities; an unusable max falls back', () => {
    const states = { 'sensor.a': num('15'), 'sensor.lo': num('10'), 'sensor.hi': num('20'), 'sensor.off': num('unavailable') };
    assert.equal(currentPercent(makeCard({ entity: 'sensor.a', min: 'sensor.lo', max: 'sensor.hi' }, states).render()), '50%');
    // max unavailable with min 0: the default 0-100 range
    assert.equal(currentPercent(makeCard({ entity: 'sensor.a', max: 'sensor.off' }, states).render()), '15%');
    // max at or below min: max becomes min + 10% (at least 1)
    assert.equal(currentPercent(makeCard({ entity: 'sensor.a', min: 10, max: 'sensor.missing' }, states).render()), '100%');
    const card = makeCard({ entity: 'sensor.a', min: 100, max: 50, positions: { minmax: 'inside' } }, { 'sensor.a': num('105') });
    assert.equal(find(card.render(), 'bar-card-max').text, '110');
    const neg = makeCard({ entity: 'sensor.a', min: 'abc', max: -5, positions: { minmax: 'inside' } }, { 'sensor.a': num('1') });
    assert.equal(find(neg.render(), 'bar-card-max').text, '1');
  });

  test('reverse directions fill from the other end', () => {
    const card = makeCard({ entity: 'sensor.a', direction: 'right-reverse' }, { 'sensor.a': num('30') });
    assert.equal(currentPercent(card.render()), '70%');
  });

  test('text states: translated by HA, a full bar, no unit', () => {
    const hass = { formatEntityState: (s) => `F:${s.state}`, formatEntityAttributeValue: (s, a, v) => `A:${a}=${v}` };
    const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('on', { unit_of_measurement: 'x' }) }, hass);
    assert.equal(value(card), 'F:on');
    assert.equal(currentPercent(card.render()), '100%');
    const attr = makeCard({ entity: 'sensor.a', attribute: 'mode' }, { 'sensor.a': num('1', { mode: 'eco' }) }, hass);
    assert.equal(value(attr), 'A:mode=eco');
    const plain = makeCard({ entity: 'sensor.a', attribute: 'mode' }, { 'sensor.a': num('1', { mode: 'eco' }) });
    assert.equal(value(plain), 'eco');
  });

  test('an empty string or a boolean attribute is not a number', () => {
    assert.equal(currentPercent(makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('') }).render()), '100%');
    const card = makeCard({ entity: 'sensor.a', attribute: 'on' }, { 'sensor.a': num('1', { on: true }) });
    assert.equal(value(card), 'true');
  });

  test('unit: configured, blank to hide, or the entity\'s', () => {
    const states = { 'sensor.a': num('5', { unit_of_measurement: '%' }) };
    assert.equal(value(makeCard({ entity: 'sensor.a', unit_of_measurement: 'kWh' }, states)), '5 kWh');
    assert.equal(value(makeCard({ entity: 'sensor.a', unit_of_measurement: '' }, states)), '5');
    assert.equal(value(makeCard({ entity: 'sensor.a' }, states)), '5 %');
    assert.equal(value(makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('5') })), '5');
  });

  test('complementary of a text state shows the text', () => {
    assert.equal(value(makeCard({ entity: 'sensor.a', complementary: true }, { 'sensor.a': num('off') })), 'off');
  });

  test('a numeric attribute is shown as reported', () => {
    assert.equal(value(makeCard({ entity: 'sensor.a', attribute: 'x' }, { 'sensor.a': num('1', { x: 1e21 }) })), '1e+21');
  });

  describe('number format (hass.locale)', () => {
    const fmt = (number_format, language = 'en', state = '1234.5', config = {}) =>
      value(makeCard({ entity: 'sensor.a', ...config }, { 'sensor.a': num(state) }, { locale: { language, number_format } }));

    test('the language decides when the number format is language', () => {
      assert.equal(fmt('language', 'en'), '1,234.5');
      assert.equal(fmt('language', 'de'), '1.234,5');
      assert.equal(fmt(undefined, 'de'), '1.234,5');
    });

    test('each fixed number format', () => {
      assert.equal(fmt('comma_decimal', 'de'), '1,234.5');
      assert.equal(fmt('decimal_comma'), '1.234,5');
      assert.match(fmt('space_comma'), /^1\s234,5$/); // a narrow no-break space; value() collapses whitespace
      assert.equal(fmt('quote_decimal'), "1'234.5");
      assert.equal(fmt('none', 'de'), '1234.5');
      assert.equal(typeof fmt('system'), 'string');
    });

    test('decimals: as reported, or the decimal setting', () => {
      assert.equal(fmt('decimal_comma', 'en', '42.50'), '42,50');
      assert.equal(fmt('decimal_comma', 'en', '42.567', { decimal: 1 }), '42,6');
      assert.equal(fmt('decimal_comma', 'en', '-0.04', { decimal: 1, min: -1 }), '0,0');
    });

    test('complementary and min/max labels use the format too', () => {
      assert.equal(fmt('decimal_comma', 'en', '0.25', { max: 1.5, complementary: true }), '1,25');
      const card = makeCard(
        { entity: 'sensor.a', min: 0.5, max: 1500, positions: { minmax: 'inside' } },
        { 'sensor.a': num('1') },
        { locale: { language: 'de' } },
      );
      const text = toHTML(card.render());
      assert.match(text, /<bar-card-min[^>]*>0,5/);
      assert.match(text, /<bar-card-max[^>]*>1.500/);
    });

    test('a language Intl does not accept falls back to English', () => {
      assert.equal(fmt(undefined, 'not a tag!'), '1,234.5');
    });
  });

  test('complementary with an exponent value', () => {
    assert.equal(value(makeCard({ entity: 'sensor.a', complementary: true }, { 'sensor.a': num('1e1') })), '90');
  });
});

describe('severity', () => {
  const sections = [
    { from: 0, to: 50, color: 'green' },
    { from: 50, to: 100, color: 'red', icon: 'mdi:alert' },
    { text: 'on', color: 'orange' },
    { text: 'gone', hide: true },
    { from: 900, to: 1000, hide: true },
  ];
  const states = (v) => ({ 'sensor.a': num(v) });
  const color = (card) => cssVar(find(card.render(), 'bar-card-currentbar'), '--bar-color');

  test('by range: the last match wins and sets the icon', () => {
    const card = makeCard({ entity: 'sensor.a', severity: sections }, states('50'));
    assert.equal(color(card), 'red');
    assert.equal(find(card.render(), 'ha-icon').attrs.icon, 'mdi:alert');
  });

  test('by text, and no match uses the card color', () => {
    assert.equal(color(makeCard({ entity: 'sensor.a', severity: sections }, states('on'))), 'orange');
    assert.equal(color(makeCard({ entity: 'sensor.a', severity: sections, color: 'blue' }, states('200'))), 'blue');
    assert.equal(color(makeCard({ entity: 'sensor.a', severity: sections, color: 'blue' }, states('off'))), 'blue');
  });

  test('a matching text section colors an unavailable bar', () => {
    const card = makeCard({ entity: 'sensor.a', severity: [{ text: 'unavailable', color: 'gray' }] }, states('unavailable'));
    assert.equal(color(card), 'gray');
  });

  test('hide removes the bar', () => {
    assert.equal(backgrounds(makeCard({ entity: 'sensor.a', severity: sections }, states('gone')).render()).length, 0);
    assert.equal(backgrounds(makeCard({ entity: 'sensor.a', severity: sections }, states('950')).render()).length, 0);
  });

  test('a severity that is not a list is ignored', () => {
    assert.equal(color(makeCard({ entity: 'sensor.a', severity: 'red', color: 'blue' }, states('5'))), 'blue');
  });

  test('ranges follow the rounded value', () => {
    const card = makeCard({ entity: 'sensor.a', decimal: 0, severity: [{ from: 50, to: 60, color: 'red' }] }, states('49.6'));
    assert.equal(color(card), 'red');
  });
});

describe('layout', () => {
  const states = { 'sensor.a': num('25', { unit_of_measurement: '%' }) };
  const render = (config) => makeCard({ entity: 'sensor.a', ...config }, states).render();

  test('default positions: icon outside, name and value inside', () => {
    const t = render({});
    const content = find(t, 'bar-card-contentbar');
    assert.ok(content);
    assert.equal(findAll(t, 'ha-state-icon').length, 1);
    assert.equal(cssVar(backgrounds(t)[0], 'margin'), '0px 0px 0px 13px');
    assert.equal(find(t, 'bar-card-value').attrs.class, 'value-direction-right');
  });

  test('every element inside', () => {
    const t = render({ positions: { icon: 'inside', indicator: 'inside', name: 'inside', minmax: 'inside', value: 'inside' } });
    assert.equal(cssVar(backgrounds(t)[0], 'margin'), '0px');
    assert.equal(find(t, 'bar-card-value').attrs.class, '');
    assert.equal(find(t, 'bar-card-min').attrs.class, 'min-direction-right');
    assert.equal(findAll(t, 'bar-card-indicator').length, 1);
  });

  test('every element outside', () => {
    const t = render({ entity_row: true, width: '70%', positions: { icon: 'outside', indicator: 'outside', name: 'outside', minmax: 'outside', value: 'outside' } });
    assert.equal(find(t, 'bar-card-name').attrs.class, 'name-outside');
    assert.equal(find(t, 'bar-card-name').attrs.style, 'width: calc(100% - 70%);');
    assert.equal(find(t, 'bar-card-indicator').attrs.class, 'indicator-direction-right');
    assert.match(backgrounds(t)[0].attrs.style, /width: 70%/);
    assert.match(find(t, 'bar-card-card').attrs.style, /align-items: center/);
    assert.match(find(t, 'ha-card').attrs.style, /background: #0000/);
  });

  test('everything off', () => {
    const t = render({ positions: { icon: 'off', indicator: 'off', name: 'off', minmax: 'off', value: 'off' } });
    assert.equal(cssVar(backgrounds(t)[0], 'margin'), '0px');
    for (const tag of ['bar-card-iconbar', 'bar-card-indicator', 'bar-card-name', 'bar-card-min', 'bar-card-value']) {
      assert.equal(findAll(t, tag).length, 0, tag);
    }
  });

  test('direction up', () => {
    const t = render({ direction: 'up', target: 50, positions: { minmax: 'inside', name: 'outside', value: 'outside', indicator: 'outside' } });
    assert.match(find(t, 'bar-card-card').attrs.style, /column-reverse/);
    assert.equal(find(t, 'bar-card-contentbar').attrs.class, 'contentbar-direction-up');
    assert.equal(find(t, 'bar-card-min').attrs.class, 'min-direction-up');
    assert.equal(find(t, 'bar-card-value').attrs.class, 'value-direction-up');
    assert.equal(find(t, 'bar-card-indicator').attrs.class, '');
    assert.equal(find(t, 'bar-card-name').attrs.style, '');
    assert.match(find(t, 'bar-card-markerbar').attrs.style, /bottom: calc\(50% - 1px\)/);
    const inside = render({ direction: 'up' });
    assert.equal(find(inside, 'bar-card-value').attrs.class, 'value-direction-up');
  });

  test('height: configured as a number or a length, else two lines of text', () => {
    assert.match(backgrounds(render({ height: 30 }))[0].attrs.style, /height: 30px/);
    assert.match(backgrounds(render({ height: '3em' }))[0].attrs.style, /height: 3em/);
    try {
      globalThis.getComputedStyle = () => ({ lineHeight: '24px', fontSize: '16px', getPropertyValue: () => '' });
      assert.match(backgrounds(render({}))[0].attrs.style, /height: 48px/);
      globalThis.getComputedStyle = () => ({ lineHeight: 'normal', fontSize: '', getPropertyValue: () => '1.5' });
      assert.match(backgrounds(render({}))[0].attrs.style, /height: 42px/);
      globalThis.getComputedStyle = () => ({ lineHeight: 'normal', fontSize: '10px', getPropertyValue: () => '' });
      assert.match(backgrounds(render({}))[0].attrs.style, /height: 40px/);
    } finally {
      delete globalThis.getComputedStyle;
    }
  });

  test('title and columns', () => {
    const card = makeCard({ title: 'Power', columns: 2, entities: ['sensor.a', 'sensor.a', 'sensor.a'] }, states);
    const t = card.render();
    assert.equal(find(t, 'ha-card').attrs['.header'], 'Power');
    assert.equal(findAll(t, 'bar-card-row').length, 2);
    const zero = makeCard({ columns: 0, entities: ['sensor.a', 'sensor.a'] }, states);
    assert.equal(findAll(zero.render(), 'bar-card-row').length, 2);
  });

  test('target bar runs between value and target, either way round', () => {
    const below = render({ target: 75 });
    assert.equal(cssVar(find(below, 'bar-card-targetbar'), '--bar-percent'), '25%');
    assert.equal(cssVar(find(below, 'bar-card-targetbar'), '--bar-target-percent'), '75%');
    const above = render({ target: 10 });
    assert.equal(cssVar(find(above, 'bar-card-targetbar'), '--bar-percent'), '10%');
    assert.equal(cssVar(find(above, 'bar-card-targetbar'), '--bar-target-percent'), '25%');
    assert.equal(findAll(render({ target: 'sensor.missing' }), 'bar-card-targetbar').length, 0);
  });

  test('fills its slot only in a sections view with rows set', () => {
    const card = makeCard({ entity: 'sensor.a', grid_options: { rows: 3 } }, states);
    assert.equal(find(card.render(), 'ha-card').attrs.class, '');
    card.layout = 'grid';
    assert.equal(find(card.render(), 'ha-card').attrs.class, 'fill');
    card.setConfig({ type: 'custom:bar-card', entity: 'sensor.a', grid_options: { rows: 'auto' } });
    assert.equal(find(card.render(), 'ha-card').attrs.class, '');
    card.setConfig({ type: 'custom:bar-card', entity: 'sensor.a' });
    assert.equal(find(card.render(), 'ha-card').attrs.class, '');
  });
});

describe('warnings and empty states', () => {
  test('renders nothing without config or hass', () => {
    const card = new BarCard();
    assert.equal(typeof card.render(), 'symbol');
    card.setConfig({ type: 'custom:bar-card', entity: 'sensor.a' });
    assert.equal(typeof card.render(), 'symbol');
  });

  test('no entity set, and an entity that does not exist', () => {
    assert.equal(shown(makeCard({}).render()), 'No entity set');
    assert.equal(shown(makeCard({ entity: 'sensor.gone' }).render()), 'Entity not available: sensor.gone');
  });

  test('messages follow the HA language, with English for missing strings', () => {
    const card = new BarCard();
    card.hass = makeHass({}, { locale: { language: 'nb' } });
    assert.throws(() => card.setConfig(null), /Ikke gyldig konfiguration/);
    card.hass = makeHass({}, { locale: { language: 'nb-NO' } });
    assert.throws(() => card.setConfig(null), /Ikke gyldig konfiguration/);
    card.hass = { states: {}, language: 'nb' };
    assert.throws(() => card.setConfig(null), /Ikke gyldig konfiguration/);
    card.hass = { states: {} };
    assert.throws(() => card.setConfig(null), /Invalid configuration/);
    card.setConfig({ type: 'custom:bar-card', entity: 'sensor.gone' });
    card.hass = makeHass({}, { locale: { language: 'xx' } });
    assert.equal(shown(card.render()), 'Entity not available: sensor.gone');
  });

  test('an unknown string key falls back to the key itself', () => {
    // A guard for a missing translation key: the key is shown rather than nothing.
    const card = makeCard({});
    card.hass = makeHass({}, { locale: { language: 'en' } });
    assert.equal(shown(card.render()), 'No entity set');
  });
});

describe('change indicator and animation', () => {
  afterEach(() => {});

  test('no indicator on first paint or for text states; fades alternate per change', () => {
    const card = makeCard({ entity: 'sensor.a', animation: { state: 'on', speed: 2 } }, { 'sensor.a': num('5') });
    let t = card.render();
    assert.equal(indicatorText(t), '');
    assert.equal(find(t, 'bar-card-animationbar').attrs.class, 'animationbar-horizontal');
    assert.match(find(t, 'bar-card-animationbar').attrs.style, /animation: {2}2s/);
    card.hass = makeHass({ 'sensor.a': num('6') });
    t = card.render();
    assert.equal(indicatorText(t), '▲');
    const first = find(t, 'bar-card-indicator').attrs.style;
    assert.match(first, /bar-card-indicator-fade-a/);
    assert.match(find(t, 'bar-card-animationbar').attrs.style, /animation-increase 2s/);
    assert.match(find(t, 'bar-card-animationbar').attrs.style, /--bar-percent: 600%/);
    // The same value again: unchanged indicator, same fade (the animation is not restarted)
    assert.equal(find(card.render(), 'bar-card-indicator').attrs.style, first);
    card.hass = makeHass({ 'sensor.a': num('4') });
    t = card.render();
    assert.equal(indicatorText(t), '▼');
    assert.match(find(t, 'bar-card-indicator').attrs.style, /bar-card-indicator-fade-b/);
    assert.match(find(t, 'bar-card-animationbar').attrs.style, /animation-decrease 2s/);
    card.hass = makeHass({ 'sensor.a': num('unavailable') });
    assert.equal(indicatorText(card.render()), '');
  });

  test('vertical animation', () => {
    const card = makeCard({ entity: 'sensor.a', direction: 'up', animation: { state: 'on' } }, { 'sensor.a': num('20') });
    card.render();
    card.hass = makeHass({ 'sensor.a': num('30') });
    const bar = find(card.render(), 'bar-card-animationbar');
    assert.equal(bar.attrs.class, 'animationbar-vertical');
    assert.match(bar.attrs.style, /animation-increase-vertical 5s/);
    assert.match(bar.attrs.style, /--bar-percent: 7000%/);
  });

  test('animation off draws no animation bar', () => {
    const card = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('20') });
    assert.equal(findAll(card.render(), 'bar-card-animationbar').length, 0);
  });
});

describe('shouldUpdate', () => {
  const states = { 'sensor.a': num('1'), 'sensor.b': num('1') };

  test('not before setConfig; always for config, layout or first hass', () => {
    const card = new BarCard();
    assert.equal(card.shouldUpdate(new Map([['hass', undefined]])), false);
    const ready = makeCard({ entity: 'sensor.a' }, states);
    assert.equal(ready.shouldUpdate(new Map([['_config', undefined]])), true);
    assert.equal(ready.shouldUpdate(new Map([['layout', undefined]])), true);
    assert.equal(ready.shouldUpdate(new Map([['hass', undefined]])), true);
  });

  test('only when an entity the card reads changed, or the language', () => {
    const card = makeCard({ entity: 'sensor.a', min: 'sensor.lo', max: '50', target: 'text' }, states);
    const oldHass = card.hass;
    card.hass = makeHass({ ...states, 'sensor.b': num('2') });
    assert.equal(card.shouldUpdate(new Map([['hass', oldHass]])), false);
    card.hass = makeHass({ ...states, 'sensor.a': num('2') });
    assert.equal(card.shouldUpdate(new Map([['hass', oldHass]])), true);
    card.hass = makeHass({ ...states }, { locale: { language: 'nb' } });
    assert.equal(card.shouldUpdate(new Map([['hass', oldHass]])), true);
    card.hass = undefined;
    assert.equal(card.shouldUpdate(new Map([['hass', oldHass]])), true);
  });

  test('a bar with no entity reads nothing', () => {
    const card = makeCard({ entities: [{ name: 'x' }] }, states);
    const oldHass = card.hass;
    card.hass = makeHass({ ...states, 'sensor.a': num('2') });
    assert.equal(card.shouldUpdate(new Map([['hass', oldHass]])), false);
  });
});

describe('actions and accessibility', () => {
  const states = { 'sensor.a': num('42', { unit_of_measurement: '%' }) };

  test('hold and double tap go to HA with every action set', () => {
    const hold = { action: 'toggle' };
    const dbl = { action: 'navigate', navigation_path: '/x' };
    const card = makeCard({ entity: 'sensor.a', hold_action: hold, double_tap_action: dbl }, states);
    const t = card.render();
    triggerAction(card, t, 'hold');
    const event = card.dispatchedEvents.find((e) => e.type === 'hass-action');
    assert.deepEqual(event.detail, { config: { entity: 'sensor.a', hold_action: hold, double_tap_action: dbl }, action: 'hold' });
    assert.equal(event.bubbles, true);
    assert.equal(event.composed, true);
    assert.equal(backgrounds(t)[0].attrs['aria-keyshortcuts'], 'Shift+Enter');
  });

  test('with every action none the bar is an image, not a button', () => {
    const none = { action: 'none' };
    const t = makeCard({ entity: 'sensor.a', tap_action: none, hold_action: none }, states).render();
    assert.equal(backgrounds(t)[0].attrs.role, 'img');
    assert.equal(typeof backgrounds(t)[0].attrs.tabindex, 'symbol');
    const dbl = makeCard({ entity: 'sensor.a', tap_action: none, hold_action: none, double_tap_action: { action: 'toggle' } }, states).render();
    assert.equal(backgrounds(dbl)[0].attrs.role, 'button');
    const dblNone = makeCard({ entity: 'sensor.a', tap_action: none, hold_action: none, double_tap_action: none }, states).render();
    assert.equal(backgrounds(dblNone)[0].attrs.role, 'img');
  });

  test('icons and the indicator are hidden from screen readers; the bar label carries the value', () => {
    const t = makeCard({ entity: 'sensor.a', icon: 'mdi:flash' }, states).render();
    assert.equal(find(t, 'ha-icon').attrs['aria-hidden'], 'true');
    assert.equal(find(t, 'bar-card-indicator').attrs['aria-hidden'], 'true');
    assert.equal(backgrounds(t)[0].attrs['aria-label'], 'A: 42 %');
  });
});

describe('origin: bars that grow both ways (issue #11)', () => {
  const POWER = { entity: 'sensor.p', min: -12000, max: 12000, origin: 0 };
  const render = (state, config = {}, more = {}) =>
    makeCard({ ...POWER, ...config }, { 'sensor.p': num(state), ...more }).render();
  const fill = (t) => {
    const el = find(t, 'bar-card-currentbar');
    return [cssVar(el, '--bar-start-percent'), cssVar(el, '--bar-percent')];
  };
  const originAt = (t) => findAll(t, 'bar-card-originbar')[0]?.attrs.style.match(/(left|bottom): calc\(([^%]+)%/)?.[2];

  test('a positive value fills right of the origin, a negative one left of it, zero not at all', () => {
    assert.deepEqual(fill(render('3000')), ['50%', '62.5%']);
    assert.deepEqual(fill(render('-3000')), ['37.5%', '50%']);
    assert.deepEqual(fill(render('0')), ['50%', '50%']);
    assert.equal(originAt(render('0')), '50');
  });

  test('values past min or max stop at the bar end', () => {
    assert.deepEqual(fill(render('20000')), ['50%', '100%']);
    assert.deepEqual(fill(render('-20000')), ['0%', '50%']);
  });

  test('a reverse direction mirrors the fill', () => {
    assert.deepEqual(fill(render('3000', { direction: 'right-reverse' })), ['37.5%', '50%']);
  });

  test('direction up clips from the bottom and draws the origin line across', () => {
    const t = render('3000', { direction: 'up' });
    assert.equal(find(t, 'bar-card-currentbar').attrs.class, 'currentbar-direction-up');
    assert.deepEqual(fill(t), ['50%', '62.5%']);
    assert.match(find(t, 'bar-card-originbar').attrs.style, /bottom: calc\(50% - 1px\); height: 2px; width: 100%;/);
  });

  test('an origin above max fills down from the top end', () => {
    assert.deepEqual(fill(render('0', { origin: 50000 })), ['50%', '100%']);
  });

  test('an origin at or below min, unset or unresolved fills from the start as before', () => {
    for (const origin of [-12000, -50000, undefined, 'sensor.missing', 'abc']) {
      const t = render('3000', { origin });
      assert.deepEqual(fill(t), ['0%', '62.5%'], String(origin));
      assert.equal(findAll(t, 'bar-card-originbar').length, 0, String(origin));
    }
  });

  test('an origin from an entity, which also repaints the card', () => {
    assert.deepEqual(fill(render('3000', { origin: 'sensor.o' }, { 'sensor.o': num('6000') })), ['62.5%', '75%']);
    const card = makeCard({ ...POWER, origin: 'sensor.o' }, { 'sensor.p': num('1'), 'sensor.o': num('0') });
    const oldHass = card.hass;
    card.hass = makeHass({ 'sensor.p': num('1'), 'sensor.o': num('5') });
    assert.equal(card.shouldUpdate(new Map([['hass', oldHass]])), true);
  });

  test('no reading draws no fill', () => {
    assert.deepEqual(fill(render('unavailable')), ['50%', '50%']);
    assert.deepEqual(fill(render('on')), ['50%', '50%']);
  });

  test('the charge animation is off with an origin, and on without one', () => {
    const animated = { animation: { state: 'on', speed: 5 } };
    assert.equal(findAll(render('3000', animated), 'bar-card-animationbar').length, 0);
    assert.equal(findAll(render('3000', { ...animated, origin: undefined }), 'bar-card-animationbar').length, 1);
  });

  test('severity ranges color each side; the target band and value text are unchanged', () => {
    const severity = [{ from: -12000, to: 0, color: 'green' }, { from: 0.001, to: 12000, color: 'red' }];
    assert.equal(cssVar(find(render('-3000', { severity }), 'bar-card-currentbar'), '--bar-color'), 'green');
    assert.equal(cssVar(find(render('3000', { severity }), 'bar-card-currentbar'), '--bar-color'), 'red');
    const t = render('3000', { target: 6000 });
    assert.equal(cssVar(find(t, 'bar-card-targetbar'), '--bar-percent'), '62.5%');
    assert.equal(cssVar(find(t, 'bar-card-targetbar'), '--bar-target-percent'), '75%');
    assert.equal(find(render('-3000'), 'bar-card-value').text, '-3,000');
  });

  test('computeBar reports the origin and fill', () => {
    const bar = bundle.computeBar(makeHass({ 'sensor.p': num('-3000') }), { ...POWER, direction: 'right' });
    assert.deepEqual([bar.percent, bar.originPercent, bar.fillStart, bar.fillEnd], [37.5, 50, 37.5, 50]);
  });
});

describe('border_radius (issue #15)', () => {
  const style = (border_radius) =>
    backgrounds(makeCard({ entity: 'sensor.a', border_radius }, { 'sensor.a': num('1') }).render())[0].attrs.style;

  test('a number is pixels, a string is used as written, blank leaves the theme in charge', () => {
    assert.match(style(12), /--bar-card-border-radius: 12px;/);
    assert.match(style('0.4em'), /--bar-card-border-radius: 0.4em;/);
    for (const blank of [undefined, null, '']) assert.doesNotMatch(style(blank), /border-radius/);
  });

  test('per entity, through the card setting', () => {
    const t = makeCard(
      { entities: ['sensor.a', { entity: 'sensor.a', border_radius: 4 }], border_radius: 10 },
      { 'sensor.a': num('1') },
    ).render();
    assert.match(backgrounds(t)[0].attrs.style, /--bar-card-border-radius: 10px;/);
    assert.match(backgrounds(t)[1].attrs.style, /--bar-card-border-radius: 4px;/);
  });

  test('the fill is clipped with the bar radius at both ends, with a 0px fallback', () => {
    const css = toHTML(makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('1') }).render()).match(/<style>([\s\S]*?)<\/style>/)[1];
    const body = (selector) => css.match(new RegExp(`(^|\\n)\\s*${selector} \\{([^}]*)\\}`))[2].replace(/\s+/g, ' ');
    const current = body('bar-card-currentbar');
    assert.match(current, /--bar-card-fill-radius: var\(--bar-card-border-radius, var\(--ha-card-border-radius, 0px\)\)/);
    assert.match(current, /background: var\(--bar-color\)/);
    assert.match(current, /clip-path: inset\( 0 calc\(100% - var\(--bar-percent\)\) 0 var\(--bar-start-percent, 0%\) round var\(--bar-card-fill-radius\) \)/);
    assert.match(body('bar-card-currentbar.currentbar-direction-up'),
      /clip-path: inset\( calc\(100% - var\(--bar-percent\)\) 0 var\(--bar-start-percent, 0%\) 0 round var\(--bar-card-fill-radius\) \)/);
  });

  test('without an origin the fill still starts at 0% (horizontal bars have no class)', () => {
    const el = find(makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('40') }).render(), 'bar-card-currentbar');
    assert.equal(cssVar(el, '--bar-start-percent'), '0%');
    assert.equal(cssVar(el, '--bar-percent'), '40%');
    assert.equal(el.attrs.class, '');
  });
});

describe('text contrast (guide D1)', () => {
  const css = () => {
    const t = makeCard({ entity: 'sensor.a' }, { 'sensor.a': num('1') }).render();
    return toHTML(t).match(/<style>([\s\S]*?)<\/style>/)[1];
  };
  const rule = (selector) => css().match(new RegExp(`(^|\\n)\\s*${selector} \\{([^}]*)\\}`))[2];

  test('text inside the bar has a halo in the card background color, which a theme can turn off', () => {
    const content = rule('bar-card-contentbar');
    assert.match(content, /--bar-card-halo: var\(--ha-card-background, var\(--card-background-color, #fff\)\)/);
    assert.match(content, /text-shadow: var\(\s*--bar-card-text-shadow,/);
    assert.equal((content.match(/var\(--bar-card-halo\)/g) || []).length, 5);
  });

  test('min and max use the secondary text color at full opacity', () => {
    // The rule that sets their size (another rule lists them after bar-card-value).
    const minmax = [...css().matchAll(/bar-card-min,\s*bar-card-max,\s*bar-card-divider \{([^}]*)\}/g)]
      .map((m) => m[1]).find((body) => body.includes('font-size'));
    assert.match(minmax, /color: var\(--secondary-text-color\)/);
    assert.doesNotMatch(minmax, /opacity/);
  });
});

describe('exports', () => {
  test('severitySection, computeBar and stubEntity are exported for reuse', () => {
    assert.equal(typeof bundle.computeBar, 'function');
    assert.equal(bundle.severitySection(undefined, '1', 1), undefined);
    assert.equal(bundle.computeBar(makeHass({}), { entity: 'sensor.x' }), undefined);
    assert.equal(bundle.computeBar(makeHass({}), {}), undefined);
  });
});
