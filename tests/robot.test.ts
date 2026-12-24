import { describe, expect, it } from "vitest";

import { findCompanions } from "../src/companions";
import { lastCleanInHistory, lastCleanInStatistics, mainAction, minutesOf, noticesOf, squareMetresOf } from "../src/robot";
import { VACUUM, VALETUDO, mockHass, registryOf } from "./fixtures";
import type { Made, Setting } from "./fixtures";

const [PAUSE, STOP, HOME, START] = [4, 8, 16, 8192];

describe("mainAction", () => {
    it.each([
        ["docked", START, "start"],
        ["idle", START, "start"],
        ["paused", START, "continue"],
        ["error", START, "continue"],
        ["cleaning", START | PAUSE | STOP, "pause"],
        ["cleaning", START | STOP, "stop"],
        ["cleaning", START | HOME, "dock"],
        ["returning", PAUSE, "pause"],
        ["returning", HOME, undefined],
        ["docked", PAUSE, undefined],
    ])("leads, when %s with the features %i, with %s", (state, features, action) => {
        expect(mainAction(state, features)).toBe(action);
    });
});

describe("a sensor's value", () => {
    const entity = (state: string, unit?: string) => ({
        entity_id: "sensor.x",
        state,
        last_changed: "",
        attributes: { unit_of_measurement: unit },
    });

    it("is read in its own unit", () => {
        expect(minutesOf(entity("3075", "s"))).toBeCloseTo(51.25);
        expect(minutesOf(entity("1.5", "h"))).toBe(90);
        expect(squareMetresOf(entity("393500", "cm²"))).toBeCloseTo(39.35);
        expect(squareMetresOf(entity("100", "ft²"))).toBeCloseTo(9.29, 2);
    });

    it("is none without a number, or in a unit the card doesn't know", () => {
        expect(minutesOf(entity("unknown", "s"))).toBeNull();
        expect(minutesOf(entity("12", "%"))).toBeNull();
        expect(squareMetresOf(undefined)).toBeNull();
    });
});

describe("the last cleaning", () => {
    it("ended when the state left cleaning for the last time", () => {
        const rows = [
            { s: "docked", lu: 100 },
            { s: "cleaning", lu: 200 },
            { s: "returning", lu: 300 },
            { s: "docked", lu: 400 },
        ];
        expect(lastCleanInHistory(rows)).toEqual({ end: 300_000, dayOnly: false });
    });

    it("is only known to be older than a history without one, and unknown without a history", () => {
        expect(lastCleanInHistory([{ s: "docked", lu: 100 }])).toEqual({ since: 100_000 });
        expect(lastCleanInHistory([])).toBeUndefined();
    });

    it("was on the last day the count of cleanings grew", () => {
        const days = [
            { start: 1, change: 1 },
            { start: 2, change: 2 },
            { start: 3, change: 0 },
            { start: 4, change: null },
        ];
        expect(lastCleanInStatistics(days)).toEqual({ end: 2, dayOnly: true });
        expect(lastCleanInStatistics(days.slice(2))).toBeUndefined();
    });
});

describe("noticesOf", () => {
    async function notices(entities: Record<string, Made>, setting: Setting = {}) {
        const hass = mockHass({ ...setting, entities });
        const companions = findCompanions(hass, VACUUM, await registryOf(hass));
        const name = (entity: { entity_id: string }) => `name of ${entity.entity_id}`;
        return noticesOf(hass, hass.states[VACUUM]!, companions, name, (key) => key);
    }

    it("are none while all is well, in each integration's way of saying so", async () => {
        expect(await notices(VALETUDO)).toEqual([]);
        expect(await notices({ "sensor.e": { state: "none", key: "vacuum_error" } }, { platform: "roborock" })).toEqual([]);
        expect(await notices({ "sensor.e": { state: "0", key: "error" } }, { platform: "ecovacs" })).toEqual([]);
        expect(await notices({ "sensor.e": { state: "ok", key: "dock_error" } }, { platform: "roborock" })).toEqual([]);
        expect(await notices({ "sensor.d": { state: "drying", key: "rosie_sensor_dock_status" } })).toEqual([]);
    });

    it("tell an error's text, or its description where the state is only a code, or that there is one", async () => {
        const error = { ...VALETUDO, "sensor.rosie_error": { ...VALETUDO["sensor.rosie_error"], state: "main brush jammed" } };
        expect((await notices(error))[0]).toMatchObject({ level: "error", text: "Main brush jammed" });
        const coded = { "sensor.e": { state: "104", key: "error", attributes: { description: "Wheels off the ground" } } };
        expect((await notices(coded, { platform: "ecovacs" }))[0].text).toBe("Wheels off the ground");
        expect((await notices({}, { vacuum: { state: "error" } }))[0].text).toBe("notice.error_text");
    });

    it("tell of a part with nothing left, with its button, and not of one that tells nothing", async () => {
        const spent = { ...VALETUDO, "sensor.rosie_filter": { ...VALETUDO["sensor.rosie_filter"], state: "-20" } };
        expect(await notices(spent)).toMatchObject([
            { id: "sensor.rosie_filter", label: "part.filter", reset: { entity: "button.rosie_filter", label: "part.changed" } },
        ]);
        const unknown = { ...VALETUDO, "sensor.rosie_filter": { ...VALETUDO["sensor.rosie_filter"], state: "unavailable" } };
        expect(await notices(unknown)).toEqual([]);
    });

    it("tell of the dock's empty water once, though its error and its sensor both do", async () => {
        const dock = {
            "sensor.d": { state: "water_empty", key: "dock_error" },
            "binary_sensor.b": { state: "on", key: "clean_box_empty" },
        };
        expect((await notices(dock, { platform: "roborock" })).map(({ id }) => id)).toEqual(["binary_sensor.b"]);
        const alone = { ...dock, "binary_sensor.b": { ...dock["binary_sensor.b"], state: "off" } };
        expect((await notices(alone, { platform: "roborock" })).map(({ id }) => id)).toEqual(["dock_error"]);
    });

    it("tell of Valetudo's tanks by their words, and call an unknown problem by its entity's name", async () => {
        const tank = (state: string) => ({ "sensor.tank": { state, key: "rosie_sensor_water_tank_dirty_dock_component" } });
        expect((await notices(tank("full")))[0].label).toBe("problem.dirty_water");
        expect((await notices(tank("missing")))[0].label).toBe("problem.dirty_water_missing");
        expect(await notices(tank("ok"))).toEqual([]);
        const other = { "binary_sensor.p": { state: "on", attributes: { device_class: "problem" } } };
        expect((await notices(other))[0].label).toBe("name of binary_sensor.p");
    });
});
