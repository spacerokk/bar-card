import type { HassEntity } from 'home-assistant-js-websocket';

export type { HassEntity };

// An action as Home Assistant's own cards take it (tap_action, hold_action, double_tap_action).
// The card hands it to HA unchanged, so every action HA supports works.
export interface ActionConfig {
  action: string;
  [key: string]: unknown;
}

// The parts of the hass object the card and editor read.
export interface HomeAssistant {
  states: Record<string, HassEntity>;
  entities?: Record<string, { display_precision?: number; icon?: string | null } | undefined>;
  language?: string;
  locale?: { language?: string; number_format?: string };
  formatEntityState?: (stateObj: HassEntity, state?: string) => string;
  formatEntityAttributeValue?: (stateObj: HassEntity, attribute: string, value?: unknown) => string;
}

export interface LovelaceCardEditor extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: BarCardConfig): void;
}

export type Position = 'inside' | 'outside' | 'off';

export interface Positions {
  icon: Position;
  indicator: Position;
  name: Position;
  minmax: Position;
  value: Position;
}

export interface SeveritySection {
  from?: number | string;
  to?: number | string;
  text?: string;
  color?: string;
  icon?: string;
  hide?: boolean;
}

export interface AnimationConfig {
  state: string;
  speed: number | string;
}

export interface BarCardConfig {
  type: string;
  entity?: string;
  entities?: (string | Partial<BarCardConfig>)[];
  animation: AnimationConfig;
  attribute?: string;
  border_radius?: string | number;
  color: string;
  columns: number | string;
  complementary?: boolean;
  decimal?: number | string;
  direction: string;
  double_tap_action?: ActionConfig;
  entity_row?: boolean;
  grid_options?: { rows?: number | string; columns?: number | string };
  height?: string | number;
  hold_action?: ActionConfig;
  icon?: string;
  limit_value?: boolean;
  max: number | string;
  min: number | string;
  name?: string;
  origin?: number | string;
  positions: Positions;
  severity?: SeveritySection[];
  stack?: string;
  tap_action?: ActionConfig;
  target?: number | string;
  title?: string;
  unit_of_measurement?: string;
  width?: string;
}
