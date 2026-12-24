import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { makeEditor, makeHass, stateObj, lastConfig, BarCardEditor } from './helpers/env.mjs';
import { elements, find, findAll, selector, toggle, visibleText, toHTML } from './helpers/template.mjs';

const BASE = { type: 'custom:bar-card' };
const single = (extra = {}) => makeEditor({ ...BASE, entity: 'sensor.a', ...extra });
const multi = (entities = ['sensor.a', { entity: 'sensor.b', name: 'B' }], extra = {}) => makeEditor({ ...BASE, entities, ...extra });
const change = (t, label, value) => selector(t, label).attrs['@value-changed']({ detail: { value } });
const flip = (t, label, checked) => toggle(t, label).attrs['@change']({ target: { checked } });
// Full inner text of each element with this tag, in document order (an element's .text stops
// at its first child, so a visually hidden suffix or slotted label is not in it).
const innerTexts = (t, tag) => [...toHTML(t).matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}\\s*>`, 'g'))]
  .map((m) => m[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim());
const buttonsByText = (t, text) => {
  const names = innerTexts(t, 'ha-button');
  return findAll(t, 'ha-button').filter((_, i) => names[i].startsWith(text));
};
const buttonByText = (t, text) => {
  const found = buttonsByText(t, text);
  if (!found.length) throw new Error(`No <ha-button> named ${text}`);
  return found[0];
};
const input = (t, label) => find(t, 'input', (el) => el.attrs['aria-label'] === label);

// A shadow root stand-in that records which control got focus.
function trackFocus(editor, disabled = []) {
  const focused = [];
  editor.shadowRoot = {
    querySelector: (sel) => {
      const key = sel.match(/data-focus-key="([^"]+)"/)[1];
      return { focus: () => focused.push(key), hasAttribute: (name) => name === 'disabled' && disabled.includes(key) };
    },
  };
  return focused;
}

describe('rendering', () => {
  test('nothing without config or hass', () => {
    const editor = new BarCardEditor();
    assert.equal(typeof editor.render(), 'symbol');
    editor.setConfig({ ...BASE });
    assert.equal(typeof editor.render(), 'symbol');
  });

  test('uses only current HA components (guide Part 1)', () => {
    const tags = new Set(elements(multi().render()).map((el) => el.tag));
    for (const bad of ['ha-textfield', 'mwc-button', 'paper-input', 'paper-dropdown-menu', 'paper-item']) {
      assert.equal(tags.has(bad), false, bad);
    }
    assert.ok(tags.has('ha-selector') && tags.has('ha-switch') && tags.has('ha-button'));
  });

  test('a later setConfig (a YAML edit) shows the new values (A11)', () => {
    const editor = single({ title: 'Old' });
    editor.setConfig({ ...BASE, entity: 'sensor.a', title: 'New' });
    assert.equal(selector(editor.render(), 'Title').attrs['.value'], 'New');
  });
});

describe('accessibility', () => {
  const editor = multi(['sensor.a'], { severity: [{ from: 0, to: 10, color: 'red' }, { text: 'on', color: '#zz' }] });
  const t = editor.render();

  test('every ha-selector sets required; only entity pickers are required (A3)', () => {
    const selectors = findAll(t, 'ha-selector');
    assert.ok(selectors.length > 20);
    for (const s of selectors) {
      assert.equal(typeof s.attrs['.required'], 'boolean', s.attrs['.label']);
      assert.equal(s.attrs['.required'], s.attrs['.label'] === 'Entity', s.attrs['.label']);
      assert.ok(s.attrs['.label'], 'every selector has a label');
    }
  });

  test('every switch is named by slotted text and aria-label (A1)', () => {
    const switches = findAll(t, 'ha-switch');
    const slotted = innerTexts(t, 'ha-switch');
    assert.ok(switches.length >= 5);
    switches.forEach((s, i) => {
      assert.ok(s.attrs['aria-label']);
      assert.equal(slotted[i], s.attrs['aria-label']);
    });
    assert.match(toHTML(t), /<ha-switch[^>]*><span class="visually-hidden">Hide bar \(severity 1\)<\/span><\/ha-switch/);
  });

  test('every raw input has a name that includes its row (A1)', () => {
    const inputs = findAll(t, 'input');
    assert.equal(inputs.length, 10);
    for (const i of inputs) assert.match(i.attrs['aria-label'], /^Severity \d /);
  });

  test('repeated buttons have distinct names (A2)', () => {
    const names = innerTexts(t, 'ha-button').filter((n) => n.startsWith('Remove'));
    assert.deepEqual(names, ['Remove sensor.a', 'Remove severity 1', 'Remove severity 2']);
    assert.deepEqual(innerTexts(t, 'ha-button').filter((n) => n.startsWith('Move')), ['Move up sensor.a', 'Move down sensor.a']);
  });

  test('an invalid severity color is an error in text, tied to the input (A7)', () => {
    const color = input(t, 'Severity 2 color');
    assert.equal(color.attrs['aria-invalid'], 'true');
    assert.equal(color.attrs['aria-describedby'], 'severity-color-error-1');
    assert.match(visibleText(t), /Error: Severity 2 color is not a valid color/);
    const ok = input(t, 'Severity 1 color');
    assert.equal(ok.attrs['aria-invalid'], 'false');
    assert.equal(typeof ok.attrs['aria-describedby'], 'symbol');
  });

  test('an invalid card color shows an error in an always-present live region (A7)', () => {
    const regions = (tpl) => findAll(tpl, 'div', (el) => el.attrs.class === 'error-text');
    assert.equal(regions(t)[0].attrs['aria-live'], 'polite');
    const bad = single({ color: 'notacolor' }).render();
    assert.match(visibleText(bad), /Error: Color is not a valid color/);
    assert.doesNotMatch(visibleText(single({ color: '#ff000080' }).render()), /Error/);
    assert.doesNotMatch(visibleText(single().render()), /Error/);
    // No whitespace around the message, so .error-text:empty hides the red bar while valid
    // (seen on ha-test 2026-12-24: a red tick under every Color field).
    assert.match(toHTML(single().render()), /<div class="error-text" aria-live="polite"><\/div>/);
  });
});

describe('entities', () => {
  test('single entity: picker, name, icon and attribute set top-level keys', () => {
    const editor = single();
    let t = editor.render();
    assert.equal(selector(t, 'Entity').attrs['.required'], true);
    change(t, 'Entity', 'sensor.b');
    assert.equal(lastConfig(editor).entity, 'sensor.b');
    t = editor.render();
    change(t, 'Name', 'Power');
    change(editor.render(), 'Icon', 'mdi:flash');
    change(editor.render(), 'Attribute', 'level');
    assert.deepEqual(lastConfig(editor), { ...BASE, entity: 'sensor.b', name: 'Power', icon: 'mdi:flash', attribute: 'level' });
    change(editor.render(), 'Attribute', undefined);
    assert.equal('attribute' in lastConfig(editor), false);
    assert.equal(selector(editor.render(), 'Attribute').attrs['.selector'].attribute.entity_id, 'sensor.b');
  });

  test('Add turns a single entity into a list, keeping it first', () => {
    const editor = single({ name: 'Kept' });
    buttonByText(editor.render(), 'Add entity').attrs['@click'].call(editor);
    assert.deepEqual(lastConfig(editor), { ...BASE, name: 'Kept', entities: [{ entity: 'sensor.a' }, { entity: '' }] });
    const empty = makeEditor({ ...BASE });
    buttonByText(empty.render(), 'Add entity').attrs['@click'].call(empty);
    assert.deepEqual(lastConfig(empty).entities, [{ entity: '' }]);
    const blank = makeEditor({ ...BASE });
    assert.equal(selector(blank.render(), 'Entity').attrs['.value'], '');
    const list = multi(['sensor.a']);
    buttonByText(list.render(), 'Add entity').attrs['@click'].call(list);
    assert.deepEqual(lastConfig(list).entities, [{ entity: 'sensor.a' }, { entity: '' }]);
  });

  test('a list shows one panel per entity, titled by name, entity or number', () => {
    const t = multi(['sensor.a', { entity: 'sensor.b', name: 'B' }, { name: '' }]).render();
    const headers = findAll(t, 'ha-expansion-panel').map((p) => p.attrs['.header']);
    assert.deepEqual(headers.slice(0, 3), ['sensor.a', 'B', 'Entity 3']);
    assert.match(visibleText(t), /Each entity is one bar/);
    assert.match(visibleText(multi([]).render()), /No entities yet/);
  });

  test('entity fields write to that entity; blank removes the key; strings become objects', () => {
    const editor = multi();
    const fields = (label) => findAll(editor.render(), 'ha-selector', (el) => el.attrs['.label'] === label);
    fields('Name')[0].attrs['@value-changed']({ detail: { value: 'First' } });
    assert.deepEqual(lastConfig(editor).entities[0], { entity: 'sensor.a', name: 'First' });
    fields('Name')[1].attrs['@value-changed']({ detail: { value: '' } });
    assert.deepEqual(lastConfig(editor).entities[1], { entity: 'sensor.b' });
    fields('Entity')[1].attrs['@value-changed']({ detail: { value: 'sensor.c' } });
    fields('Icon')[0].attrs['@value-changed']({ detail: { value: 'mdi:x' } });
    fields('Attribute')[0].attrs['@value-changed']({ detail: { value: 'a1' } });
    fields('Color')[0].attrs['@value-changed']({ detail: { value: 'red' } });
    fields('Minimum')[0].attrs['@value-changed']({ detail: { value: '5' } });
    fields('Maximum')[0].attrs['@value-changed']({ detail: { value: 'sensor.max' } });
    fields('Target')[0].attrs['@value-changed']({ detail: { value: ' ' } });
    fields('Zero point')[1].attrs['@value-changed']({ detail: { value: '-5' } });
    assert.equal(lastConfig(editor).entities[1].origin, -5);
    fields('Zero point')[1].attrs['@value-changed']({ detail: { value: '' } });
    fields('Decimal places')[0].attrs['@value-changed']({ detail: { value: 2 } });
    fields('Unit')[0].attrs['@value-changed']({ detail: { value: 'kW' } });
    assert.deepEqual(lastConfig(editor).entities, [
      { entity: 'sensor.a', name: 'First', icon: 'mdi:x', attribute: 'a1', color: 'red', min: 5, max: 'sensor.max', decimal: 2, unit_of_measurement: 'kW' },
      { entity: 'sensor.c' },
    ]);
    // An entity panel's attribute picker lists that entity's attributes; a blank entity lists none.
    assert.equal(fields('Attribute')[1].attrs['.selector'].attribute.entity_id, 'sensor.c');
    const blank = multi([{ name: 'x' }]);
    assert.equal(findAll(blank.render(), 'ha-selector', (el) => el.attrs['.label'] === 'Attribute')[0].attrs['.selector'].attribute.entity_id, '');
    assert.equal(findAll(blank.render(), 'ha-selector', (el) => el.attrs['.label'] === 'Entity')[0].attrs['.value'], '');
  });

  test('Remove deletes the entity and moves focus to Add (A6)', () => {
    const editor = multi();
    const focused = trackFocus(editor);
    buttonByText(editor.render(), 'Remove sensor.a').attrs['@click']();
    assert.deepEqual(lastConfig(editor).entities, [{ entity: 'sensor.b', name: 'B' }]);
    assert.deepEqual(focused, ['add-entity']);
  });

  test('Move up and down reorder; the end buttons are disabled; focus follows the row', () => {
    const editor = multi(['sensor.a', 'sensor.b', 'sensor.c']);
    let t = editor.render();
    const ups = buttonsByText(t, 'Move up');
    const downs = buttonsByText(t, 'Move down');
    assert.deepEqual(ups.map((b) => b.attrs['?disabled']), [true, false, false]);
    assert.deepEqual(downs.map((b) => b.attrs['?disabled']), [false, false, true]);
    const focused = trackFocus(editor, ['move-up-0']);
    ups[1].attrs['@click']();
    assert.deepEqual(lastConfig(editor).entities.map((e) => e.entity), ['sensor.b', 'sensor.a', 'sensor.c']);
    assert.deepEqual(focused, ['remove-entity-0']);
    t = editor.render();
    buttonsByText(t, 'Move down')[1].attrs['@click']();
    assert.deepEqual(lastConfig(editor).entities.map((e) => e.entity), ['sensor.b', 'sensor.c', 'sensor.a']);
    assert.deepEqual(focused, ['remove-entity-0', 'move-down-2']);
  });

  test('focus is skipped when no control is found', () => {
    const editor = multi();
    editor.shadowRoot = { querySelector: () => null };
    assert.doesNotThrow(() => buttonByText(editor.render(), 'Remove sensor.a').attrs['@click']());
    const none = multi();
    assert.doesNotThrow(() => buttonByText(none.render(), 'Remove sensor.a').attrs['@click']());
  });
});

describe('card and value settings', () => {
  test('text and number fields; cleared numbers remove the key (B14)', () => {
    const editor = single();
    change(editor.render(), 'Title', 'Power');
    change(editor.render(), 'Color', 'var(--red-color)');
    change(editor.render(), 'Height', '40');
    change(editor.render(), 'Width', '70%');
    change(editor.render(), 'Direction', 'up');
    change(editor.render(), 'Minimum', '-5.5');
    change(editor.render(), 'Maximum', 'sensor.max');
    change(editor.render(), 'Target', '0');
    change(editor.render(), 'Zero point', '0');
    change(editor.render(), 'Corner radius', '8');
    change(editor.render(), 'Decimal places', '1');
    change(editor.render(), 'Unit', '%');
    assert.deepEqual(lastConfig(editor), {
      ...BASE, entity: 'sensor.a', title: 'Power', color: 'var(--red-color)', height: 40, width: '70%', direction: 'up',
      min: -5.5, max: 'sensor.max', target: 0, origin: 0, border_radius: 8, decimal: 1, unit_of_measurement: '%',
    });
    change(editor.render(), 'Zero point', 'sensor.zero');
    change(editor.render(), 'Corner radius', '0.5em');
    assert.equal(lastConfig(editor).origin, 'sensor.zero');
    assert.equal(lastConfig(editor).border_radius, '0.5em');
    change(editor.render(), 'Zero point', '');
    change(editor.render(), 'Corner radius', '');
    assert.equal('origin' in lastConfig(editor), false);
    assert.equal('border_radius' in lastConfig(editor), false);
    change(editor.render(), 'Decimal places', undefined);
    change(editor.render(), 'Height', '3em');
    change(editor.render(), 'Target', null);
    change(editor.render(), 'Title', undefined);
    const config = lastConfig(editor);
    assert.equal('decimal' in config, false);
    assert.equal('target' in config, false);
    assert.equal('title' in config, false);
    assert.equal(config.height, '3em');
    change(editor.render(), 'Decimal places', 'abc');
    assert.equal('decimal' in lastConfig(editor), false);
  });

  test('fields show the current values and defaults', () => {
    const t = single({ height: 30, min: 0, direction: undefined, title: null }).render();
    assert.equal(selector(t, 'Height').attrs['.value'], '30');
    assert.equal(selector(t, 'Minimum').attrs['.value'], '0');
    assert.equal(selector(t, 'Direction').attrs['.value'], 'right');
    assert.equal(selector(t, 'Title').attrs['.value'], '');
  });

  test('columns and one-row stacking only for a list', () => {
    assert.equal(findAll(single().render(), 'ha-selector', (el) => el.attrs['.label'] === 'Columns').length, 0);
    const editor = multi();
    change(editor.render(), 'Columns', 2);
    flip(editor.render(), 'All bars on one row', true);
    assert.equal(lastConfig(editor).columns, 2);
    assert.equal(lastConfig(editor).stack, 'horizontal');
    assert.equal(toggle(editor.render(), 'All bars on one row').attrs['.checked'], true);
    flip(editor.render(), 'All bars on one row', false);
    assert.equal('stack' in lastConfig(editor), false);
  });

  test('switches set true or remove the key', () => {
    const editor = single();
    for (const [label, key] of [
      ['Entity row (no card background)', 'entity_row'],
      ['Limit value to min and max', 'limit_value'],
      ['Show remaining (max minus value)', 'complementary'],
    ]) {
      flip(editor.render(), label, true);
      assert.equal(lastConfig(editor)[key], true, key);
      assert.equal(toggle(editor.render(), label).attrs['.checked'], true);
      flip(editor.render(), label, false);
      assert.equal(key in lastConfig(editor), false, key);
    }
  });
});

describe('positions, animation and actions', () => {
  test('positions show the card defaults and write into positions', () => {
    const editor = single();
    const t = editor.render();
    assert.deepEqual(
      ['Icon', 'Change indicator', 'Name', 'Min / max', 'Value'].map((l) => findAll(t, 'ha-selector', (el) => el.attrs['.label'] === l).at(-1).attrs['.value']),
      ['outside', 'outside', 'inside', 'off', 'inside'],
    );
    change(t, 'Min / max', 'outside');
    assert.deepEqual(lastConfig(editor).positions, { minmax: 'outside' });
    change(editor.render(), 'Value', 'off');
    assert.deepEqual(lastConfig(editor).positions, { minmax: 'outside', value: 'off' });
    assert.equal(selector(editor.render(), 'Value').attrs['.value'], 'off');
    change(editor.render(), 'Min / max', '');
    change(editor.render(), 'Value', undefined);
    assert.equal('positions' in lastConfig(editor), false);
  });

  test('animation switch and speed', () => {
    const editor = single();
    assert.equal(selector(editor.render(), 'Animation speed (seconds)').attrs['.value'], 5);
    flip(editor.render(), 'Animate value changes', true);
    change(editor.render(), 'Animation speed (seconds)', 3);
    assert.deepEqual(lastConfig(editor).animation, { state: 'on', speed: 3 });
    flip(editor.render(), 'Animate value changes', false);
    change(editor.render(), 'Animation speed (seconds)', undefined);
    assert.equal('animation' in lastConfig(editor), false);
  });

  test('tap, hold and double tap actions', () => {
    const editor = single();
    const tap = { action: 'perform-action', perform_action: 'light.toggle' };
    change(editor.render(), 'Tap action', tap);
    change(editor.render(), 'Hold action', { action: 'none' });
    change(editor.render(), 'Double tap action', { action: 'toggle' });
    assert.deepEqual(lastConfig(editor).tap_action, tap);
    assert.equal(selector(editor.render(), 'Tap action').attrs['.selector'].ui_action !== undefined, true);
    change(editor.render(), 'Hold action', undefined);
    assert.equal('hold_action' in lastConfig(editor), false);
  });
});

describe('severity', () => {
  test('add, edit and remove rows; focus returns to Add', () => {
    const editor = single();
    assert.match(visibleText(editor.render()), /No severity rows/);
    buttonByText(editor.render(), 'Add severity').attrs['@click'].call(editor);
    assert.deepEqual(lastConfig(editor).severity, [{ from: 0, to: 100, color: 'red' }]);
    let t = editor.render();
    input(t, 'Severity 1 from').attrs['@change']({ target: { value: '10' } });
    input(editor.render(), 'Severity 1 to').attrs['@change']({ target: { value: '' } });
    input(editor.render(), 'Severity 1 text').attrs['@change']({ target: { value: 'on' } });
    input(editor.render(), 'Severity 1 icon').attrs['@change']({ target: { value: 'mdi:fire' } });
    input(editor.render(), 'Severity 1 color').attrs['@input']({ target: { value: '#00ff00' } });
    flip(editor.render(), 'Hide bar (severity 1)', true);
    assert.deepEqual(lastConfig(editor).severity, [{ from: 10, text: 'on', icon: 'mdi:fire', color: '#00ff00', hide: true }]);
    t = editor.render();
    assert.equal(input(t, 'Severity 1 from').attrs['.value'], '10');
    assert.equal(input(t, 'Severity 1 to').attrs['.value'], '');
    flip(t, 'Hide bar (severity 1)', false);
    assert.equal('hide' in lastConfig(editor).severity[0], false);
    const focused = trackFocus(editor);
    buttonByText(editor.render(), 'Remove').attrs['@click']();
    assert.equal('severity' in lastConfig(editor), false);
    assert.deepEqual(focused, ['add-severity']);
  });

  test('removing one of several rows keeps the rest', () => {
    const editor = single({ severity: [{ from: 0, to: 1, color: 'red' }, { from: 1, to: 2, color: 'blue' }] });
    buttonsByText(editor.render(), 'Remove')[0].attrs['@click']();
    assert.deepEqual(lastConfig(editor).severity, [{ from: 1, to: 2, color: 'blue' }]);
  });

  test('a missing color is an error; a severity that is not a list shows no rows', () => {
    const t = single({ severity: [{ from: 0, to: 1, text: null }] }).render();
    assert.equal(input(t, 'Severity 1 color').attrs['aria-invalid'], 'true');
    assert.equal(input(t, 'Severity 1 text').attrs['.value'], '');
    assert.match(visibleText(single({ severity: 'red' }).render()), /No severity rows/);
  });
});

describe('exports', () => {
  test('editor works with hass set later', () => {
    const editor = new BarCardEditor();
    editor.setConfig({ ...BASE, entity: 'sensor.a' });
    editor.hass = makeHass({ 'sensor.a': stateObj('1') });
    assert.ok(selector(editor.render(), 'Entity'));
  });
});
