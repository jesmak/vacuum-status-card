import { css } from "lit";

export const styles = css`
    ha-card {
        box-sizing: border-box;
        /* ha-card's own transition covers every property, so the card would change size slowly. */
        transition: none;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
        position: relative;
        padding: 16px;
        --look-pad: 16px;
        container-type: inline-size;
        font-variant-numeric: tabular-nums;
    }

    ha-card.narrow {
        padding: 12px;
        --look-pad: 12px;
    }

    ha-card.compact {
        gap: 4px;
        padding-block: 12px;
    }

    button {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
        text-align: inherit;
    }

    button:disabled,
    select:disabled {
        cursor: default;
    }

    button:focus-visible,
    .menu:has(select:focus-visible) {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    ha-icon,
    ha-state-icon {
        flex: none;
        display: flex;
    }

    .info {
        --state: var(--info-color, #039be5);
    }

    .error {
        --state: var(--error-color, #db4437);
    }

    .warning {
        --state: var(--warning-color, #ffa600);
    }

    /* The header: the disc, the name over the state, and what is wrong at its right. */
    .head {
        flex: none;
        display: flex;
        align-items: flex-start;
        gap: 8px;
        height: 46px;
        min-width: 0;
    }

    .look-disc {
        --look-state: var(--state);
    }

    .texts {
        flex: 1 1 0;
        min-width: 0;
    }

    /* The name shares the disc's centre line, as every card's title does. */
    .head .texts {
        padding-top: 4px;
    }

    .head .state {
        margin-top: 2px;
    }

    .texts > * {
        display: block;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .state {
        font-size: 12px;
        line-height: 16px;
        color: var(--state, var(--secondary-text-color));
    }

    /* The state in a hidden name's place. */
    .toned {
        color: var(--state, inherit);
    }

    /* A hold on a touch screen would otherwise select the text. */
    .acts {
        user-select: none;
        -webkit-touch-callout: none;
    }

    /* Pills that open a popup, as wide as their words where the header has the room, and marks where it hasn't. */
    .marks {
        flex: none;
        display: flex;
        align-items: center;
        gap: 6px;
        height: 32px;
    }

    .pill {
        position: relative;
        display: flex;
        align-items: center;
        gap: 4px;
        box-sizing: border-box;
        height: 26px;
        padding: 3px 10px 3px 8px;
        border: 1px solid transparent;
        border-radius: 999px;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
        color: var(--primary-text-color);
        background: color-mix(in srgb, var(--state) 15%, transparent);
        --mdc-icon-size: 16px;
    }

    .pill ha-icon {
        color: var(--state);
    }

    .pill.mark {
        justify-content: center;
        width: 24px;
        height: 24px;
        padding: 0;
    }

    .pill.open {
        border-color: var(--state);
    }

    .badge {
        position: absolute;
        top: -4px;
        right: -5px;
        min-width: 15px;
        height: 15px;
        box-sizing: border-box;
        padding: 0 3px;
        border-radius: 999px;
        font-size: 11px;
        line-height: 15px;
        font-weight: 700;
        text-align: center;
        color: var(--ha-card-background, var(--card-background-color, #fff));
        background: var(--state);
    }

    .popup {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        width: max-content;
        max-width: min(270px, calc(100vw - 16px));
        padding: 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        pointer-events: none;
    }

    .open + .popup {
        pointer-events: auto;
    }

    .block + .block {
        margin-top: 8px;
    }

    .block-title {
        display: flex;
        align-items: center;
        gap: 4px;
        margin-bottom: 4px;
        font-weight: 600;
        --mdc-icon-size: 13px;
    }

    .block-title ha-icon {
        color: var(--state);
    }

    .block-text {
        white-space: pre-line;
        overflow-wrap: anywhere;
    }

    .block-buttons {
        display: flex;
        justify-content: flex-end;
        margin-top: 6px;
    }

    .reset {
        padding: 1px 8px;
        border: 1px solid var(--divider-color);
        border-radius: 999px;
    }

    /* The map, in a chart's frame. */
    .map {
        flex: none;
        display: grid;
        place-items: center;
        --plot-ground: color-mix(in srgb, var(--secondary-text-color) 5%, transparent);
    }

    .held .map {
        flex: 1 1 0;
        min-height: 96px;
    }

    .away .map > * {
        opacity: 0.4;
    }

    .drawing {
        position: relative;
    }

    .drawing svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
    }

    .map img {
        display: block;
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
    }

    .floor {
        fill: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
    }

    .room path {
        fill: color-mix(in srgb, var(--secondary-text-color) 24%, transparent);
    }

    .room path.press,
    .room circle {
        fill: transparent;
        stroke: none;
    }

    .room:nth-child(even) path:not(.press) {
        fill: color-mix(in srgb, var(--secondary-text-color) 32%, transparent);
    }

    .room[role] {
        cursor: pointer;
        outline: none;
    }

    .room.on path:not(.press) {
        fill: color-mix(in srgb, var(--primary-color) 48%, transparent);
    }

    .room:focus-visible path:not(.press) {
        stroke: var(--primary-color);
        stroke-width: 2px;
        vector-effect: non-scaling-stroke;
    }

    .walls {
        fill: color-mix(in srgb, var(--secondary-text-color) 75%, transparent);
        pointer-events: none;
    }

    .track {
        fill: none;
        stroke: var(--primary-text-color);
        stroke-opacity: 0.55;
        stroke-width: 1px;
        vector-effect: non-scaling-stroke;
        pointer-events: none;
    }

    .label,
    .place {
        position: absolute;
        transform: translate(-50%, -50%);
        pointer-events: none;
    }

    .label {
        font-size: 11px;
        line-height: 13px;
        white-space: nowrap;
        text-shadow:
            0 0 3px var(--card-background-color, #fff),
            0 0 3px var(--card-background-color, #fff);
    }

    .label.unlinked {
        color: var(--secondary-text-color);
    }

    .place {
        display: grid;
        place-items: center;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        color: var(--card-background-color, #fff);
        background: var(--primary-text-color);
        box-shadow: 0 0 0 2px var(--card-background-color, #fff);
        --mdc-icon-size: 14px;
    }

    .place.dock {
        width: 16px;
        height: 16px;
        background: var(--success-color, #43a047);
        --mdc-icon-size: 12px;
    }

    /* The rooms as pills, which scroll in a card held to a height. */
    .rooms {
        flex: none;
    }

    /* With room for the focus rings, which the scroller would cut. */
    .held .rooms {
        flex: 0 1 auto;
        min-height: 32px;
        box-sizing: border-box;
        margin-block: -3px;
        margin-inline-start: -3px;
        padding-block: 3px;
        padding-inline-start: 3px;
    }

    .look-pill:disabled {
        opacity: 0.5;
    }

    .details {
        flex: none;
        height: 20px;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* The settings: a tray of buttons for the suction, or of menus. */
    .tray {
        flex: none;
        display: grid;
        grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
        gap: 3px;
        padding: 3px;
        border-radius: 10px;
        background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
    }

    /* A third menu under two has their row's width. */
    .pairs .menu:last-child:nth-child(odd) {
        grid-column: 1 / -1;
    }

    .speed {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 36px;
        border-radius: 8px;
        font-size: 12px;
        line-height: 16px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        --mdc-icon-size: 18px;
    }

    .speed.on {
        color: var(--primary-color);
        font-weight: 500;
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    }

    .menu {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 16px;
        align-items: center;
        gap: 4px;
        height: 36px;
        padding: 0 6px 0 10px;
        border-radius: 8px;
        --mdc-icon-size: 16px;
    }

    .menu ha-icon,
    .menu small {
        color: var(--secondary-text-color);
    }

    .menu small,
    .menu b {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .menu small {
        font-size: 11px;
        line-height: 14px;
    }

    .menu b {
        font-size: 12px;
        line-height: 16px;
        font-weight: 500;
    }

    /* The browser's own menu, over its drawn button. */
    .menu select {
        position: absolute;
        inset: 0;
        width: 100%;
        opacity: 0;
        cursor: pointer;
        font: inherit;
        font-size: 14px;
    }

    .menu option {
        color: var(--primary-text-color);
        background: var(--card-background-color, #fff);
    }

    /* The buttons: the main one a filled pill in the primary colour, the others round, all 36 px. */
    .buttons {
        flex: none;
        display: flex;
        gap: 8px;
        min-width: 0;
    }

    /* A press just outside a button counts too, to the middle of the gap, so a finger has 44 px. */
    .buttons > button {
        position: relative;
    }

    .buttons > button::after {
        content: "";
        position: absolute;
        inset: -4px;
    }

    .main {
        flex: 1 1 auto;
        min-width: 0;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 0 12px;
        border-radius: 999px;
        font-size: 14px;
        font-weight: 500;
        color: var(--text-primary-color, #fff);
        background: var(--primary-color);
        --mdc-icon-size: 18px;
    }

    .main span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .round {
        flex: none;
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        color: var(--primary-text-color);
        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        --mdc-icon-size: 18px;
    }

    .main:disabled,
    .round:disabled,
    .tray:has(:disabled) {
        opacity: 0.38;
    }

    /* Where the main button is too narrow for its words beside its icon, the icon goes first. */
    @container (max-width: 250px) {
        .main ha-icon {
            display: none;
        }
    }

    /* The line: the disc, the name over the state, a mark and the main button, over a button that opens the whole card. */
    ha-card.line {
        flex-direction: row;
        align-items: center;
        justify-content: flex-start;
        padding: 0 12px;
    }

    .cover {
        position: absolute;
        inset: 0;
        border-radius: inherit;
    }

    .cover:focus-visible {
        outline-offset: -2px;
    }

    .line .look-disc,
    .line .texts {
        pointer-events: none;
    }

    .line .marks,
    .line .round {
        position: relative;
    }

    .line b {
        font-size: 14px;
        line-height: 18px;
        font-weight: 500;
    }

    .line .round {
        width: 32px;
        height: 32px;
        --mdc-icon-size: 18px;
    }

    /* The dialog is as high as the window lets it be, and it is its card's frame. The frame is unset on the card, as the
       dialog's own background reads the same variable. */
    .look-dialog {
        padding: 0;
        max-height: calc(100dvh - 16px);
        overflow: auto;
    }

    .look-dialog > * {
        flex: none;
        width: 100%;
    }

    :host([in-dialog]) ha-card {
        --ha-card-border-width: 0;
        --ha-card-box-shadow: none;
        --ha-card-background: transparent;
    }

    @media (hover: hover) {
        .look-disc.acts:hover {
            background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 30%, transparent);
        }

        .state.acts:hover,
        .toned.acts:hover {
            text-decoration: underline;
        }

        .pill:not(.open):hover,
        .reset:hover {
            border-color: var(--secondary-text-color);
        }

        .room[role]:not(.on):hover path:not(.press) {
            fill: color-mix(in srgb, var(--secondary-text-color) 44%, transparent);
        }

        .look-pill:disabled:hover {
            border-color: var(--divider-color);
        }

        .speed:not(.on):not(:disabled):hover,
        .menu:hover:has(select:not(:disabled)) ha-icon {
            color: var(--primary-text-color);
        }

        .menu:hover:has(select:not(:disabled)),
        .cover:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }

        .main:not(:disabled):hover {
            filter: brightness(1.1);
        }

        .round:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
        }
    }
`;
