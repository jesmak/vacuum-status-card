/** The card's heights: the fixed ones of the small layouts, and how the full one's map takes what whole rows leave over. */
import { heightStyle, rowsHeight, wholeRows } from "./list-size";
import type { Layout, VacuumStatusCardConfig } from "./types";

/** The rows the small layouts take. The full one follows its content. */
export const ROWS: Record<Exclude<Layout, "full">, number> = { compact: 2, line: 1 };

/** Every layout's least width in a sections view's columns, which leaves room for the buttons. */
export const MIN_COLUMNS = 9;

/** Under this card width the padding is 12 px, as on every card. */
export const NARROW_PX = 400;

/** The gap between two parts of the full layout. */
export const GAP_PX = 10;

/** The least and the greatest height the map gets by itself, as shares of its width, so a tall home doesn't fill the page. */
const MAP_SHAPE = { least: 0.4, most: 0.9 };

/** How much of its own height the map gives up to have the card a row lower. */
const MAP_SQUEEZE = 0.09;

/** The map's least height in a card held to a height. */
const LEAST_MAP_PX = 96;

/** The full layout's parts at their least: the header, a line of rooms, the details, a tray, a second row of menus, the buttons. */
const PART_PX = { header: 46, rooms: 26, details: 20, tray: 42, menus: 39, buttons: 36 };

/** Whether the layout tab or the card's own settings hold the full layout to a height. */
export function isHeld(config: VacuumStatusCardConfig, layout: string | undefined): boolean {
    return heightStyle(config, layout) !== "";
}

/** The map's own height at a width: as set in rows, or by the map's shape. */
export function mapHeight(config: VacuumStatusCardConfig, width: number, shape: number): number {
    if (config.map_rows) return rowsHeight(config.map_rows);
    return width * Math.min(MAP_SHAPE.most, Math.max(MAP_SHAPE.least, shape));
}

/**
 * The heights of a card that follows its content on whole rows, and of its map, which takes what the last row leaves
 * over. `rest` is all of the card but the map. A map of a set height gives up nothing.
 */
export function filledMap(config: VacuumStatusCardConfig, rest: number, map: number): { card: number; map: number } {
    const card = wholeRows(rest + map * (config.map_rows ? 1 : 1 - MAP_SQUEEZE) - 0.01);
    return { card, map: card - rest };
}

/** The full layout's parts that the config and the robot leave it. */
export interface Shown {
    map: boolean;
    rooms: boolean;
    details: boolean;
    /** How many settings it has. */
    settings: number;
}

/** The least rows a full card can be held to, with its settings on two rows at the narrowest and its map at its least. */
export function leastRows(shown: Shown): number {
    const parts = [
        PART_PX.header,
        ...(shown.map ? [LEAST_MAP_PX] : []),
        ...(shown.rooms ? [PART_PX.rooms] : []),
        ...(shown.details ? [PART_PX.details] : []),
        ...(shown.settings ? [PART_PX.tray + (shown.settings > 2 ? PART_PX.menus : 0)] : []),
        PART_PX.buttons,
    ];
    const content = parts.reduce((sum, height) => sum + height, 0) + (parts.length - 1) * GAP_PX + 2 * 12 + 2;
    return Math.ceil((content + 8) / 64);
}
