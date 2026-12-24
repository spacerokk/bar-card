import { noChange } from 'lit';
import { Directive, directive, ElementPart, PartType, type PartInfo } from 'lit/directive.js';

export type BarAction = 'tap' | 'hold' | 'double_tap';

export interface ActionHandlerOptions {
  hasDoubleClick: boolean;
}

export const HOLD_MS = 500;
export const DOUBLE_TAP_MS = 250;

interface BoundElement extends HTMLElement {
  _barActionOptions?: ActionHandlerOptions;
  _barActionBound?: boolean;
}

/**
 * Turns pointer and keyboard input on a bar into tap, hold and double_tap, fired as an
 * `action` event with `detail.action`. Options are read when an event happens, so a config
 * change (a double tap action added in the editor) applies without binding again.
 *
 * Keyboard: Enter or Space is a tap, Shift+Enter a hold (guide D4: an action reachable only
 * by long-press needs a keyboard equivalent).
 */
export function bindActionHandler(element: BoundElement, options: ActionHandlerOptions): void {
  element._barActionOptions = options;
  if (element._barActionBound) return;
  element._barActionBound = true;

  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  let tapTimer: ReturnType<typeof setTimeout> | undefined;
  let held = false;
  let pressed = false;

  const fire = (action: BarAction): void => {
    element.dispatchEvent(new CustomEvent('action', { detail: { action }, bubbles: false, composed: false }));
  };

  const cancel = (): void => {
    clearTimeout(holdTimer);
    holdTimer = undefined;
    pressed = false;
  };

  const release = (): void => {
    const wasHeld = held;
    cancel();
    held = false;
    if (wasHeld) {
      fire('hold');
    } else if (element._barActionOptions?.hasDoubleClick) {
      if (tapTimer !== undefined) {
        clearTimeout(tapTimer);
        tapTimer = undefined;
        fire('double_tap');
      } else {
        tapTimer = setTimeout(() => {
          tapTimer = undefined;
          fire('tap');
        }, DOUBLE_TAP_MS);
      }
    } else {
      fire('tap');
    }
  };

  element.addEventListener('pointerdown', (ev: Event) => {
    if ((ev as PointerEvent).button > 0) return;
    pressed = true;
    held = false;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      held = true;
    }, HOLD_MS);
  });
  element.addEventListener('pointerup', () => {
    if (pressed) release();
  });
  // A scroll or a pointer leaving the bar is not a tap.
  element.addEventListener('pointercancel', cancel);
  element.addEventListener('pointerleave', cancel);
  // A long press on touch screens opens the context menu; hold replaces it.
  element.addEventListener('contextmenu', (ev: Event) => ev.preventDefault());
  element.addEventListener('keydown', (ev: Event) => {
    const key = ev as KeyboardEvent;
    if (key.repeat || (key.key !== 'Enter' && key.key !== ' ')) return;
    key.preventDefault();
    fire(key.key === 'Enter' && key.shiftKey ? 'hold' : 'tap');
  });
}

class ActionHandlerDirective extends Directive {
  constructor(partInfo: PartInfo) {
    super(partInfo);
    if (partInfo.type !== PartType.ELEMENT) {
      throw new Error('actionHandler must be used on an element');
    }
  }

  update(part: ElementPart, [options]: [ActionHandlerOptions]) {
    bindActionHandler(part.element as HTMLElement, options);
    return noChange;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  render(_options: ActionHandlerOptions) {
    return noChange;
  }
}

export const actionHandler = directive(ActionHandlerDirective);
