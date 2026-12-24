# Bar Card

This is a fork from [custom-cards/bar-card](https://github.com/custom-cards/bar-card) because it was not maintained.

---

## [Examples](#examples-1)

![Default](https://github.com/spacerokk/bar-card/blob/master/images/default.gif?raw=true)

![Severity](https://github.com/spacerokk/bar-card/blob/master/images/severity.gif?raw=true)

![Entity Row](https://github.com/spacerokk/bar-card/blob/master/images/entity_row.gif?raw=true)

![Direction](https://github.com/spacerokk/bar-card/blob/master/images/direction.gif?raw=true)

![Old Layout](https://github.com/spacerokk/bar-card/blob/master/images/old_layout.gif?raw=true)

![Custom CSS](https://github.com/spacerokk/bar-card/blob/master/images/customcss.gif?raw=true)

## Options

| Name | Type | Default | Description
| ---- | ---- | ------- | -----------
| type | string | **Required** | `custom:bar-card`
| entity | string | **Required** unless `entities` | Entity State
| animation | object | none | Defines animation options. See [Animation Options](#animation-options).
| attribute | string | none | Displays a specific attribute instead of state value.
| border_radius | number or string | theme | Corner radius of the bar and its fill: pixels (`8`) or a CSS length (`0.5em`). See [Rounded Corners](#rounded-corners).
| color | string | var(--bar-card-color, var(--primary-color)) | Color of the bar.
| columns | number | 1 | Defines the amount of bars to be displayed on a single row when multiple entities are defined.
| complementary | boolean | false | Displays complementary value (max - state_value) instead state value.
| decimal | number | entity's display precision | The amount of decimals to be displayed for the value.
| direction | string | right | Direction of the bar. `right`, `up`. `right-reverse` fills from the other end.
| double_tap_action | object | none | See [Actions](#actions).
| entities | array | none | A list of entities. Accepts individual config options per defined entity.
| entity_row | boolean | false | Removes the background card for use inside entities card.
| grid_options | object | none | Size in a sections view. With `rows` set, the card fills its slot. See [Sections View](#sections-view).
| height | number or string | two text lines (40px) | Defines the height of the bar: pixels or a CSS length.
| hold_action | object | more-info | See [Actions](#actions).
| icon | string | entity's icon | Defines the icon to be displayed.
| limit_value | boolean | false | Limits value displayed to `min` and `max` value.
| max | number or string | 100 | Defines maximum value of the bar using a number or an entity.
| min | number or string | 0 | Defines minimum value of the bar using a number or an entity.
| name | string | entity's name | Defines custom entity name.
| origin | number or string | min | Where the fill starts, using a number or an entity. Values above it fill one way, values below it the other. See [Zero Point](#zero-point).
| positions | object | none | Defines the positions of the card elements. See [Positions Options](#positions-options).
| severity | object | none | A list of severity values. See [Severity Options](#severity-options).
| stack | string | none | `horizontal` puts all bars on one row.
| tap_action | object | more-info | See [Actions](#actions).
| target | number or string | none | Defines and enables target marker value using a number or an entity.
| title | string | none | Adds title header to the card.
| unit_of_measurement | string | entity's unit | Defines the unit of measurement to be displayed. `''` hides it.
| width | string | 100% | Defines the width of the bar.

## Severity Options

| Name | Type | Default | Description
| ---- | ---- | ------- | -----------
| from | number | **Required** unless `text` | Defines from which value the color should be displayed.
| to | number | **Required** unless `text` | Defines to which value the color should be displayed.
| color | string | **Required** | Defines the color to be displayed.
| hide | boolean | false | Hides the bar if conditions are met.
| icon | string | none | Defines the icon to be displayed.
| text | string | none | Matches a state exactly (`on`, `Dry`) instead of `from` and `to`.

## Animation Options

| Name | Type | Default | Description
| ---- | ---- | ------- | -----------
| speed | number | 5 | Defines the speed of the bar animation in seconds.
| state | string | off | Enables or disables animation. `on`, `off`

## Positions Options

| Name | Type | Default | Description
| ---- | ---- | ------- | -----------
| icon | string | outside | `inside`, `outside`, `off`
| indicator | string | outside | `inside`, `outside`, `off`
| minmax | string | off | `inside`, `outside`, `off`
| name | string | inside | `inside`, `outside`, `off`
| value | string | inside | `inside`, `outside`, `off`

## Theme Variables

| Name | Description
| ---- | ----
| bar-card-color | Defines the default bar color.
| bar-card-border-radius | Defines the default border radius of the bar.
| bar-card-disabled-color | Defines the bar color when state is `unavailable`.
| bar-card-text-shadow | Outline of the text inside the bar, in the card background color so it reads on any bar color. `none` removes it.

## CSS Elements

See [example](#200-default-layout-requires-card-mod). (**requires** [card-mod](https://github.com/thomasloven/lovelace-card-mod))

| Name | Description
| ---- | ----
| #states | HA states containing all rows.
| bar-card-row | A row of bars (see `columns` and `stack`).
| bar-card-card | The root bar of each defined entity containing all elements, including those `outside` of the bar.
| bar-card-background | The bar: contains the bar layers and any elements `inside` of the bar.
| bar-card-backgroundbar | The background of the bar.
| bar-card-currentbar | The filled part of the bar.
| bar-card-contentbar | Contains all elements `inside` of the bar.
| ha-icon | Icon element when `icon` or a severity icon is set.
| ha-state-icon | Icon element for the entity's own icon.
| bar-card-iconbar | Contains the icon.
| bar-card-name | Name element.
| bar-card-min | Min value element.
| bar-card-divider | Min/Max divider element.
| bar-card-max | Max value element.
| bar-card-value | Value element.
| bar-card-animationbar | Animated part of the bar.
| bar-card-targetbar | Target bar element.
| bar-card-markerbar | Target marker element.
| bar-card-originbar | Origin line element (with `origin` set).
| bar-card-indicator | Indicator element.

## Installation

Preferred method of installation is [Home Assistant Community Store](https://github.com/hacs/integration).

Requires Home Assistant 2023.7 or newer.

When installing via HACS, make sure you select **Dashboard** as the installation type.

The card has a visual editor: add it from the card picker, or open an existing card with **Edit**.

It's **required** to load this card as `module`.

```yaml
- url: /hacsfiles/bar-card/bar-card.js
  type: module
```

## Examples

### Default

![Default](https://github.com/spacerokk/bar-card/blob/master/images/default.gif?raw=true)

```yaml
entity: sensor.example
title: Default
type: 'custom:bar-card'
```

### Severity

![Severity](https://github.com/spacerokk/bar-card/blob/master/images/severity.gif?raw=true)

```yaml
entity: sensor.example
title: Severity
type: 'custom:bar-card'
severity:
  - color: Red
    from: 0
    to: 25
  - color: Orange
    from: 25
    to: 50
  - color: Green
    from: 50
    to: 100
```

### Entity Row

![Entity Row](https://github.com/spacerokk/bar-card/blob/master/images/entity_row.gif?raw=true)

```yaml
entities:
  - sensor.example
  - entity: sensor.example
    positions:
      minmax: inside
    entity_row: true
    target: 50
    type: 'custom:bar-card'
  - entity: light.group_bedroom
    name: Example
title: Entity Row
type: entities
```

### Direction

![Direction](https://github.com/spacerokk/bar-card/blob/master/images/direction.gif?raw=true)

```yaml
entities:
  - sensor.example
  - sensor.example
  - sensor.example
title: Direction
direction: up
height: 200px
stack: horizontal
type: 'custom:bar-card'
```

### Zero Point

Bars that grow both ways from `origin`, for example power import and export. Severity colors each side; 0 draws no fill.

```yaml
type: custom:bar-card
entity: sensor.grid_power
min: -12000
max: 12000
origin: 0
severity:
  - from: -12000
    to: 0
    color: var(--green-color)
  - from: 0.001
    to: 12000
    color: var(--red-color)
```

### Rounded Corners

Rounds the bar and both ends of the fill. Can also be set per entity.

```yaml
type: custom:bar-card
border_radius: 12
entities:
  - sensor.example
  - entity: sensor.example_2
    border_radius: 4
```

### Entities as Min, Max and Target

`min`, `max`, `target` and `origin` take a number or an entity whose state is a number.

```yaml
type: custom:bar-card
entity: sensor.water_tank_level
max: input_number.tank_capacity
target: input_number.tank_refill_level
```

### Text States

A severity `text` matches a state exactly. Text states are shown translated.

```yaml
type: custom:bar-card
entity: binary_sensor.basement_floor_wet
severity:
  - text: 'off'
    color: var(--green-color)
  - text: 'on'
    color: var(--red-color)
```

### Actions

Every [Home Assistant action](https://www.home-assistant.io/dashboards/actions/) works, including `perform-action` and confirmations. Tap and hold open more-info by default. A bar with an action can be used from the keyboard: Enter or Space taps, Shift+Enter holds.

```yaml
type: custom:bar-card
entity: input_number.volume
tap_action:
  action: perform-action
  perform_action: input_number.set_value
  target:
    entity_id: input_number.volume
  data:
    value: 50
  confirmation:
    text: Set volume to 50?
hold_action:
  action: none
double_tap_action:
  action: more-info
```

### Sections View

With `grid_options.rows` set, the card fills its slot and clips the bars to it.

```yaml
type: custom:bar-card
entities:
  - sensor.example
  - sensor.example_2
grid_options:
  columns: 6
  rows: 2
```

### Number Format and Decimals

Values follow the user's number format (Profile > Number format), so 1234.5 shows as `1.234,5` in German. Without `decimal`, the entity's display precision is used.

```yaml
type: custom:bar-card
entity: sensor.outside_temperature
decimal: 1
unit_of_measurement: °C
```

### 2.0.0 Default Layout (**requires** [card-mod](https://github.com/thomasloven/lovelace-card-mod))

![Old Layout](https://github.com/spacerokk/bar-card/blob/master/images/old_layout.gif?raw=true)

```yaml
entity: sensor.example
positions:
  icon: 'off'
  indicator: inside
  name: outside
type: 'custom:bar-card'
width: 70%
title: 2.0.0 Default Layout
card_mod:
  style: |-
    bar-card-value {
      margin-right: auto;
      font-size: 13px;
      font-weight: bold;
      text-shadow: 1px 1px #0005;
    }
```

### Custom CSS Layout (**requires** [card-mod](https://github.com/thomasloven/lovelace-card-mod))

![Custom CSS](https://github.com/spacerokk/bar-card/blob/master/images/customcss.gif?raw=true)

```yaml
entities:
  - entity: sensor.example
positions:
  icon: 'off'
  indicator: 'off'
  minmax: inside
  name: inside
  value: inside
card_mod:
  style: |-
    .contentbar-direction-right {
      flex-direction: column;
    }
    .min-direction-right {
      margin: 0px;
      margin-left: 4px;
      margin-right: auto;
      margin-bottom: -20px;
      bottom: 10px;
    }
    bar-card-value {
      margin: 0px;
    }
    bar-card-name {
      margin: 0px;
    }
    bar-card-max {
      margin: 0px;
      margin-left: auto;
      margin-top: -20px;
      top: 10px;
    }
    bar-card-divider {
      display: none;
    }
title: Custom CSS Layout
type: 'custom:bar-card'
```

## Credits

Inspired by [Big Number Card](https://github.com/ciotlosm/custom-lovelace/tree/master/bignumber-card) by [ciotlosm](https://github.com/ciotlosm).

## Links

[Home Assistant Community Topic](https://community.home-assistant.io/t/lovelace-bar-card/87503)
