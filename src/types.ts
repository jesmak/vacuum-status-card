import type { ActionConfig, LovelaceCardConfig } from "./hass";
import type { SizeConfig } from "./list-size";

/** The vacuum's companion entities the card can use one of, each found on its own or chosen in the editor. */
export const SLOTS = ["map", "battery", "room", "area", "time", "last_clean", "count", "error", "dock_error"] as const;
export type Slot = (typeof SLOTS)[number];

/** The companion entities there can be several of: settings to choose from, parts that wear, and sensors of a problem. */
export const LISTS = ["selects", "consumables", "problems"] as const;
export type List = (typeof LISTS)[number];

/** The most settings the card has menus for, besides the suction. */
export const MOST_SELECTS = 3;

/** Written in place of an entity to turn a slot off, so what was found isn't used. */
export const NONE = "none";

export const LAYOUTS = ["full", "compact", "line"] as const;
export type Layout = (typeof LAYOUTS)[number];

/** The full layout's parts that can be left out, in the order they are drawn. */
export const PARTS = ["map", "rooms", "details", "settings"] as const;
export type Part = (typeof PARTS)[number];

/** The rows the map can be given. */
export const MIN_MAP_ROWS = 2;
export const MAX_MAP_ROWS = 12;

/** `auto` is the vacuum entity's own icon, `custom` is `icon`, and no icon without one. */
export const ICON_MODES = ["auto", "custom"] as const;
type IconMode = (typeof ICON_MODES)[number];

/** An icon without a mode is the user's own. */
export function iconModeOf(config: Pick<VacuumStatusCardConfig, "icon_mode" | "icon">): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

/** What a tap, a hold and a double tap do. A tap opens more-info by default, the others do nothing. */
export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

export interface VacuumStatusCardConfig extends LovelaceCardConfig, ActionsConfig, Omit<SizeConfig, "list_rows"> {
    /** The vacuum entity. */
    entity: string;
    layout?: Layout;
    /** Replaces the device's name. One of only spaces is no name, and the vacuum's state takes its place. */
    name?: string;
    icon_mode?: IconMode | null;
    /** The user's own icon, with `icon_mode: custom`. */
    icon?: string;
    /** Whether the icon takes the colour of the vacuum's state. Left out, it does. */
    icon_color?: boolean;
    /** The parts the full layout leaves out. */
    hide?: Part[];
    /** The map's height in rows. Left out, it follows the map's own shape. */
    map_rows?: number;
    /** Only what differs from what the card finds by itself: an entity in place of the found one, or "none". */
    entities?: Partial<Record<Slot, string>>;
    /** Each in place of all the card finds by itself. An empty list is none. */
    selects?: string[];
    consumables?: string[];
    problems?: string[];
}
