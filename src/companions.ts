/**
 * Finds the vacuum's companion entities on its own device and its dock's: the map, the battery, the settings, the parts
 * that wear with the buttons that reset them, and the sensors that tell of a problem.
 *
 * Two layers. Home Assistant's own standards find a few for any vacuum (a battery is a sensor with the battery device
 * class). The rest is known by integration, by the translation keys its entities carry, which stay put when a user renames
 * an entity. Valetudo's entities come through MQTT and have no such keys, so they are known by their unique IDs, which the
 * card asks Home Assistant for. The configuration then holds only what differs from what was found.
 */
import type { HassEntity, HomeAssistant } from "./hass";
import { LISTS, MOST_SELECTS, NONE, SLOTS } from "./types";
import type { List, Slot, VacuumStatusCardConfig } from "./types";

/** The domains a slot's entity can be in. */
export const SLOT_DOMAINS: Record<Slot, string[]> = {
    map: ["image", "camera"],
    battery: ["sensor"],
    room: ["sensor"],
    area: ["sensor"],
    time: ["sensor"],
    last_clean: ["sensor"],
    count: ["sensor"],
    error: ["sensor"],
    dock_error: ["sensor"],
};

export const LIST_DOMAINS: Record<List, string[]> = {
    selects: ["select", "input_select"],
    consumables: ["sensor"],
    problems: ["binary_sensor", "sensor"],
};

/** A part that wears, as the card names it. Any other is called by its entity's name. */
export type PartKind = "main_brush" | "side_brush" | "filter" | "sensors" | "mop" | "dust_bag" | "other";

/** A problem a sensor tells of, as the card names it. Any other is called by its entity's name. */
export type ProblemKind = "clean_water" | "dirty_water" | "detergent" | "dustbin" | "dust_bag" | "other";

/** A setting to choose from, as the card names it, in the order they are drawn. Any other is called by its entity's name. */
const SETTINGS = ["water", "cycles", "mode"] as const;
type SettingKind = (typeof SETTINGS)[number];

/** What the card makes of an entity. `part` and `reset` are the integration's own name of a part, which pairs the two. */
interface Role {
    slot?: Slot;
    part?: string;
    reset?: string;
    select?: SettingKind;
    problem?: ProblemKind;
}

/** What the integrations call the parts the card has words for. */
const PART_KINDS: Record<string, PartKind> = {
    main_brush: "main_brush",
    brush: "main_brush",
    brush_main: "main_brush",
    side_brush: "side_brush",
    brush_side_left: "side_brush",
    brush_side_right: "side_brush",
    filter: "filter",
    filter_main: "filter",
    dust_case_heap: "filter",
    sensor: "sensors",
    cleaning_sensor: "sensors",
    unit_care: "sensors",
    mop: "mop",
    mop_all: "mop",
    mop_main: "mop",
    round_mop: "mop",
    bin_dock: "dust_bag",
    dust_bag: "dust_bag",
};

