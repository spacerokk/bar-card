import { test, describe, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { bundle, FakeHTMLElement, makeCard, stateObj } from './helpers/env.mjs';
import { backgrounds } from './helpers/card.mjs';

const { bindActionHandler } = bundle;

function setup(options = { hasDoubleClick: false }) {
  const el = new FakeHTMLElement();
  bindActionHandler(el, options);
  const actions = () => el.dispatchedEvents.filter((e) => e.type === 'action').map((e) => e.detail.action);
  const send = (type, props = {}) => {
    const ev = { type, button: 0, preventDefault: mock.fn(), ...props };
    (el.listeners[type] || []).forEach((fn) => fn(ev));
    return ev;
  };
  const click = () => { send('pointerdown'); send('pointerup'); };
  return { el, actions, send, click };
}

describe('pointer', () => {
  beforeEach(() => mock.timers.enable({ apis: ['setTimeout'] }));
  afterEach(() => mock.timers.reset());

  test('a click is a tap; the event does not leave the bar', () => {
    const { el, actions, click } = setup();
    click();
    assert.deepEqual(actions(), ['tap']);
    assert.equal(el.dispatchedEvents[0].bubbles, false);
  });

  test('a secondary button does nothing; pointerup without pointerdown does nothing', () => {
    const { actions, send } = setup();
    send('pointerdown', { button: 2 });
    send('pointerup');
    assert.deepEqual(actions(), []);
  });

  test('a press of 500 ms is a hold', () => {
    const { actions, send } = setup();
    send('pointerdown');
    mock.timers.tick(499);
    send('pointerup');
    send('pointerdown');
    mock.timers.tick(500);
    send('pointerup');
    assert.deepEqual(actions(), ['tap', 'hold']);
  });

  test('a cancelled or abandoned press is not a tap', () => {
    const { actions, send } = setup();
    send('pointerdown');
    send('pointercancel');
    send('pointerup');
    send('pointerdown');
    mock.timers.tick(600);
    send('pointerleave');
    send('pointerup');
    assert.deepEqual(actions(), []);
  });

  test('with a double tap action: two clicks are a double tap, one click a tap after 250 ms', () => {
    const { actions, click } = setup({ hasDoubleClick: true });
    click();
    mock.timers.tick(100);
    click();
    assert.deepEqual(actions(), ['double_tap']);
    click();
    mock.timers.tick(249);
    assert.deepEqual(actions(), ['double_tap']);
    mock.timers.tick(1);
    assert.deepEqual(actions(), ['double_tap', 'tap']);
  });

  test('binding again updates the options without adding listeners', () => {
    const { el, actions, click } = setup({ hasDoubleClick: true });
    bindActionHandler(el, { hasDoubleClick: false });
    assert.equal(el.listeners.pointerdown.length, 1);
    click();
    assert.deepEqual(actions(), ['tap']);
  });

  test('the long-press context menu is suppressed', () => {
    const { send } = setup();
    assert.equal(send('contextmenu').preventDefault.mock.callCount(), 1);
  });
});

describe('keyboard', () => {
  test('Enter and Space tap, Shift+Enter holds; repeats and other keys do nothing', () => {
    const { actions, send } = setup({ hasDoubleClick: true });
    const enter = send('keydown', { key: 'Enter' });
    assert.equal(enter.preventDefault.mock.callCount(), 1);
    send('keydown', { key: ' ' });
    send('keydown', { key: 'Enter', shiftKey: true });
    send('keydown', { key: ' ', shiftKey: true });
    send('keydown', { key: 'Enter', repeat: true });
    send('keydown', { key: 'a' });
    assert.deepEqual(actions(), ['tap', 'tap', 'hold', 'tap']);
  });
});

describe('directive', () => {
  const directiveOf = () => {
    const card = makeCard({ entity: 'sensor.a', double_tap_action: { action: 'toggle' } }, { 'sensor.a': stateObj('1') });
    const t = card.render();
    // The bar template's values include the directive result bound to bar-card-background.
    const findDirective = (tpl) => {
      for (const v of tpl.values ?? []) {
        if (v && v._$litDirective$) return v;
        if (Array.isArray(v)) for (const x of v) { const d = x && findDirective(x); if (d) return d; }
        if (v && v.values) { const d = findDirective(v); if (d) return d; }
      }
      return undefined;
    };
    assert.ok(backgrounds(t).length);
    return findDirective(t);
  };

  test('binds the bar element with the current options', () => {
    const result = directiveOf();
    assert.deepEqual(result.values, [{ hasDoubleClick: true }]);
    const Directive = result._$litDirective$;
    const instance = new Directive({ type: 6 });
    const el = new FakeHTMLElement();
    instance.update({ element: el }, result.values);
    assert.deepEqual(el._barActionOptions, { hasDoubleClick: true });
    assert.equal(typeof instance.render(result.values[0]), 'symbol');
  });

  test('refuses to bind anywhere but an element', () => {
    const Directive = directiveOf()._$litDirective$;
    assert.throws(() => new Directive({ type: 1 }), /must be used on an element/);
  });
});
