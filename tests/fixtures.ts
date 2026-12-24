import { readFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

import type { Registry } from "../src/companions";
import type { DeviceRegistryEntry, EntityRegistryEntry, HassEntity, HomeAssistant } from "../src/hass";

export const NOW = Date.parse("2026-07-15T12:00:00Z");
export const VACUUM = "vacuum.rosie";

/** Every feature the card reads, which are pause, stop, return home, fan speed, locate, start and clean area. */
const ALL_FEATURES = 4 | 8 | 16 | 32 | 512 | 8192 | 16384;

/** The made-up home that scripts/demo-map.mjs draws, as a camera hands it over. */
export function demoMap(): ArrayBuffer {
    // The tests run from the repository root.
    const file = readFileSync(join(process.cwd(), "docs", "map.png"));
    return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
}

/** Any map in a picture such as Valetudo's, which is only a signature and the chunk with the map in it. */
export function pictureOf(map: object): ArrayBuffer {
    const text = Buffer.concat([Buffer.from("ValetudoMap\0\0", "latin1"), deflateSync(JSON.stringify(map))]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(text.length);
    const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    // The checksum at the end isn't read.
    return new Uint8Array(Buffer.concat([signature, length, Buffer.from("zTXt"), text, Buffer.alloc(4)])).buffer;
}

/** An entity as a test describes it: its state, what the integration calls it, and its device when not the robot's own. */
export interface Made {
    state: string;
    attributes?: Record<string, unknown>;
    /** The translation key, or for Valetudo the unique ID. */
    key?: string;
    name?: string;
    device?: string;
    hidden?: boolean;
    last_changed?: string;
}

/** The robot's own entities as Valetudo names them in MQTT. The minutes a part has left are its sensor's state. */
export const VALETUDO: Record<string, Made> = {
    "camera.rosie_map_data": { state: "idle", attributes: { entity_picture: "/map.png" }, key: "rosie_camera_MapData" },
    "sensor.rosie_battery": { state: "87", attributes: { device_class: "battery" }, key: "rosie_sensor_battery_level" },
    "sensor.rosie_area": {
        state: "393500",
        attributes: { unit_of_measurement: "cm²" },
        key: "rosie_sensor_CurrentStatisticsCapability_area",
    },
    "sensor.rosie_time": { state: "3075", attributes: { unit_of_measurement: "s" }, key: "rosie_sensor_CurrentStatisticsCapability_time" },
    "sensor.rosie_count": { state: "41", key: "rosie_sensor_TotalStatisticsCapability_count" },
    "sensor.rosie_error": { state: "No error", key: "rosie_sensor_error" },
    "sensor.rosie_filter": { state: "900", key: "rosie_sensor_ConsumableMonitoringCapability_filter_main" },
    "button.rosie_filter": { state: "unknown", key: "rosie_button_ConsumableMonitoringCapability_filter_main_reset" },
};

/** The rooms linked to areas, by the numbers they have on the made-up home's map. */
const ROOMS = { kitchen: ["16"], living_room: ["17"], hallway: ["19"] };

export interface Setting {
    vacuum?: Partial<Made>;
    platform?: string;
    entities?: Record<string, Made>;
    rooms?: Record<string, string[]>;
    devices?: Record<string, DeviceRegistryEntry>;
    /** What the history and the statistics answer. */
    history?: Array<{ s: string; lu: number }>;
    statistics?: Array<{ start: number; change?: number | null }>;
    language?: string;
}

export function mockHass(setting: Setting = {}): HomeAssistant & { calls: Array<Record<string, unknown>> } {
    const { platform = "mqtt", language = "en" } = setting;
    const made: Record<string, Made> = {
        [VACUUM]: {
            state: "docked",
            key: "rosie_vacuum",
            ...setting.vacuum,
            attributes: {
                friendly_name: "Rosie",
                supported_features: ALL_FEATURES,
                fan_speed: "low",
                fan_speed_list: ["low", "medium", "high", "max"],
                ...setting.vacuum?.attributes,
            },
        },
        ...(setting.entities ?? VALETUDO),
    };
    const states: Record<string, HassEntity> = {};
    const entities: Record<string, EntityRegistryEntry> = {};
    const registry: Registry = {};
    for (const [id, entity] of Object.entries(made)) {
        states[id] = {
            entity_id: id,
            state: entity.state,
            last_changed: entity.last_changed ?? new Date(NOW - 3_600_000).toISOString(),
            attributes: { ...entity.attributes },
        };
        const mqtt = platform === "mqtt";
        entities[id] = {
            entity_id: id,
            name: entity.name,
            device_id: entity.device ?? "robot",
            platform,
            translation_key: mqtt ? undefined : entity.key,
            hidden: entity.hidden,
        };
        registry[id] = { unique_id: entity.key };
    }
    registry[VACUUM]!.options = { vacuum: { area_mapping: setting.rooms ?? ROOMS } };
    const calls: Array<Record<string, unknown>> = [];
    return {
        calls,
        states,
        entities,
        devices: setting.devices ?? { robot: { id: "robot", name: "Rosie", identifiers: [["mqtt", "rosie"]] } },
        areas: {
            kitchen: { area_id: "kitchen", name: "Kitchen" },
            living_room: { area_id: "living_room", name: "Living room" },
            hallway: { area_id: "hallway", name: "Hallway" },
        },
        language,
        locale: { language, time_zone: "server", time_format: "24" },
        config: { time_zone: "Europe/Helsinki", unit_system: { area: "m²" } },
        // Home Assistant's own formatting in short: the state as it is, with its unit.
        formatEntityState: (entity, state = entity.state) =>
            `${state}${entity.attributes.unit_of_measurement ? ` ${entity.attributes.unit_of_measurement}` : ""}`,
        localize: () => "",
        callWS: async <T>(message: Record<string, unknown>) => {
            calls.push(message);
            if (message.type === "config/entity_registry/get_entries") return registry as T;
            if (message.type === "history/history_during_period") return { [VACUUM]: setting.history ?? [] } as T;
            return { [(message.statistic_ids as string[])[0]]: setting.statistics ?? [] } as T;
        },
        callService: async () => undefined,
    };
}

/** What the registry answers for a made-up Home Assistant. */
export function registryOf(hass: HomeAssistant): Promise<Registry> {
    return hass.callWS<Registry>({ type: "config/entity_registry/get_entries" });
}