/** By integration, the translation keys it gives its entities, or for Valetudo the ends of their unique IDs. */
const ROLES: Record<string, Record<string, Role>> = {
    mqtt: {
        MapData: { slot: "map" },
        battery_level: { slot: "battery" },
        error: { slot: "error" },
        dock_status: { slot: "dock_error" },
        CurrentStatisticsCapability_area: { slot: "area" },
        CurrentStatisticsCapability_time: { slot: "time" },
        TotalStatisticsCapability_count: { slot: "count" },
        WaterUsageControlCapability: { select: "water" },
        OperationModeControlCapability: { select: "mode" },
        water_tank_clean_dock_component: { problem: "clean_water" },
        water_tank_dirty_dock_component: { problem: "dirty_water" },
        dustbag_dock_component: { problem: "dust_bag" },
        detergent_dock_component: { problem: "detergent" },
    },
    roborock: {
        current_room: { slot: "room" },
        cleaning_area: { slot: "area" },
        cleaning_time: { slot: "time" },
        last_clean_end: { slot: "last_clean" },
        total_cleaning_count: { slot: "count" },
        vacuum_error: { slot: "error" },
        dock_error: { slot: "dock_error" },
        mop_intensity: { select: "water" },
        water_flow: { select: "water" },
        cleaning_cycles: { select: "cycles" },
        cleaning_mode: { select: "mode" },
        main_brush_time_left: { part: "main_brush" },
        reset_main_brush_consumable: { reset: "main_brush" },
        side_brush_time_left: { part: "side_brush" },
        reset_side_brush_consumable: { reset: "side_brush" },
        filter_time_left: { part: "filter" },
        reset_air_filter_consumable: { reset: "filter" },
        sensor_time_left: { part: "sensor" },
        reset_sensor_consumable: { reset: "sensor" },
        mop_life_time_left: { part: "mop" },
        // What is left of a Q10's parts.
        main_brush_life: { part: "main_brush" },
        side_brush_life: { part: "side_brush" },
        filter_life: { part: "filter" },
        sensor_life: { part: "sensor" },
        strainer_time_left: { part: "strainer" },
        reset_dock_strainer_consumable: { reset: "strainer" },
        cleaning_brush_time_left: { part: "cleaning_brush" },
        reset_dock_cleaning_brush_consumable: { reset: "cleaning_brush" },
        water_shortage: { problem: "clean_water" },
        clean_box_empty: { problem: "clean_water" },
        dirty_box_full: { problem: "dirty_water" },
        clean_fluid_empty: { problem: "detergent" },
    },
    ecovacs: {
        map: { slot: "map" },
        stats_area: { slot: "area" },
        stats_time: { slot: "time" },
        total_stats_cleanings: { slot: "count" },
        error: { slot: "error" },
        water_amount: { select: "water" },
        work_mode: { select: "mode" },
    },
    xiaomi_miio: {
        clean_area: { slot: "area" },
        clean_time: { slot: "time" },
        last_clean_end: { slot: "last_clean" },
        count: { slot: "count" },
        main_brush_left: { part: "main_brush" },
        reset_vacuum_main_brush: { reset: "main_brush" },
        side_brush_left: { part: "side_brush" },
        reset_vacuum_side_brush: { reset: "side_brush" },
        filter_left: { part: "filter" },
        reset_vacuum_filter: { reset: "filter" },
        sensor_dirty_left: { part: "sensor" },
        reset_vacuum_sensor_dirty: { reset: "sensor" },
        is_water_shortage: { problem: "clean_water" },
    },
    roomba: {
        total_missions: { slot: "count" },
        bin_full: { problem: "dustbin" },
    },
    romy: {
        total_number_of_cleaning_runs: { slot: "count" },
        water_tank_empty: { problem: "clean_water" },
    },
    matter: {
        clean_mode: { select: "mode" },
    },
};

/** The parts of the integrations that name them all alike, the reset buttons first. */
const PART_KEYS: Record<string, { reset: RegExp; part: RegExp }> = {
    mqtt: { reset: /^ConsumableMonitoringCapability_(.+)_reset$/, part: /^ConsumableMonitoringCapability_(.+)$/ },
    ecovacs: { reset: /^reset_lifespan_(.+)$/, part: /^lifespan_(.+)$/ },
};

function roleOf(platform: string, key: string): Role | undefined {
    const known = ROLES[platform]?.[key];
    const keys = PART_KEYS[platform];
    if (known || !keys) return known;
    const reset = keys.reset.exec(key)?.[1];
    if (reset) return { reset };
    const part = keys.part.exec(key)?.[1];
    return part ? { part } : undefined;
}

/** What Home Assistant's registry tells of an entity when asked, and doesn't hand to every card. */
export interface Registered {
    unique_id?: string;
    options?: { vacuum?: { area_mapping?: Record<string, string[]> } };
}

export type Registry = Record<string, Registered | null | undefined>;

/** Asks the registry for the vacuum's room links and, for Valetudo, for its entities' unique IDs. Any user may. */
export function askRegistry(hass: HomeAssistant, vacuum: string): Promise<Registry> {
    const others = platformOf(hass, vacuum) === "mqtt" ? deviceEntities(hass, vacuum) : [];
    return hass.callWS<Registry>({ type: "config/entity_registry/get_entries", entity_ids: [vacuum, ...others] });
}

export function domain(entityId: string): string {
    return entityId.split(".")[0];
}

/** The integration the vacuum comes from, such as "roborock". */
function platformOf(hass: HomeAssistant, vacuum: string): string | undefined {
    return hass.entities?.[vacuum]?.platform;
}

