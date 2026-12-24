# Changelog

## [5.0.0] - Unreleased

A refresh of the card on current Home Assistant APIs: the card and the visual editor are
rewritten, open issues #4, #6, #8, #11, #15, #16 and #19 are addressed, and a test suite is
added. The changes sit on top of `a1b1d8c` (main after v4.0.8; tagged v4.0.9, which has no
GitHub release, so HACS users are still on v4.0.8).

Existing YAML configs keep working. The version is proposed as a major one because of the
upgrade notes below; 4.1.0 also fits if only config compatibility counts.

### Upgrade notes

- Minimum Home Assistant is now 2023.7 (`hacs.json`). Actions are handed to Home
  Assistant as a `hass-action` event, which arrived in that release.
- Default icons come from `ha-state-icon`, as on Home Assistant's own cards (state,
  device class and icon translations). A custom or severity icon still uses `ha-icon`.
  card-mod rules that select `ha-icon` now apply to custom icons only;
  `bar-card-iconbar` still matches every icon.
- With `decimal` unset, values use the entity's display precision instead of the raw
  state (#4). This applies to the state only, not to attributes.
- Text states show Home Assistant's translated text ("Unavailable", not "unavailable").
- Values and the min/max labels follow the user's number format (Profile > Number
  format): 1234.5 shows as 1,234.5 in English, 1.234,5 in German, 1234.5 with the format
  set to none.
- The fill is drawn as the bar color clipped with `clip-path: inset(... round radius)`
  instead of a `linear-gradient` stop. card-mod rules that change `--bar-direction` on
  `bar-card-currentbar` no longer flip the fill; `--bar-color` and `--bar-percent` still
  work. With a corner radius from a theme (`--ha-card-border-radius`) or
  `--bar-card-border-radius`, the fill's leading end is now rounded too.
- `dist/bar-card.js` is no longer minified (1774 lines, 81 KB).

### Added

