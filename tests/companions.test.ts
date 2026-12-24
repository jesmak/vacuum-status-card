import { describe, expect, it } from "vitest";

import { askRegistry, deviceEntities, findCompanions, missingEntities, roomsOf, slotChanges, withChanges } from "../src/companions";
import type { VacuumStatusCardConfig } from "../src/types";
import { VACUUM, VALETUDO, mockHass, registryOf } from "./fixtures";
import type { Setting } from "./fixtures";

const CONFIG = { type: "custom:vacuum-status-card", entity: VACUUM } as VacuumStatusCardConfig;

async function found(setting: Setting = {}) {
    const hass = mockHass(setting);
    return findCompanions(hass, VACUUM, await registryOf(hass));
}

describe("findCompanions", () => {
    it("knows Valetudo's entities by their unique IDs, whatever they are called in Home Assistant", async () => {
        const companions = await found({
            entities: {
                ...VALETUDO,
                "sensor.my_own_name": { state: "3", key: "rosie_sensor_ConsumableMonitoringCapability_brush_side_right" },
            },
        });
        expect(companions.slots).toEqual({
            map: "camera.rosie_map_data",
            battery: "sensor.rosie_battery",
            area: "sensor.rosie_area",
            time: "sensor.rosie_time",
            count: "sensor.rosie_count",
            error: "sensor.rosie_error",
        });
        expect(companions.parts).toEqual({ "sensor.rosie_filter": "filter", "sensor.my_own_name": "side_brush" });
        expect(companions.resets).toEqual({ "sensor.rosie_filter": "button.rosie_filter" });
    });

    it("finds the map and the battery by themselves before the registry has answered", () => {
        expect(findCompanions(mockHass(), VACUUM, {}).slots).toEqual({
            map: "camera.rosie_map_data",
            battery: "sensor.rosie_battery",
        });
    });

    it("knows Roborock's entities by their translation keys, those on the dock's own device too", async () => {
        const companions = await found({
            platform: "roborock",
            devices: {
                robot: { id: "robot", identifiers: [["roborock", "abc"]] },
                dock: { id: "dock", identifiers: [["roborock", "abc_dock"]] },
                other: { id: "other", identifiers: [["roborock", "xyz"]] },
            },
            entities: {
                "select.mode": { state: "smart", key: "cleaning_mode" },
                "select.water": { state: "low", key: "mop_intensity" },
                "sensor.dock_error": { state: "ok", key: "dock_error", device: "dock" },
                "binary_sensor.box": { state: "off", key: "dirty_box_full", device: "dock" },
                "sensor.another_robots_error": { state: "ok", key: "vacuum_error", device: "other" },
            },
        });
        expect(companions.slots).toEqual({ dock_error: "sensor.dock_error" });
        // The water before the mode, as the card draws them.
        expect(companions.selects).toEqual(["select.water", "select.mode"]);
        expect(companions.kinds).toEqual({ "binary_sensor.box": "dirty_water" });
    });

    it("takes of several map images the one updated last", async () => {
        const image = (state: string) => ({ state, attributes: { entity_picture: "/x" } });
        const companions = await found({
            platform: "roborock",
            entities: {
                "image.attic": image("unavailable"),
                "image.downstairs": image("2026-07-10T10:00:00+00:00"),
                "image.upstairs": image("2026-07-14T10:00:00+00:00"),
                "image.yard": image("unavailable"),
            },
        });
        expect(companions.slots.map).toBe("image.upstairs");
    });

    it("takes of Roborock's maps the one of the floor the robot tells, whichever was updated last", async () => {
        const image = (name: string, state: string) => ({ name, state, attributes: { entity_picture: "/x" } });
        const companions = await found({
            platform: "roborock",
            entities: {
                "image.a": image("Downstairs", "2026-07-14T10:00:00+00:00"),
                "image.b": image("Upstairs", "2026-07-10T10:00:00+00:00"),
                "select.map": { state: "Upstairs", key: "selected_map" },
            },
        });
        expect(companions.slots.map).toBe("image.b");
        expect(companions.selects).toEqual([]);
    });

    it("finds a battery, a map and problem sensors of an integration it doesn't know", async () => {
        const companions = await found({
            platform: "something_new",
            entities: {
                "sensor.charge": { state: "50", attributes: { device_class: "battery" } },
                "image.rosie_map": { state: "2026-07-14T10:00:00+00:00" },
                "image.rosie_photo": { state: "2026-07-15T10:00:00+00:00" },
                "binary_sensor.stuck": { state: "off", attributes: { device_class: "problem" } },
                "binary_sensor.charging": { state: "on", attributes: { device_class: "battery_charging" } },
            },
        });
        expect(companions.slots).toEqual({ battery: "sensor.charge", map: "image.rosie_map" });
        expect(companions.problems).toEqual(["binary_sensor.stuck"]);
    });

    it("prefers an entity the user sees to a hidden one", async () => {
        const battery = { state: "50", attributes: { device_class: "battery" } };
        const companions = await found({
            platform: "roomba",
            entities: { "sensor.a_battery": { ...battery, hidden: true }, "sensor.b_battery": battery },
        });
        expect(companions.slots.battery).toBe("sensor.b_battery");
    });
});

describe("askRegistry", () => {
    it("asks for Valetudo's other entities too, whose keys only the registry has, and otherwise for the vacuum alone", async () => {
        const valetudo = mockHass();
        await askRegistry(valetudo, VACUUM);
        expect(valetudo.calls[0].entity_ids).toEqual([VACUUM, ...deviceEntities(valetudo, VACUUM)]);
        const roborock = mockHass({ platform: "roborock" });
        await askRegistry(roborock, VACUUM);
        expect(roborock.calls[0].entity_ids).toEqual([VACUUM]);
    });
});

describe("the configuration's changes", () => {
    it("swap a found entity, turn one off, and replace a whole list", async () => {
        const companions = withChanges(await found(), {
            ...CONFIG,
            entities: { battery: "sensor.other", map: "none" },
            consumables: [],
        });
        expect(companions.slots.battery).toBe("sensor.other");
        expect(companions.slots).not.toHaveProperty("map");
        expect(companions.consumables).toEqual([]);
    });

    it("are written only where they differ from what was found", () => {
        const slots = { map: "camera.a", battery: "sensor.b" };
        expect(slotChanges(slots, slots)).toEqual({});
        expect(slotChanges(slots, { map: "camera.c", battery: "" })).toEqual({ map: "camera.c", battery: "none" });
        // Nothing is found for the error now, and it was turned off earlier.
        expect(slotChanges(slots, slots, { error: "none" })).toEqual({ error: "none" });
    });

    it("name each entity that isn't there once, and none that is turned off", () => {
        const config = { ...CONFIG, entities: { map: "none", error: "sensor.gone" }, problems: ["sensor.gone", "sensor.rosie_error"] };
        expect(missingEntities(mockHass(), config as VacuumStatusCardConfig)).toEqual(["sensor.gone"]);
    });
});

describe("roomsOf", () => {
    it("lists the areas linked to rooms, without deleted areas and ones with no room", () => {
        const mapping = { kitchen: ["16", "25"], cellar: ["30"], hallway: [] };
        expect(roomsOf(mockHass(), { options: { vacuum: { area_mapping: mapping } } })).toEqual([
            { area: "kitchen", name: "Kitchen", segments: ["16", "25"] },
        ]);
        expect(roomsOf(mockHass(), undefined)).toEqual([]);
    });
});