/** The vacuum's device, and its dock's where the integration makes that a device of its own, as Roborock's does. */
function devicesOf(hass: HomeAssistant, vacuum: string): Set<string> {
    const device = hass.entities?.[vacuum]?.device_id;
    if (!device) return new Set();
    const docks = new Set((hass.devices?.[device]?.identifiers ?? []).map(([owner, id]) => `${owner} ${id}_dock`));
    const others = Object.values(hass.devices ?? {}).filter((other) =>
        other?.identifiers?.some(([owner, id]) => docks.has(`${owner} ${id}`)),
    );
    return new Set([device, ...others.map((other) => other!.id)]);
}

/** Each entity registry's vacuums' other entities, so the registry is gone through once, not at every state change. */
const onDevices = new WeakMap<NonNullable<HomeAssistant["entities"]>, Map<string, { devices: unknown; ids: string[] }>>();

/** The other entities on the vacuum's devices, hidden ones last, so a found one is one the user still sees. */
export function deviceEntities(hass: HomeAssistant, vacuum: string): string[] {
    const registry = hass.entities;
    if (!registry) return [];
    let vacuums = onDevices.get(registry);
    if (!vacuums) {
        vacuums = new Map();
        onDevices.set(registry, vacuums);
    }
    const known = vacuums.get(vacuum);
    if (known && known.devices === hass.devices) return known.ids;
    const devices = devicesOf(hass, vacuum);
    const ids = Object.values(registry)
        .filter((entry) => !!entry?.device_id && devices.has(entry.device_id) && entry.entity_id !== vacuum)
        .sort((a, b) => Number(!!a!.hidden) - Number(!!b!.hidden) || a!.entity_id.localeCompare(b!.entity_id))
        .map((entry) => entry!.entity_id);
    vacuums.set(vacuum, { devices: hass.devices, ids });
    return ids;
}

/** The entities the card uses, and what it knows of those it can name in its own words. */
export interface Companions extends Record<List, string[]> {
    slots: Partial<Record<Slot, string>>;
    /** What a found setting, part or problem sensor is, by its entity. */
    settings: Record<string, SettingKind>;
    parts: Record<string, PartKind>;
    kinds: Record<string, ProblemKind>;
    /** The button that resets a part, by the part's sensor. */
    resets: Record<string, string>;
    /** The select that tells which floor the robot is on. */
    floor?: string;
}

/** Valetudo's unique IDs are the robot's name, the kind of the entity and what the entity is, such as `rosie_sensor_error`. */
const VALETUDO_ID = /^.*?_(?:sensor|button|select|camera)_(.+)$/;

/** What an integration tells of an entity: its translation key, or for Valetudo the end of its unique ID. */
function keyOf(hass: HomeAssistant, id: string, registry: Registry): string {
    if (platformOf(hass, id) === "mqtt") return VALETUDO_ID.exec(registry[id]?.unique_id ?? "")?.[1] ?? "";
    return hass.entities?.[id]?.translation_key ?? "";
}

/** A slot by Home Assistant's own device classes, or a map by its domain, for any vacuum. */
function genericSlot(platform: string, entity: HassEntity | undefined): Slot | undefined {
    if (!entity) return undefined;
    const kind = domain(entity.entity_id);
    if (kind === "sensor" && entity.attributes.device_class === "battery") return "battery";
    // Roborock's map images are named after the maps, and an unknown integration's map by its ID.
    if (kind === "image" && (platform === "roborock" || /map/.test(entity.entity_id))) return "map";
    return kind === "camera" && /map/.test(entity.entity_id) ? "map" : undefined;
}

/** Of a robot's several maps, that of the floor the robot tells, else the image updated last. An image's state is that time. */
function currentMap(hass: HomeAssistant, maps: HassEntity[], floor: string | undefined): string | undefined {
    const told = floor && maps.find(({ entity_id }) => hass.entities?.[entity_id]?.name === floor);
    const updated = (map: HassEntity) => Date.parse(map.state) || 0;
    const later = (last: HassEntity, map: HassEntity) =>
        domain(map.entity_id) === domain(last.entity_id) && updated(map) > updated(last) ? map : last;
    return (told || (maps.length ? maps.reduce(later) : undefined))?.entity_id;
}

