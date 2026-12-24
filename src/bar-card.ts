import './editor';

import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import type {
  ActionConfig,
  BarCardConfig,
  HassEntity,
  HomeAssistant,
  LovelaceCardEditor,
  SeveritySection,
} from './types';
import { localize } from './localize/localize';
import {
  createConfigArray,
  decimalsOf,
  fireEvent,
  formatNumber,
  mergeDeep,
  referencedEntities,
  resolveNumber,
  toNumber,
  toPrecision,
} from './helpers';
import { styles } from './styles';
import { actionHandler } from './action-handler';

export { bindActionHandler } from './action-handler';

declare const CARD_VERSION: string;

const DEFAULTS = {
  animation: { state: 'off', speed: 5 },
  color: 'var(--bar-card-color, var(--primary-color))',
  columns: 1,
  direction: 'right',
  max: 100,
  min: 0,
  positions: { icon: 'outside', indicator: 'outside', name: 'inside', minmax: 'off', value: 'inside' },
};

// States that mean "no reading": an empty bar, never a full one.
const NO_READING = new Set(['unavailable', 'unknown']);

const REVERSE_DIRECTIONS = new Set(['right-reverse', 'left-reverse', 'up-reverse', 'down-reverse']);

/** Everything one bar shows, worked out from its config and the entity's state. */
export interface BarModel {
  config: BarCardConfig;
  stateObj: HassEntity;
  /** The state or attribute value as the entity reports it. */
  raw: string;
  /** The reading as a number (after limit_value), or NaN for text states. */
  value: number;
  /** The value text shown on the bar (rounded, complementary applied, or translated text). */
  display: string;
  unit: string;
  name: string;
  /** An explicit icon, or undefined for the entity's own icon (ha-state-icon). */
  icon: string | undefined;
  color: string;
  min: number;
  max: number;
  /** Min and max in the user's number format, for the min/max labels. */
  minText: string;
  maxText: string;
  /** Where the value sits on the bar, 0-100 (reverse directions counted from the far end). */
  percent: number;
  /** Where the fill starts when an origin inside the range is set, else undefined. */
  originPercent: number | undefined;
  /** The filled part of the bar: from fillStart to fillEnd percent. */
  fillStart: number;
  fillEnd: number;
  targetPercent: number | undefined;
  hidden: boolean;
}

interface IndicatorMemory {
  value: number;
  text: string;
  toggle: boolean;
  animation: string;
}

// An unset tap or hold action still does something: HA opens more-info.
const isActive = (action: ActionConfig | undefined): boolean => (action?.action ?? 'more-info') !== 'none';

function percentOf(value: number, min: number, max: number, direction: string): number {
  const pct = Math.min(100, Math.max(0, (100 * (value - min)) / (max - min)));
  return REVERSE_DIRECTIONS.has(direction) ? 100 - pct : pct;
}

/** The last severity section that matches: text sections by the raw state, the others by range. */
export function severitySection(sections: SeveritySection[] | undefined, raw: string, value: number): SeveritySection | undefined {
  if (!Array.isArray(sections)) return undefined;
  let match: SeveritySection | undefined;
  for (const section of sections) {
    if (section.text !== undefined && section.text !== null) {
      if (String(section.text) === raw) match = section;
    } else if (!Number.isNaN(value) && value >= toNumber(section.from) && value <= toNumber(section.to)) {
      match = section;
    }
  }
  return match;
}