- `origin` (#11): a number or an entity where the fill starts. The fill runs from the
  origin to the value, so a power meter with `min: -12000`, `max: 12000` and `origin: 0`
  fills right for import and left for export, and 0 draws no fill. A 2 px line
  (`bar-card-originbar`) marks the origin. Each side can have its own color through
  severity ranges. An origin at or below `min`, or one that does not resolve to a
  number, leaves the bar as before. The charge animation is off while an origin is set.
  Editor field: "Zero point".
- `border_radius` (#15): the corner radius of the bar and its fill, as a number of pixels
  or a CSS length, on the card or per entity. It replaces a theme's
  `--bar-card-border-radius`; a card-mod rule on the bars still wins. Editor field:
  "Corner radius".
- `target` accepts an entity id, like `min` and `max` (#6).
- Keyboard and screen reader support: a bar with an action is a focusable button named
  "name: value unit". Enter or Space is a tap, Shift+Enter a hold. With every action set
  to `none` the bar is an image with the same name.
- Text inside the bar has a 1 px halo in the card background color, so it can be read on
  any bar color. On the default blue bar, dark theme text went from 2.0:1 to 13.0:1
  against the halo (18.4:1 light). `--bar-card-text-shadow: none` turns it off.
- In a sections view with `grid_options.rows` set, the card fills its slot and clips to
  it. `getGridOptions` is provided.
- The visual editor, rebuilt (see Changed), has per-entity settings, ordering, severity
  rows, positions, animation, and tap, hold and double tap actions.

### Changed

- Actions go to Home Assistant itself (`hass-action`), so every action type works,
  including `perform-action` with `data`, confirmations and assist (#19). Before,
  custom-card-helpers 1.9 only handled `call-service`. An unset hold action defaults to
  more-info, as on Home Assistant's own cards.
- The visual editor is rebuilt on `ha-selector`, `ha-switch`, `ha-button` and
  `ha-expansion-panel` (the `paper-*` elements are gone from Home Assistant). Opening it
  no longer rewrites the config (#16).
- Min, max and the divider use `--secondary-text-color` at full opacity instead of the
  primary text color at 0.5 opacity (was 1.4:1 to 3.1:1; now 4.8:1 light, 6.1:1 dark).
- Severity ranges, the change indicator and `hide` all use the value as shown (after
  `limit_value` and rounding). Before, `hide` used the raw state.
- A text severity section (`text:`) also matches numeric states.
- `unit_of_measurement: ""` hides the unit. Before, it fell back to the entity's unit.
- Messages follow the Home Assistant language. The card read localStorage, which Home
  Assistant no longer sets, so messages were always in English.
- The card only repaints when an entity it reads changes (its entity, or a min, max,
  target or origin given as an entity) or when the language changes.

### Fixed

- No bar when `max` came from config-template-card (`max: ${vars[0]}`) (#8). The
  template fills in a string such as `'180.0'`. v4.0.8 read any string `max` as an entity
  id, found none, used 0 and drew `--bar-percent: Infinity%`. Main already fixed this
  after v4.0.8; it is still fixed here, now with a regression test.
- `positions.minmax: outside` showed the maximum in both places.
- The change indicator compared strings, so 10 to 9 showed an increase.
- `complementary` showed float noise (1 - 0.9 = 0.09999999999999998) and ignored
  `decimal`.
- `limit_value` with an unavailable entity showed "NaN".
- Unknown states and missing attributes drew a full bar; they now draw an empty one.
- A target of 0 was not drawn.
- `stack: horizontal` without an `entities` list threw a TypeError.
- A second `setConfig` (saving an edit on a live dashboard) did not repaint.
- A change to a min, max or target entity did not repaint the bar.
- With severity set, an unavailable bar ignored `--bar-card-disabled-color`.
- An attribute's value was shown with the state's unit.
- `getCardSize` returned NaN for a height that is not in pixels ("3em").
- A repaint for one bar cleared the change indicator of another.
- A bar with no friendly name had an empty name; it now shows the entity id.
- Loading the file twice threw on `customElements.define`.
- Editor: a red mark showed under every Color field while the color was valid.

### Removed

- custom-card-helpers, and the `yaml` and `home-assistant-js-websocket` runtime
  dependencies. Lit is the only runtime dependency.
- `src/const.ts` (it said 3.1.7 while the package was 4.0.9; the version now comes from
  `package.json`) and `src/action-handler-directive.ts` (replaced by
  `src/action-handler.ts`).
- The 2022 icon tables (replaced by `ha-state-icon`).
- `name_attr` (#1) was not added: it never existed in this card or in the original
  custom-cards/bar-card.

### Build and tests

- npm instead of yarn: `yarn.lock` is replaced by `package-lock.json`.
- Rollup 5 without babel or terser. Building needs Node 22.22 or newer. TypeScript stays
  on 6: TypeScript 7 does not ship the JavaScript API that `@rollup/plugin-typescript`
  and typescript-eslint use, and both fail with it today.
- Flat eslint config (`eslint.config.js`). `npm run build` runs an npm audit gate and
  lint before rollup.
- Commands: `npm install`, `npm run build`, `npm test`, `npm run coverage`.
- 132 tests on Node's built-in runner, with no test dependencies. Function and branch
  coverage of `src/` is 100%. Tests load `tests/.build/bar-card.js`, built from the same
  source and config as `dist` with inline source maps; a test run never touches `dist/`.
- `tests/regressions.test.mjs` has one test per bug fixed (23), using only the public
  API, so it also runs against an old bundle:
  `BAR_CARD_BUNDLE=<path to old dist/bar-card.js> node --test tests/regressions.test.mjs`.
  The first 22 fail on 4.0.9; the #8 test fails on v4.0.8.

### Checked in Home Assistant

Checked on a Home Assistant 2026.12.2 test instance in headless Chrome, at commit
`009ef87` (before the number format, `origin` and `border_radius` changes):

- Light and dark theme at 1400 and 400 px wide, with no console errors or warnings.
- Sections view: the card ends exactly on its slot at natural height, 2 rows and 6 rows.
- Editor in Home Assistant's card dialog: every control is reached by Tab in order and has
  a name; after Remove, focus moves to Add entity.
- Actions: tap and Enter show the confirmation for a `perform-action` tap action; Shift+Enter
  with `hold_action: none` does nothing; double tap opens more-info.

5.0.0 itself is deployed to the same test instance with demo cards for `origin` and
`border_radius`. Those cards have not been checked in a browser yet. A text spacing check
and a long run on a production install have not been done.

### Documentation

- README: new options (`origin`, `border_radius`, `stack`, `hold_action`,
  `double_tap_action`, `grid_options`, severity `text`), the `bar-card-text-shadow`
  variable, the `ha-state-icon`, `bar-card-originbar` and `bar-card-row` elements, Home
  Assistant 2023.7 as the minimum, the visual editor, and examples for the zero point,
  rounded corners, entities as min, max and target, text states, actions, the sections
  view and number format.
- README corrections:
  - The `color`, `columns`, `decimal`, `height`, `icon`, `name`, `unit_of_measurement`,
    `tap_action` and `hold_action` defaults now match the code.
  - `entity` is required unless `entities` is used; `target` takes an entity.
  - The `entity_config` row is removed (nothing in this card or the original ever read it).
  - `bar-card-background` holds the bar and the `inside` elements; the `outside` elements
    are in `bar-card-card`.
  - Option tables are sorted A to Z, with required options first.
  - The card-mod examples use `card_mod:` with `style:` inside it, the form card-mod's
    README documents (v4.2.1), instead of a top-level `style:`. The Custom CSS example used
    `positions: title: inside`, which is not a position; it is now `name: inside`.
  - Example images load from this repository's `images/` folder instead of the
    mreysei and custom-cards forks.
  - The severity example's ranges meet (0-25, 25-50, 50-100), so values such as 25.5
    get a color.
