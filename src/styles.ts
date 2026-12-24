import { html } from 'lit';

// A <style> element in the template rather than static styles: card-mod adds its own <style>
// to the shadow root, and adopted static styles would come after it in the cascade and
// override every card-mod rule of equal specificity.
export const styles = html`
  <style>
    :host {
      display: block;
      height: 100%;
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
    .warning {
      display: block;
      color: black;
      background-color: #fce588;
      padding: 8px;
    }
    #states {
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }
    #states > * {
      margin-bottom: 8px;
    }
    #states > :last-child {
      margin-top: 0px;
      margin-bottom: 0px;
    }
    #states > :first-child {
      margin-top: 0px;
    }
    ha-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      box-sizing: border-box;
    }
    /* Rows set in a sections view's Layout tab fix the slot height: the card fills it, and
       bars that need more room are cut at the card's edge instead of drawing over the card
       below (guide D7) */
    ha-card.fill {
      overflow: hidden;
    }
    bar-card-row {
      display: flex;
      flex-grow: 1;
    }
    bar-card-row > div {
      flex-basis: 100%;
    }
    bar-card-row:empty {
      display: none;
    }
    bar-card-card {
      display: flex;
      flex-basis: 100%;
      flex-direction: row;
      margin-right: 8px;
    }
    bar-card-card:last-child {
      margin-right: 0px;
    }
    bar-card-background {
      flex-grow: 1;
      position: relative;
    }
    bar-card-background[role='button'] {
      cursor: pointer;
    }
    bar-card-background:focus-visible {
      outline: 2px solid var(--primary-text-color);
      outline-offset: 2px;
    }
    bar-card-name {
      overflow-wrap: anywhere;
    }
    bar-card-iconbar {
      color: var(--ha-icon-color);
      align-items: center;
      align-self: center;
      display: flex;
      height: 40px;
      justify-content: center;
      position: relative;
      width: 40px;
    }
    bar-card-currentbar,
    bar-card-backgroundbar,
    bar-card-contentbar,
    bar-card-targetbar,
    bar-card-animationbar {
      position: absolute;
      height: 100%;
      width: 100%;
      border-radius: var(--bar-card-border-radius, var(--ha-card-border-radius));
    }
    bar-card-contentbar {
      align-items: center;
      color: var(--primary-text-color);
      display: flex;
      justify-content: flex-start;
      /* Text inside the bar sits on the bar color, which no single text color can read
         against in both themes (dark theme text on the default blue was 2.0:1). A 1px
         outline in the card background color puts the text on that color instead:
         primary text 18.4:1 light, 13.0:1 dark (guide D1). --bar-card-text-shadow: none
         turns it off. */
      --bar-card-halo: var(--ha-card-background, var(--card-background-color, #fff));
      text-shadow: var(
        --bar-card-text-shadow,
        -1px -1px 0 var(--bar-card-halo),
        1px -1px 0 var(--bar-card-halo),
        -1px 1px 0 var(--bar-card-halo),
        1px 1px 0 var(--bar-card-halo),
        0 0 3px var(--bar-card-halo)
      );
    }
    .contentbar-direction-right {
      flex-direction: row;
    }
    .contentbar-direction-up {
      flex-direction: column;
    }
    bar-card-backgroundbar {
      background: var(--bar-color);
      filter: brightness(0.5);
      opacity: 0.25;
    }
    /* The fill is the bar color clipped to --bar-start-percent .. --bar-percent, with the
       bar's corner radius on both ends of the fill (issue #15). The 0px fallback matters: an
       undefined radius would make the whole clip-path invalid and show a full bar. */
    bar-card-currentbar {
      --bar-card-fill-radius: var(--bar-card-border-radius, var(--ha-card-border-radius, 0px));
      background: var(--bar-color);
      clip-path: inset(
        0 calc(100% - var(--bar-percent)) 0 var(--bar-start-percent, 0%) round var(--bar-card-fill-radius)
      );
    }
    bar-card-currentbar.currentbar-direction-up {
      clip-path: inset(
        calc(100% - var(--bar-percent)) 0 var(--bar-start-percent, 0%) 0 round var(--bar-card-fill-radius)
      );
    }
    bar-card-targetbar {
      background: linear-gradient(
        to var(--bar-direction),
        #0000 var(--bar-percent),
        var(--bar-color) var(--bar-percent),
        var(--bar-color) var(--bar-target-percent),
        #0000 var(--bar-target-percent)
      );
      display: var(--target-display);
      filter: brightness(0.66);
      opacity: 0.33;
    }
    bar-card-markerbar,
    bar-card-originbar {
      background: var(--bar-color);
      filter: brightness(0.75);
      opacity: 50%;
      position: absolute;
    }
    bar-card-animationbar {
      background-repeat: no-repeat;
      filter: brightness(0.75);
      opacity: 0%;
    }
    .animationbar-horizontal {
      background: linear-gradient(to var(--animation-direction), var(--bar-color) 0%, var(--bar-color) 1%, #0000 1%);
    }
    .animationbar-vertical {
      background: linear-gradient(to var(--animation-direction), #0000 0%, #0000 1%, var(--bar-color) 1%);
    }
    @keyframes animation-increase {
      0% {
        opacity: 50%;
        background-size: var(--bar-percent) 100%;
      }
      100% {
        opacity: 0%;
        background-size: 10000% 100%;
      }
    }
    @keyframes animation-decrease {
      0% {
        opacity: 0%;
        background-size: 10000%;
      }
      100% {
        opacity: 50%;
        background-size: var(--bar-percent);
      }
    }
    @keyframes animation-increase-vertical {
      0% {
        opacity: 50%;
        background-size: 100% var(--bar-percent);
      }
      100% {
        background-size: 100% 0%;
        opacity: 0%;
      }
    }
    @keyframes animation-decrease-vertical {
      0% {
        background-size: 100% 100%;
        opacity: 0%;
      }
      100% {
        opacity: 50%;
        background-size: 100% var(--bar-percent);
      }
    }
    bar-card-indicator {
      align-self: center;
      color: var(--bar-color);
      filter: brightness(0.75);
      height: 16px;
      width: 16px;
      position: relative;
      text-align: center;
      opacity: 0;
    }
    .indicator-direction-right {
      margin-right: -16px;
      left: -6px;
    }
    .indicator-direction-up {
      margin: 4px;
    }
    @keyframes bar-card-indicator-fade-a {
      0% { opacity: 1; }
      100% { opacity: 0; }
    }
    @keyframes bar-card-indicator-fade-b {
      0% { opacity: 1; }
      100% { opacity: 0; }
    }
    bar-card-name {
      align-items: center;
      align-self: center;
      justify-content: center;
      margin: 4px;
      overflow: hidden;
      position: relative;
      text-align: left;
      text-overflow: ellipsis;
    }
    bar-card-name,
    bar-card-value {
      line-height: 1;      /* makes line-height = font-size */
    }
    .name-outside {
      margin-left: 16px;
    }
    bar-card-value,
    bar-card-min,
    bar-card-max,
    bar-card-divider {
      align-self: center;
      position: relative;
    }
    /* Secondary text color, not primary at half opacity (2.7:1 light, 1.4:1 dark on the
       bar): 4.8:1 light, 6.1:1 dark on the card or the halo (guide D1) */
    bar-card-min,
    bar-card-max,
    bar-card-divider {
      color: var(--secondary-text-color);
      font-size: 10px;
      margin: 2px;
    }
    .min-direction-up {
      margin-top: auto;
    }
    .min-direction-right {
      margin-left: auto;
    }
    bar-card-divider {
      margin-left: 0px;
      margin-right: 0px;
    }
    bar-card-value {
      white-space: nowrap;
      margin: 4px;
    }
    .value-direction-right {
      margin-left: auto;
    }
    .value-direction-up {
      margin-top: auto;
    }
  </style>
`;

export default styles;