/** Work out one bar. Returns undefined when the entity is missing from hass.states. */
export function computeBar(hass: HomeAssistant, config: BarCardConfig): BarModel | undefined {
  const stateObj = config.entity ? hass.states[config.entity] : undefined;
  if (!stateObj) return undefined;

  const attrValue = config.attribute ? stateObj.attributes[config.attribute] : stateObj.state;
  // A missing attribute is no reading, not a full bar.
  const raw = attrValue === undefined || attrValue === null ? 'unknown' : String(attrValue);
  let value = toNumber(attrValue);

  let max = resolveNumber(hass, config.max);
  let min = resolveNumber(hass, config.min);
  if (Number.isNaN(max)) max = 0;
  if (Number.isNaN(min)) min = 0;
  // Keep max above min; a max entity that is unavailable resolves to 0.
  if (max <= min) {
    if (max === 0 && min === 0) max = 100;
    else max = min + Math.max(1, Math.abs(min) * 0.1);
  }

  if (config.limit_value && !Number.isNaN(value)) {
    value = Math.min(Math.max(value, min), max);
  }

  // Decimal places: the card's `decimal`, else the entity's display precision (state only).
  const precision = toPrecision(config.decimal)
    ?? (config.attribute ? undefined : toPrecision(hass.entities?.[config.entity!]?.display_precision));

  let display: string;
  if (Number.isNaN(value)) {
    display = config.attribute
      ? hass.formatEntityAttributeValue?.(stateObj, config.attribute, attrValue) ?? raw
      : hass.formatEntityState?.(stateObj) ?? raw;
  } else if (config.complementary) {
    // Without a precision, round to the inputs' own decimals so 1 - 0.9 shows 0.1, not 0.09999999999999998.
    display = formatNumber(max - value, precision ?? Math.max(decimalsOf(attrValue), decimalsOf(max)), hass.locale);
  } else {
    // Without a precision, as many decimals as the entity reports ("42.50" keeps two), or as clamped.
    const reported = value === toNumber(attrValue) ? attrValue : value;
    display =
      precision === undefined && /e/i.test(String(reported))
        ? String(reported) // exponent notation ("1e+21") is shown as reported
        : formatNumber(value, precision ?? decimalsOf(reported), hass.locale);
  }

  // Severity and the trend indicator follow the value as shown, before complementary.
  const shownValue = precision !== undefined && !Number.isNaN(value) ? Number(value.toFixed(precision)) : value;
  const section = severitySection(config.severity, raw, shownValue);

  let color: string;
  if (section?.color) color = section.color;
  else if (raw === 'unavailable') color = `var(--bar-card-disabled-color, ${config.color})`;
  else color = config.color;

  const unit = Number.isNaN(value)
    ? ''
    : config.unit_of_measurement ?? (config.attribute ? '' : String(stateObj.attributes.unit_of_measurement ?? ''));

  let percent: number;
  if (!Number.isNaN(value)) percent = percentOf(value, min, max, config.direction);
  else percent = NO_READING.has(raw) ? 0 : 100;

  const target = resolveNumber(hass, config.target);

  // An origin above the minimum fills from there to the value, both ways (issue #11):
  // with -12000 to 12000 and origin 0, 3000 fills 50-62.5% and -3000 fills 37.5-50%.
  const origin = resolveNumber(hass, config.origin);
  const originPercent =
    !Number.isNaN(origin) && origin > min ? percentOf(Math.min(origin, max), min, max, config.direction) : undefined;
  let fillStart = 0;
  let fillEnd = percent;
  if (originPercent !== undefined) {
    const from = Number.isNaN(value) ? originPercent : percent;
    fillStart = Math.min(originPercent, from);
    fillEnd = Math.max(originPercent, from);
  }

  return {
    config,
    stateObj,
    raw,
    value: shownValue,
    display,
    unit,
    name: config.name ?? String(stateObj.attributes.friendly_name ?? config.entity),
    icon: section?.icon || config.icon || undefined,
    color,
    min,
    max,
    minText: formatNumber(min, decimalsOf(min), hass.locale),
    maxText: formatNumber(max, decimalsOf(max), hass.locale),
    percent,
    originPercent,
    fillStart,
    fillEnd,
    targetPercent: Number.isNaN(target) ? undefined : percentOf(target, min, max, config.direction),
    hidden: section?.hide === true,
  };
}