/** Everything the card finds by itself. */
export function findCompanions(hass: HomeAssistant, vacuum: string, registry: Registry): Companions {
    const found: Companions = { slots: {}, selects: [], consumables: [], problems: [], settings: {}, parts: {}, kinds: {}, resets: {} };
    const generic: Partial<Record<Slot, string>> = {};
    const sensors = new Map<string, string>();
    const buttons = new Map<string, string>();
    const maps: HassEntity[] = [];
    for (const id of deviceEntities(hass, vacuum)) {
        const platform = platformOf(hass, id) ?? "";
        const kind = domain(id);
        const entity = hass.states[id];
        const key = keyOf(hass, id, registry);
        const role = roleOf(platform, key) ?? {};
        if (role.slot && SLOT_DOMAINS[role.slot].includes(kind)) found.slots[role.slot] ??= id;
        if (role.select && LIST_DOMAINS.selects.includes(kind)) found.settings[id] = role.select;
        if (role.part && kind === "sensor" && !sensors.has(role.part)) sensors.set(role.part, id);
        if (role.reset && kind === "button" && !buttons.has(role.reset)) buttons.set(role.reset, id);
        if (role.problem || (kind === "binary_sensor" && entity?.attributes.device_class === "problem")) {
            found.problems.push(id);
            found.kinds[id] = role.problem ?? "other";
        }
        const slot = genericSlot(platform, entity);
        if (slot === "map") maps.push(entity!);
        else if (slot) generic[slot] ??= id;
        if (platform === "roborock" && key === "selected_map") found.floor = id;
    }
    const map = currentMap(hass, maps, hass.states[found.floor ?? ""]?.state);
    if (map) generic.map = map;
    found.slots = { ...generic, ...found.slots };
    const place = (id: string) => SETTINGS.indexOf(found.settings[id]);
    found.selects = Object.keys(found.settings)
        .sort((a, b) => place(a) - place(b))
        .slice(0, MOST_SELECTS);
    for (const [part, id] of sensors) {
        found.consumables.push(id);
        found.parts[id] = PART_KINDS[part] ?? "other";
        const reset = buttons.get(part);
        if (reset) found.resets[id] = reset;
    }
    return found;
}

/** What the card uses: what it found, with the configuration's changes on top. */
export function withChanges(found: Companions, config: VacuumStatusCardConfig): Companions {
    const slots = { ...found.slots };
    for (const slot of SLOTS) {
        const chosen = config.entities?.[slot];
        if (chosen === NONE) delete slots[slot];
        else if (chosen) slots[slot] = chosen;
    }
    return {
        ...found,
        slots,
        selects: (config.selects ?? found.selects).slice(0, MOST_SELECTS),
        consumables: config.consumables ?? found.consumables,
        problems: config.problems ?? found.problems,
    };
}

/** The entities the configuration names that Home Assistant doesn't have, each once. */
export function missingEntities(hass: HomeAssistant, config: VacuumStatusCardConfig): string[] {
    const named = [...SLOTS.map((slot) => config.entities?.[slot]), ...LISTS.flatMap((list) => config[list] ?? [])];
    return [...new Set(named)].filter((id): id is string => !!id && id !== NONE && !hass.states[id]);
}

/**
 * What the editor writes: only the slots chosen differently from what was found, an emptied one as "none". A "none"
 * written earlier for a slot where nothing is found now stays, so editing another slot doesn't drop it.
 */
export function slotChanges(
    found: Partial<Record<Slot, string>>,
    chosen: Partial<Record<Slot, string>>,
    previous: Partial<Record<Slot, string>> = {},
): Partial<Record<Slot, string>> {
    const changes: Partial<Record<Slot, string>> = {};
    for (const slot of SLOTS) {
        const value = chosen[slot] || undefined;
        if (value !== (found[slot] || undefined)) changes[slot] = value ?? NONE;
        else if (!value && previous[slot] === NONE) changes[slot] = NONE;
    }
    return changes;
}

/** A room as Home Assistant cleans it: an area, and the parts of the robot's map linked to it. */
export interface Room {
    area: string;
    name: string;
    segments: string[];
}

/** The rooms linked to areas in the vacuum's settings, without areas that have since been deleted. */
export function roomsOf(hass: HomeAssistant, registered: Registered | null | undefined): Room[] {
    return Object.entries(registered?.options?.vacuum?.area_mapping ?? {})
        .filter(([area, segments]) => segments.length > 0 && hass.areas?.[area])
        .map(([area, segments]) => ({ area, name: hass.areas![area]!.name, segments: segments.map(String) }));
}
