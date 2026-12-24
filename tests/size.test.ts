import { describe, expect, it } from "vitest";

import { filledMap, leastRows, mapHeight } from "../src/size";
import type { VacuumStatusCardConfig } from "../src/types";

const CONFIG = { type: "custom:vacuum-status-card", entity: "vacuum.rosie" } as VacuumStatusCardConfig;

describe("the map's height", () => {
    it("follows the map's shape, but not to a strip or a tower", () => {
        expect(mapHeight(CONFIG, 400, 0.6)).toBe(240);
        expect(mapHeight(CONFIG, 400, 0.1)).toBe(160);
        expect(mapHeight(CONFIG, 400, 3)).toBe(360);
    });

    it("is the one set in rows", () => {
        expect(mapHeight({ ...CONFIG, map_rows: 3 }, 400, 0.6)).toBe(184);
    });

    it("takes what the card's last row leaves over, or gives up a little to save a row", () => {
        // 200 and 230 are 430, and seven rows are 440.
        expect(filledMap(CONFIG, 200, 230)).toEqual({ card: 440, map: 240 });
        // 200 and 250 are 450, ten over seven rows.
        expect(filledMap(CONFIG, 200, 250)).toEqual({ card: 440, map: 240 });
        expect(filledMap({ ...CONFIG, map_rows: 4 }, 200, 248)).toEqual({ card: 504, map: 304 });
    });
});

describe("leastRows", () => {
    it("grows with what the card shows", () => {
        expect(leastRows({ map: false, rooms: false, details: false, settings: 0 })).toBe(2);
        expect(leastRows({ map: true, rooms: false, details: true, settings: 1 })).toBe(5);
        expect(leastRows({ map: true, rooms: true, details: true, settings: 4 })).toBe(7);
    });
});