/** The first sensor with a numeric state, for a new card added from the card picker. */
export function stubEntity(hass?: HomeAssistant): string {
  if (!hass) return '';
  const ids = Object.keys(hass.states).filter((id) => id.startsWith('sensor.'));
  return ids.find((id) => !Number.isNaN(toNumber(hass.states[id].state))) ?? ids[0] ?? '';
}

export class BarCard extends LitElement {
  public static async getConfigElement(): Promise<LovelaceCardEditor> {
    return document.createElement('bar-card-editor') as unknown as LovelaceCardEditor;
  }

  public static getStubConfig(hass?: HomeAssistant): object {
    return { entity: stubEntity(hass) };
  }

  @property({ attribute: false }) public hass?: HomeAssistant;
  // Set by HA in a sections view ('grid'); with rows set in the Layout tab the card fills its slot.
  @property({ attribute: false }) public layout?: string;
  @state() private _config?: BarCardConfig;
  private _configArray: BarCardConfig[] = [];
  private _indicators = new Map<string, IndicatorMemory>();

  public setConfig(config: BarCardConfig): void {
    if (!config || typeof config !== 'object' || (config.entities !== undefined && !Array.isArray(config.entities))) {
      throw new Error(localize('common.invalid_configuration', this.hass));
    }
    const merged = mergeDeep(DEFAULTS, config as unknown as Record<string, unknown>) as unknown as BarCardConfig;
    // stack: horizontal puts every bar on one row.
    if (merged.stack === 'horizontal' && Array.isArray(merged.entities)) merged.columns = merged.entities.length;
    this._config = merged;
    this._configArray = createConfigArray(merged);
  }

