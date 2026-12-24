import { describe, expect, it } from "vitest";

import { offFirst, plainWord, speedIcons, speedKey } from "../src/words";

describe("the suction's speeds", () => {
    it("start from off, wherever the integration lists it", () => {
        expect(offFirst(["low", "medium", "max", "off"])).toEqual(["off", "low", "medium", "max"]);
        expect(offFirst(["quiet", "turbo"])).toEqual(["quiet", "turbo"]);
    });

    it("have an icon each, from the lowest that spins up", () => {
        expect(speedIcons(["off", "low", "medium", "high", "max", "max_plus"])).toEqual([
            "mdi:fan-off",
            "mdi:fan-speed-1",
            "mdi:fan-speed-2",
            "mdi:fan-speed-3",
            "mdi:fan",
            "mdi:fan",
        ]);
    });

    it("are named by the card where it has the word, and otherwise as the integration names them", () => {
        expect(speedKey("Medium")).toBe("speed.medium");
        expect(speedKey("max_plus")).toBeUndefined();
        expect(plainWord("max_plus")).toBe("Max plus");
    });
});
