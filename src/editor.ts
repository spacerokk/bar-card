import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import type { BarCardConfig, HomeAssistant, SeveritySection } from './types';
import { editorNumber, fireEvent, toNumber } from './helpers';

type Config = BarCardConfig & Record<string, unknown>;
type EntityEntry = Partial<BarCardConfig> & Record<string, unknown>;

const POSITION_KEYS = ['icon', 'indicator', 'name', 'minmax', 'value'] as const;
const POSITION_LABELS: Record<(typeof POSITION_KEYS)[number], string> = {
  icon: 'Icon',
  indicator: 'Change indicator',
  name: 'Name',
  minmax: 'Min / max',
  value: 'Value',
};
// The card's defaults (bar-card.ts DEFAULTS), shown when a key is unset.
const POSITION_DEFAULTS: Record<(typeof POSITION_KEYS)[number], string> = {
  icon: 'outside',
  indicator: 'outside',
  name: 'inside',
  minmax: 'off',
  value: 'inside',
};
const POSITION_OPTIONS = [
  { value: 'inside', label: 'Inside the bar' },
  { value: 'outside', label: 'Outside the bar' },
  { value: 'off', label: 'Hidden' },
];

const COLOR_ERROR = 'is not a valid color. Use a hex code (#FF0000), a color name (red), or var(--token).';

/** A min, max or target as typed: a number when numeric, else an entity id; blank removes it. */
export function numberOrEntity(value: string | number): number | string | undefined {
  const text = String(value).trim();
  if (text === '') return undefined;
  const n = toNumber(text);
  return Number.isNaN(n) ? text : n;
}

/** A height or width as typed: a number of pixels, or a CSS length such as "40px" or "80%". */
function lengthValue(value: string): number | string | undefined {
  return numberOrEntity(value);
}

function isValidColor(value: string): boolean {
  return CSS.supports('color', value);
}