  // Repaint only when one of the entities a bar reads changed (or the config, layout or
  // language). The max, min and target entities count too: a bar scaled by an entity
  // stayed stale when only that entity changed.
  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this._config) return false;
    if ([...changedProps.keys()].some((key) => key !== 'hass')) return true;
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    if (!oldHass || !this.hass) return true;
    if (oldHass.locale?.language !== this.hass.locale?.language) return true;
    return this._configArray.some((config) =>
      referencedEntities(config).some((id) => oldHass.states[id] !== this.hass!.states[id]));
  }

  private _columns(): number {
    const columns = Math.floor(toNumber(this._config?.columns));
    return columns >= 1 ? columns : 1;
  }

  // Indicator text and animation class for a bar, updated only when its value changes, so
  // a repaint for another bar does not cut its fade short.
  private _indicator(key: string, value: number): IndicatorMemory {
    const memory = this._indicators.get(key) ?? { value: NaN, text: '', toggle: false, animation: '' };
    if (Number.isNaN(value)) {
      memory.text = '';
    } else if (!Number.isNaN(memory.value) && value !== memory.value) {
      const up = value > memory.value;
      memory.text = up ? '▲' : '▼';
      memory.animation = up ? 'increase' : 'decrease';
      memory.toggle = !memory.toggle;
    }
    memory.value = value;
    this._indicators.set(key, memory);
    return memory;
  }

  private _fireAction(config: BarCardConfig, action: string): void {
    const actionConfig: Record<string, unknown> = { entity: config.entity };
    for (const key of ['tap_action', 'hold_action', 'double_tap_action'] as const) {
      if (config[key]) actionConfig[key] = config[key];
    }
    // HA's own action handling (HA 2023.7+): every action type, confirmations and defaults
    // (tap and hold open more-info) behave as on HA's own cards.
    fireEvent(this, 'hass-action', { config: actionConfig, action });
  }

  protected render(): TemplateResult | typeof nothing {
    if (!this._config || !this.hass) return nothing;
    const config = this._config;
    const fill = this.layout === 'grid' && config.grid_options?.rows !== undefined && config.grid_options.rows !== 'auto';

    return html`
      <ha-card
        class=${fill ? 'fill' : ''}
        .header=${config.title ? config.title : undefined}
        style="${config.entity_row ? 'background: #0000; box-shadow: none;' : ''}"
      >
        <div
          id="states"
          class="card-content"
          style="${config.entity_row ? 'padding: 0px;' : ''} ${config.direction == 'up' ? '' : 'flex-grow: 0;'}"
        >
          ${this._renderRows()}
        </div>
      </ha-card>
      ${styles}
    `;
  }

  private _renderRows(): TemplateResult[] {
    const columns = this._columns();
    const rows: TemplateResult[][] = [];
    this._configArray.forEach((config, index) => {
      const rowIndex = Math.floor(index / columns);
      rows[rowIndex] ??= [];
      const bar = this._renderBar(config, index);
      if (bar) rows[rowIndex].push(bar);
    });
    return rows.map((row) => html`<bar-card-row style="flex-direction: row;">${row}</bar-card-row>`);
  }

  private _renderBar(config: BarCardConfig, index: number): TemplateResult | undefined {
    const hass = this.hass!;
    if (!config.entity) {
      return html`<div class="warning" style="margin-bottom: 8px;">${localize('common.no_entity', hass)}</div>`;
    }
    const bar = computeBar(hass, config);
    if (!bar) {
      return html`
        <div class="warning" style="margin-bottom: 8px;">
          ${localize('common.entity_not_available', hass)}: ${config.entity}
        </div>
      `;
    }
    if (bar.hidden) return undefined;

    const up = config.direction == 'up';
    const positions = config.positions;
    const indicator = this._indicator(`${index}:${config.entity}`, bar.value);

    // Pixel height: the configured height, else two lines of text.
    const barHeight: string | number = config.height ?? Math.round(this._lineHeightPx() * 2);

    let alignItems = 'stretch';
    let backgroundMargin = up ? '0px' : '0px 0px 0px 13px';
    const barDirection = up ? 'top' : 'right';
    const flexDirection = up ? 'column-reverse' : 'row';
    const markerDirection = up ? 'bottom' : 'left';
    const markerStyle = up ? 'height: 2px; width: 100%;' : 'height: 100%; width: 2px;';

    const iconTemplate = html`
      <bar-card-iconbar>
        ${bar.icon
          ? html`<ha-icon icon="${bar.icon}" aria-hidden="true"></ha-icon>`
          : html`<ha-state-icon .hass=${hass} .stateObj=${bar.stateObj} aria-hidden="true"></ha-state-icon>`}
      </bar-card-iconbar>
    `;
    let iconOutside;
    let iconInside;
    switch (positions.icon) {
      case 'outside':
        iconOutside = iconTemplate;
        break;
      case 'inside':
        iconInside = iconTemplate;
        backgroundMargin = '0px';
        break;
      case 'off':
        backgroundMargin = '0px';
        break;
    }

    let nameOutside;
    let nameInside;
    switch (positions.name) {
      case 'outside':
        nameOutside = html`
          <bar-card-name
            class="${config.entity_row ? 'name-outside' : ''}"
            style="${up ? '' : config.width ? `width: calc(100% - ${config.width});` : ''}"
            >${bar.name}</bar-card-name
          >
        `;
        backgroundMargin = '0px';
        break;
      case 'inside':
        nameInside = html`<bar-card-name>${bar.name}</bar-card-name>`;
        break;
    }

    const unit = bar.unit;
    let minMaxOutside;
    let minMaxInside;
    switch (positions.minmax) {
      case 'outside':
        minMaxOutside = html`
          <bar-card-min>${bar.minText}${unit}</bar-card-min>
          <bar-card-divider>/</bar-card-divider>
          <bar-card-max>${bar.maxText}${unit}</bar-card-max>
        `;
        break;
      case 'inside':
        minMaxInside = html`
          <bar-card-min class="${up ? 'min-direction-up' : 'min-direction-right'}">${bar.minText}${unit}</bar-card-min>
          <bar-card-divider>/</bar-card-divider>
          <bar-card-max>${bar.maxText}${unit}</bar-card-max>
        `;
        break;
    }

    const valueText = unit ? `${bar.display} ${unit}` : bar.display;
    let valueOutside;
    let valueInside;
    switch (positions.value) {
      case 'outside':
        valueOutside = html`
          <bar-card-value class="${up ? 'value-direction-up' : 'value-direction-right'}">${valueText}</bar-card-value>
        `;
        break;
      case 'inside':
        valueInside = html`
          <bar-card-value
            class="${positions.minmax == 'inside' ? '' : up ? 'value-direction-up' : 'value-direction-right'}"
            >${valueText}</bar-card-value
          >
        `;
        break;
      case 'off':
        backgroundMargin = '0px';
        break;
    }

    const fadeName = indicator.toggle ? 'bar-card-indicator-fade-a' : 'bar-card-indicator-fade-b';
    const indicatorStyleFade = indicator.text ? `opacity:1; animation: ${fadeName} 2s forwards;` : '';
    let indicatorOutside;
    let indicatorInside;
    switch (positions.indicator) {
      case 'outside':
        indicatorOutside = html`
          <bar-card-indicator
            aria-hidden="true"
            class="${up ? '' : 'indicator-direction-right'}"
            style="--bar-color: ${bar.color}; ${indicatorStyleFade}"
            >${indicator.text}</bar-card-indicator
          >
        `;
        break;
      case 'inside':
        indicatorInside = html`
          <bar-card-indicator aria-hidden="true" style="--bar-color: ${bar.color}; ${indicatorStyleFade}"
            >${indicator.text}</bar-card-indicator
          >
        `;
        break;
    }

    let targetStart = bar.percent;
    let targetEnd = bar.targetPercent ?? bar.percent;
    if (targetEnd < targetStart) [targetStart, targetEnd] = [targetEnd, targetStart];

    let barWidth = '';
    if (config.width) {
      alignItems = 'center';
      barWidth = `width: ${config.width}`;
    }
    // border_radius sets the corner radius of the bar and its fill (issue #15). It is set on
    // the background, so a theme's value is replaced but a card-mod rule on the bars still wins.
    const radius = config.border_radius;
    const barRadius =
      radius === undefined || radius === null || radius === ''
        ? ''
        : `--bar-card-border-radius: ${typeof radius === 'number' ? `${radius}px` : radius};`;

    // The background-size animation draws 1% of a gradient image, so its size is percent x 100.
    const animation = indicator.animation ? `animation-${indicator.animation}${up ? '-vertical' : ''}` : '';
    const animationDirection = up ? 'bottom' : 'right';
    const animationClass = up ? 'animationbar-vertical' : 'animationbar-horizontal';
    const animationPercent = up ? (100 - bar.percent) * 100 : bar.percent * 100;

    // Keyboard and screen readers: the bar is a button when it has an action (tap and hold
    // open more-info unless set to none), and its name says what it shows (guide D4, D5).
    const interactive = isActive(config.tap_action) || isActive(config.hold_action)
      || (config.double_tap_action !== undefined && isActive(config.double_tap_action));
    const label = `${bar.name}: ${valueText}`;

    return html`
      <bar-card-card style="flex-direction: ${flexDirection}; align-items: ${alignItems};">
        ${iconOutside} ${indicatorOutside} ${nameOutside}
        <bar-card-background
          style="margin: ${backgroundMargin}; height: ${barHeight}${typeof barHeight === 'number' ? 'px' : ''}; ${barWidth} ${barRadius}"
          role=${interactive ? 'button' : 'img'}
          tabindex=${interactive ? '0' : nothing}
          aria-label=${label}
          aria-keyshortcuts=${interactive && config.hold_action ? 'Shift+Enter' : nothing}
          ${actionHandler({ hasDoubleClick: config.double_tap_action !== undefined })}
          @action=${(ev: CustomEvent) => this._fireAction(config, ev.detail.action)}
        >
          <bar-card-backgroundbar style="--bar-color: ${bar.color};"></bar-card-backgroundbar>
          ${config.animation?.state === 'on' && bar.originPercent === undefined
            ? html`
                <bar-card-animationbar
                  style="animation: ${animation} ${config.animation.speed}s infinite ease-out;
                         --bar-percent: ${animationPercent}%;
                         --bar-color: ${bar.color};
                         --animation-direction: ${animationDirection};"
                  class="${animationClass}"
                ></bar-card-animationbar>
              `
            : ''}
          <bar-card-currentbar
            class="${up ? 'currentbar-direction-up' : ''}"
            style="--bar-color: ${bar.color}; --bar-start-percent: ${bar.fillStart}%; --bar-percent: ${bar.fillEnd}%; --bar-direction: ${barDirection}"
          ></bar-card-currentbar>
          ${bar.originPercent !== undefined
            ? html`<bar-card-originbar
                style="--bar-color: ${bar.color}; ${markerDirection}: calc(${bar.originPercent}% - 1px); ${markerStyle}"
              ></bar-card-originbar>`
            : ''}
          ${bar.targetPercent !== undefined
            ? html`
                <bar-card-targetbar
                  style="--bar-color: ${bar.color};
                         --bar-percent: ${targetStart}%;
                         --bar-target-percent: ${targetEnd}%;
                         --bar-direction: ${barDirection};"
                ></bar-card-targetbar>
                <bar-card-markerbar
                  style="--bar-color: ${bar.color};
                         --bar-target-percent: ${bar.targetPercent}%;
                         ${markerDirection}: calc(${bar.targetPercent}% - 1px);
                         ${markerStyle}"
                ></bar-card-markerbar>
              `
            : ''}
          <bar-card-contentbar class="${up ? 'contentbar-direction-up' : 'contentbar-direction-right'}">
            ${iconInside} ${indicatorInside} ${nameInside} ${minMaxInside} ${valueInside}
          </bar-card-contentbar>
        </bar-card-background>
        ${minMaxOutside} ${valueOutside}
      </bar-card-card>
    `;
  }

  // The page's line height in pixels; never throws or returns NaN.
  private _lineHeightPx(): number {
    try {
      const style = getComputedStyle(document.body);
      const px = parseFloat(style.lineHeight);
      if (Number.isFinite(px)) return px;
      const font = parseFloat(style.fontSize) || 14;
      const mult = parseFloat(style.getPropertyValue('--ha-line-height-normal'));
      if (Number.isFinite(mult)) return font * mult;
    } catch {
      // Fall through to the fixed default.
    }
    return 20;
  }

  // Masonry view height in 50px units. A height that is not in pixels ("3em") gave NaN.
  public getCardSize(): number {
    const rows = this._configArray.length / this._columns();
    const height = parseFloat(String(this._config?.height ?? ''));
    if (Number.isFinite(height) && height > 0) return Math.trunc((height / 50) * rows) + 1;
    return Math.ceil(rows) + 1;
  }

  // Sections view: as tall as its bars, unless rows are set in the Layout tab.
  public getGridOptions(): object {
    return { columns: 12, rows: 'auto', min_columns: 3 };
  }
}

// Guarded so a second copy of the file (HACS and /local both registered) does not throw.
if (!customElements.get('bar-card')) {
  customElements.define('bar-card', BarCard);
  console.info(`%c BAR-CARD %c ${CARD_VERSION} `, 'color: white; background: #555; font-weight: 700;', 'color: white; background: #1e88e5;');
  const win = window as unknown as { customCards?: object[] };
  win.customCards = win.customCards ?? [];
  win.customCards.push({
    type: 'bar-card',
    name: 'Bar Card',
    description: 'Shows entity values as horizontal or vertical bars.',
    preview: true,
    documentationURL: 'https://github.com/spacerokk/bar-card',
  });
}