export class BarCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @state() private _config?: Config;

  // Renders from the config HA passes; nothing is rewritten until the user changes a field.
  // The old editor turned `entity` into an `entities` list as soon as it opened, which
  // dropped the entities of a card that had both (issue #16).
  public setConfig(config: BarCardConfig): void {
    this._config = config as Config;
  }

  private get _multi(): boolean {
    return Array.isArray(this._config?.entities);
  }

  private get _entities(): EntityEntry[] {
    // Only read while the config has an entities list (_multi).
    return (this._config!.entities as (string | EntityEntry)[]).map((entry) =>
      typeof entry === 'string' ? { entity: entry } : { ...entry });
  }

  private _fire(config: Config): void {
    this._config = config;
    fireEvent(this, 'config-changed', { config });
  }

  // A cleared field is removed, so the card's default (or the card-level value) applies.
  private _set(key: string, value: unknown): void {
    const config: Config = { ...this._config! };
    if (value === undefined || value === '') delete config[key];
    else config[key] = value;
    this._fire(config);
  }

  private _setNested(key: 'positions' | 'animation', sub: string, value: unknown): void {
    const nested: Record<string, unknown> = { ...((this._config![key] as unknown as Record<string, unknown>) ?? {}) };
    if (value === undefined || value === '') delete nested[sub];
    else nested[sub] = value;
    this._set(key, Object.keys(nested).length ? nested : undefined);
  }

  private _setEntity(index: number, key: string, value: unknown): void {
    const entities = this._entities;
    if (value === undefined || value === '') delete entities[index][key];
    else entities[index][key] = value;
    this._set('entities', entities);
  }

  private _addEntity(): void {
    // The first Add turns a single-entity card into a list, keeping its entity first.
    const entities = this._multi ? this._entities : this._config!.entity ? [{ entity: this._config!.entity }] : [];
    const config: Config = { ...this._config!, entities: [...entities, { entity: '' }] };
    delete config.entity;
    this._fire(config);
  }

  private _removeEntity(index: number): void {
    const entities = this._entities;
    entities.splice(index, 1);
    this._set('entities', entities);
    this._focusControl('add-entity');
  }

  private _moveEntity(index: number, offset: number): void {
    const entities = this._entities;
    const [moved] = entities.splice(index, 1);
    entities.splice(index + offset, 0, moved);
    this._set('entities', entities);
    // The clicked button may now be disabled (first or last row); keep focus on the moved row.
    this._focusControl(`move-${offset < 0 ? 'up' : 'down'}-${index + offset}`, `remove-entity-${index + offset}`);
  }

  private get _severity(): SeveritySection[] {
    return Array.isArray(this._config?.severity) ? this._config!.severity.map((s) => ({ ...s })) : [];
  }

  private _addSeverity(): void {
    this._set('severity', [...this._severity, { from: 0, to: 100, color: 'red' }]);
  }

  private _removeSeverity(index: number): void {
    const severity = this._severity;
    severity.splice(index, 1);
    this._set('severity', severity.length ? severity : undefined);
    this._focusControl('add-severity');
  }

  private _setSeverity(index: number, key: keyof SeveritySection, value: unknown): void {
    const severity = this._severity;
    const row = severity[index] as Record<string, unknown>;
    if (value === undefined || value === '' || value === false) delete row[key];
    else row[key] = value;
    this._set('severity', severity);
  }

  // Focus a control that survives the re-render (guide A6): the list's Add button after a
  // Remove, the moved row's button after a Move. Rows render by position, so the button at
  // the new index already exists and shows the moved entity once HA passes the config back.
  private _focusControl(...keys: string[]): void {
    for (const key of keys) {
      const el = this.shadowRoot?.querySelector<HTMLElement>(`[data-focus-key="${key}"]`);
      if (el && !el.hasAttribute('disabled')) {
        el.focus();
        return;
      }
    }
  }

  // Switch with a visible label. In current HA only slotted text names ha-switch's inner
  // input; the host aria-label covers older releases (guide A1).
  private _renderToggle(label: string, checked: boolean, onChange: (checked: boolean) => void): TemplateResult {
    return html`
      <div class="toggle-row">
        <span>${label}</span>
        <ha-switch
          aria-label=${label}
          .checked=${checked}
          @change=${(ev: Event) => onChange((ev.target as HTMLInputElement).checked)}
          ><span class="visually-hidden">${label}</span></ha-switch
        >
      </div>
    `;
  }

  private _renderText(label: string, value: unknown, onChange: (value: string) => void, helper?: string): TemplateResult {
    return html`
      <ha-selector
        .hass=${this.hass}
        .required=${false}
        .label=${label}
        .helper=${helper}
        .value=${value === undefined || value === null ? '' : String(value)}
        .selector=${{ text: {} }}
        @value-changed=${(ev: CustomEvent) => onChange(ev.detail.value ?? '')}
      ></ha-selector>
    `;
  }

  private _renderNumber(
    label: string,
    value: unknown,
    range: { min?: number; max?: number; step?: number },
    onChange: (value: number | undefined) => void,
    helper?: string,
  ): TemplateResult {
    return html`
      <ha-selector
        .hass=${this.hass}
        .required=${false}
        .label=${label}
        .helper=${helper}
        .value=${value}
        .selector=${{ number: { mode: 'box', step: 1, ...range } }}
        @value-changed=${(ev: CustomEvent) => onChange(editorNumber(ev.detail.value))}
      ></ha-selector>
    `;
  }

  private _renderSelect(
    label: string,
    value: string,
    options: { value: string; label: string }[],
    onChange: (value: string) => void,
  ): TemplateResult {
    return html`
      <ha-selector
        .hass=${this.hass}
        .required=${false}
        .label=${label}
        .value=${value}
        .selector=${{ select: { mode: 'dropdown', options } }}
        @value-changed=${(ev: CustomEvent) => onChange(ev.detail.value)}
      ></ha-selector>
    `;
  }

  // ha-selector keeps its input in a shadow root, so aria-describedby cannot reach it; the
  // error is an always-rendered live region whose content changes only when validity flips (A7).
  private _renderColorField(label: string, value: unknown, onChange: (value: string) => void, helper?: string): TemplateResult {
    const text = value === undefined || value === null ? '' : String(value);
    const invalid = text !== '' && !isValidColor(text);
    return html`
      <div class="color-field">
        ${this._renderText(label, text, onChange, helper)}
        <!-- One line: whitespace inside would stop .error-text:empty from hiding the red bar -->
        <div class="error-text" aria-live="polite">${invalid
          ? html`<ha-icon icon="mdi:alert-circle" aria-hidden="true"></ha-icon><span><strong>Error:</strong> ${label} ${COLOR_ERROR}</span>`
          : nothing}</div>
      </div>
    `;
  }

  // Min, max, target and origin take a number or an entity id.
  private _renderRange(
    values: { min?: unknown; max?: unknown; target?: unknown; origin?: unknown },
    onChange: (key: string, value: unknown) => void,
  ): TemplateResult {
    const helper = 'A number, or an entity whose state is a number.';
    return html`
      ${this._renderText('Minimum', values.min, (v) => onChange('min', numberOrEntity(v)), helper)}
      ${this._renderText('Maximum', values.max, (v) => onChange('max', numberOrEntity(v)), helper)}
      ${this._renderText('Target', values.target, (v) => onChange('target', numberOrEntity(v)), `${helper} Adds a target marker.`)}
      ${this._renderText(
        'Zero point',
        values.origin,
        (v) => onChange('origin', numberOrEntity(v)),
        `${helper} The bar fills from here to the value, so values below it fill the other way. Blank fills from the minimum.`,
      )}
    `;
  }

  protected render(): TemplateResult | typeof nothing {
    if (!this._config || !this.hass) return nothing;
    return html`
      <div class="card-config">
        ${this._renderEntitiesSection()} ${this._renderBarSection()} ${this._renderValueSection()}
        ${this._renderPositions()} ${this._renderSeverity()} ${this._renderAnimation()} ${this._renderActions()}
      </div>
    `;
  }

  private _renderEntitiesSection(): TemplateResult {
    const config = this._config!;
    return html`
      <div class="section">
        <h3>Entities</h3>
        ${this._multi
          ? html`
              <p class="helper-text">Each entity is one bar. Settings in an entity's panel override the card settings below.</p>
              ${this._entities.length === 0 ? html`<p class="info-text">No entities yet. Add at least one.</p>` : nothing}
              ${this._entities.map((entry, index) => this._renderEntity(entry, index))}
            `
          : html`
              <ha-selector
                .hass=${this.hass}
                .required=${true}
                .label=${'Entity'}
                .value=${config.entity ?? ''}
                .selector=${{ entity: {} }}
                @value-changed=${(ev: CustomEvent) => this._set('entity', ev.detail.value)}
              ></ha-selector>
            `}
        <ha-button data-focus-key="add-entity" @click=${this._addEntity}>Add entity</ha-button>
      </div>
    `;
  }

  private _renderEntity(entry: EntityEntry, index: number): TemplateResult {
    const count = this._entities.length;
    const title = entry.name || entry.entity || `Entity ${index + 1}`;
    const set = (key: string, value: unknown) => this._setEntity(index, key, value);
    return html`
      <ha-expansion-panel outlined .header=${title}>
        <div class="panel-content">
          <ha-selector
            .hass=${this.hass}
            .required=${true}
            .label=${'Entity'}
            .value=${entry.entity ?? ''}
            .selector=${{ entity: {} }}
            @value-changed=${(ev: CustomEvent) => set('entity', ev.detail.value)}
          ></ha-selector>
          ${this._renderText('Name', entry.name, (v) => set('name', v), 'Blank uses the entity name.')}
          <ha-selector
            .hass=${this.hass}
            .required=${false}
            .label=${'Icon'}
            .value=${entry.icon ?? ''}
            .selector=${{ icon: {} }}
            @value-changed=${(ev: CustomEvent) => set('icon', ev.detail.value)}
          ></ha-selector>
          ${this._renderAttribute(entry.entity, entry.attribute, (v) => set('attribute', v))}
          ${this._renderColorField('Color', entry.color, (v) => set('color', v), 'Blank uses the card color.')}
          ${this._renderRange(entry, set)}
          ${this._renderNumber('Decimal places', entry.decimal, { min: 0, max: 20 }, (v) => set('decimal', v))}
          ${this._renderText('Unit', entry.unit_of_measurement, (v) => set('unit_of_measurement', v))}
          <div class="button-row">
            <ha-button
              appearance="plain"
              data-focus-key="move-up-${index}"
              ?disabled=${index === 0}
              @click=${() => this._moveEntity(index, -1)}
              >Move up<span class="visually-hidden"> ${title}</span></ha-button
            >
            <ha-button
              appearance="plain"
              data-focus-key="move-down-${index}"
              ?disabled=${index === count - 1}
              @click=${() => this._moveEntity(index, 1)}
              >Move down<span class="visually-hidden"> ${title}</span></ha-button
            >
            <ha-button
              appearance="plain"
              variant="danger"
              data-focus-key="remove-entity-${index}"
              @click=${() => this._removeEntity(index)}
              >Remove<span class="visually-hidden"> ${title}</span></ha-button
            >
          </div>
        </div>
      </ha-expansion-panel>
    `;
  }

  private _renderAttribute(entityId: string | undefined, value: string | undefined, onChange: (value: string) => void): TemplateResult {
    return html`
      <ha-selector
        .hass=${this.hass}
        .required=${false}
        .label=${'Attribute'}
        .helper=${'Show an attribute instead of the state. Blank shows the state.'}
        .value=${value ?? ''}
        .selector=${{ attribute: { entity_id: entityId ?? '' } }}
        @value-changed=${(ev: CustomEvent) => onChange(ev.detail.value ?? '')}
      ></ha-selector>
    `;
  }

  private _renderBarSection(): TemplateResult {
    const config = this._config!;
    return html`
      <div class="section">
        <h3>Card</h3>
        ${this._renderText('Title', config.title, (v) => this._set('title', v))}
        ${this._multi
          ? nothing
          : html`
              ${this._renderText('Name', config.name, (v) => this._set('name', v), 'Blank uses the entity name.')}
              <ha-selector
                .hass=${this.hass}
                .required=${false}
                .label=${'Icon'}
                .value=${config.icon ?? ''}
                .selector=${{ icon: {} }}
                @value-changed=${(ev: CustomEvent) => this._set('icon', ev.detail.value)}
              ></ha-selector>
              ${this._renderAttribute(config.entity, config.attribute, (v) => this._set('attribute', v))}
            `}
        ${this._renderColorField('Color', config.color, (v) => this._set('color', v), 'Blank uses the theme color.')}
        ${this._renderText('Height', config.height, (v) => this._set('height', lengthValue(v)), 'Bar height: a number of pixels or a CSS length (40px). Blank fits two lines of text.')}
        ${this._renderText('Width', config.width, (v) => this._set('width', v), 'Bar width as a CSS length (70%). Blank fills the row.')}
        ${this._renderText('Corner radius', config.border_radius, (v) => this._set('border_radius', lengthValue(v)), 'A number of pixels or a CSS length (8px). Blank uses the theme.')}
        ${this._renderSelect(
          'Direction',
          config.direction ?? 'right',
          [
            { value: 'right', label: 'Right (horizontal bar)' },
            { value: 'up', label: 'Up (vertical bar)' },
          ],
          (v) => this._set('direction', v),
        )}
        ${this._multi
          ? html`
              ${this._renderNumber('Columns', config.columns, { min: 1 }, (v) => this._set('columns', v), 'Bars per row.')}
              ${this._renderToggle('All bars on one row', config.stack === 'horizontal', (checked) =>
                this._set('stack', checked ? 'horizontal' : undefined))}
            `
          : nothing}
        ${this._renderToggle('Entity row (no card background)', config.entity_row === true, (checked) =>
          this._set('entity_row', checked || undefined))}
      </div>
    `;
  }

  private _renderValueSection(): TemplateResult {
    const config = this._config!;
    return html`
      <div class="section">
        <h3>Value</h3>
        ${this._renderRange(config, (key, value) => this._set(key, value))}
        ${this._renderNumber('Decimal places', config.decimal, { min: 0, max: 20 }, (v) => this._set('decimal', v), "Blank uses the entity's display precision.")}
        ${this._renderText('Unit', config.unit_of_measurement, (v) => this._set('unit_of_measurement', v), "Blank uses the entity's unit.")}
        ${this._renderToggle('Limit value to min and max', config.limit_value === true, (checked) =>
          this._set('limit_value', checked || undefined))}
        ${this._renderToggle('Show remaining (max minus value)', config.complementary === true, (checked) =>
          this._set('complementary', checked || undefined))}
      </div>
    `;
  }

  private _renderPositions(): TemplateResult {
    const positions = (this._config!.positions ?? {}) as unknown as Record<string, string>;
    return html`
      <ha-expansion-panel outlined .header=${'Positions'}>
        <div class="panel-content">
          ${POSITION_KEYS.map((key) =>
            this._renderSelect(POSITION_LABELS[key], positions[key] ?? POSITION_DEFAULTS[key], POSITION_OPTIONS, (v) =>
              this._setNested('positions', key, v)),
          )}
        </div>
      </ha-expansion-panel>
    `;
  }

  private _renderSeverity(): TemplateResult {
    const severity = this._severity;
    return html`
      <ha-expansion-panel outlined .header=${'Severity colors'}>
        <div class="panel-content">
          <p class="helper-text">
            Bar color and icon by value. A row matches values from its From value to its To value, or a text state such as
            "on" when Text is set. The last matching row wins.
          </p>
          ${severity.length === 0 ? html`<p class="info-text">No severity rows. The bar uses the card color.</p>` : nothing}
          ${severity.map((row, index) => this._renderSeverityRow(row, index))}
          <ha-button data-focus-key="add-severity" @click=${this._addSeverity}>Add severity</ha-button>
        </div>
      </ha-expansion-panel>
    `;
  }

  private _renderSeverityRow(row: SeveritySection, index: number): TemplateResult {
    const n = index + 1;
    const color = row.color ?? '';
    const invalid = color === '' || !isValidColor(color);
    const errorId = `severity-color-error-${index}`;
    const input = (label: string, key: keyof SeveritySection, type = 'text', convert: (v: string) => unknown = (v) => v) => html`
      <label class="row-field">
        <span>${label}</span>
        <input
          type=${type}
          class="row-input"
          aria-label="Severity ${n} ${label.toLowerCase()}"
          .value=${row[key] === undefined || row[key] === null ? '' : String(row[key])}
          @change=${(ev: Event) => this._setSeverity(index, key, convert((ev.target as HTMLInputElement).value))}
        />
      </label>
    `;
    return html`
      <div class="severity-row">
        <span class="row-title">Severity ${n}</span>
        <div class="severity-fields">
          ${input('From', 'from', 'number', editorNumber)} ${input('To', 'to', 'number', editorNumber)} ${input('Text', 'text')}
          <label class="row-field">
            <span>Color</span>
            <input
              type="text"
              class="row-input"
              aria-label="Severity ${n} color"
              aria-invalid=${invalid ? 'true' : 'false'}
              aria-describedby=${invalid ? errorId : nothing}
              .value=${color}
              @input=${(ev: Event) => this._setSeverity(index, 'color', (ev.target as HTMLInputElement).value)}
            />
          </label>
          ${input('Icon', 'icon')}
        </div>
        ${invalid
          ? html`<p id=${errorId} class="error-text">
              <ha-icon icon="mdi:alert-circle" aria-hidden="true"></ha-icon>
              <span><strong>Error:</strong> Severity ${n} color ${COLOR_ERROR}</span>
            </p>`
          : nothing}
        <div class="button-row">
          ${this._renderToggle(`Hide bar (severity ${n})`, row.hide === true, (checked) => this._setSeverity(index, 'hide', checked))}
          <ha-button appearance="plain" variant="danger" @click=${() => this._removeSeverity(index)}
            >Remove<span class="visually-hidden"> severity ${n}</span></ha-button
          >
        </div>
      </div>
    `;
  }

  private _renderAnimation(): TemplateResult {
    const animation = (this._config!.animation ?? {}) as unknown as Record<string, unknown>;
    return html`
      <ha-expansion-panel outlined .header=${'Animation'}>
        <div class="panel-content">
          ${this._renderToggle('Animate value changes', animation.state === 'on', (checked) =>
            this._setNested('animation', 'state', checked ? 'on' : undefined))}
          ${this._renderNumber('Animation speed (seconds)', animation.speed ?? 5, { min: 1 }, (v) =>
            this._setNested('animation', 'speed', v))}
        </div>
      </ha-expansion-panel>
    `;
  }

  private _renderActions(): TemplateResult {
    const config = this._config!;
    const actions: [string, string][] = [
      ['tap_action', 'Tap action'],
      ['hold_action', 'Hold action'],
      ['double_tap_action', 'Double tap action'],
    ];
    return html`
      <ha-expansion-panel outlined .header=${'Actions'}>
        <div class="panel-content">
          <p class="helper-text">Unset tap and hold actions open the entity's more-info dialog.</p>
          ${actions.map(
            ([key, label]) => html`
              <ha-selector
                .hass=${this.hass}
                .required=${false}
                .label=${label}
                .value=${config[key]}
                .selector=${{ ui_action: {} }}
                @value-changed=${(ev: CustomEvent) => this._set(key, ev.detail.value)}
              ></ha-selector>
            `,
          )}
        </div>
      </ha-expansion-panel>
    `;
  }

  static styles = css`
    :host {
      display: block;
    }
    .card-config {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    h3 {
      margin: 0 0 12px 0;
      font-size: 16px;
      font-weight: 500;
      color: var(--primary-text-color);
    }
    ha-selector {
      display: block;
      margin-bottom: 12px;
    }
    ha-expansion-panel {
      display: block;
      margin-bottom: 12px;
    }
    .panel-content {
      padding: 12px 0;
    }
    .toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
    }
    .toggle-row span {
      font-size: 14px;
      color: var(--primary-text-color);
    }
    .button-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      justify-content: flex-end;
    }
    .button-row .toggle-row {
      margin-right: auto;
    }
    .severity-row {
      padding: 8px 0 12px 0;
      border-bottom: 1px solid var(--divider-color);
      margin-bottom: 8px;
    }
    .row-title {
      display: block;
      font-size: 14px;
      font-weight: 500;
      color: var(--primary-text-color);
      margin-bottom: 4px;
    }
    .severity-fields {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 110px), 1fr));
      gap: 8px;
    }
    .row-field {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 12px;
      color: var(--secondary-text-color);
      min-width: 0;
    }
    /* Border uses secondary text color for 3:1 against the background (A4) */
    .row-input {
      width: 100%;
      box-sizing: border-box;
      min-width: 0;
      padding: 4px 8px;
      font-size: 14px;
      border: 1px solid var(--secondary-text-color, #727272);
      border-radius: 4px;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
    }
    .row-input[aria-invalid='true'] {
      border: 2px solid var(--error-color, #db4437);
    }
    /* Text stays primary color for 4.5:1; red only on the bar and icon (A5) */
    .error-text {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      font-size: 12px;
      color: var(--primary-text-color);
      margin: 6px 0 0 0;
      padding: 4px 8px;
      border-left: 3px solid var(--error-color, #db4437);
    }
    .error-text:empty {
      display: none;
    }
    .error-text ha-icon {
      flex: 0 0 auto;
      color: var(--error-color, #db4437);
      --mdc-icon-size: 16px;
    }
    .color-field {
      margin-bottom: 12px;
    }
    .color-field ha-selector {
      margin-bottom: 0;
    }
    .helper-text {
      font-size: 12px;
      color: var(--secondary-text-color);
      margin: 0 0 12px 0;
    }
    .info-text {
      font-size: 13px;
      color: var(--secondary-text-color);
      font-style: italic;
      margin: 8px 0;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  `;
}

if (!customElements.get('bar-card-editor')) {
  customElements.define('bar-card-editor', BarCardEditor);
}
