import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { areaText, durationText, percentText, whenText } from "../src/format";
import type { HomeAssistant } from "../src/hass";
import { translate } from "../src/localize/localize";
import { NOW, mockHass } from "./fixtures";

const text =
    (language: string) =>
    (key: string, values: Record<string, string> = {}) =>
        translate(language, key).replace(/\{(\w+)\}/g, (_, name: string) => values[name]);

describe("numbers", () => {
    it("are written as the language writes them", () => {
        expect(percentText(46.4, "fi")).toBe("46\u00a0%");
        expect(percentText(46.4, "en")).toBe("46%");
        expect(durationText(51.25, text("en"))).toBe("51 min");
        expect(durationText(59.6, text("en"))).toBe("1 h 0 min");
        expect(durationText(135, text("en"))).toBe("2 h 15 min");
    });

    it("give an area in the unit system's unit", () => {
        const american = { ...mockHass(), config: { unit_system: { area: "ft²" } } } as HomeAssistant;
        expect(areaText(39.35, mockHass(), "en")).toBe("39\u00a0m²");
        expect(areaText(39.35, american, "en")).toBe("424\u00a0ft²");
    });
});

describe("whenText", () => {
    beforeEach(() => void vi.useFakeTimers({ now: NOW, toFake: ["Date"] }));
    afterEach(() => void vi.useRealTimers());
    const when = (time: string, dayOnly = false, hass: HomeAssistant = mockHass(), language = "fi") =>
        whenText(Date.parse(time), dayOnly, hass, language, text(language));

    it("tells today and yesterday by those words in the home's own time zone, and an earlier day by its date", () => {
        expect(when("2026-07-15T06:05:00Z")).toBe("tänään klo 9.05");
        // Yesterday by UTC, today in Helsinki.
        expect(when("2026-07-14T21:30:00Z")).toBe("tänään klo 0.30");
        expect(when("2026-07-14T20:30:00Z")).toBe("eilen klo 23.30");
        expect(when("2026-07-13T20:30:00Z")).toBe("13.7.");
    });

    it("leaves the time out when only the day is known", () => {
        expect(when("2026-07-14T06:00:00Z", true)).toBe("eilen");
    });

    it("knows yesterday on the night the clocks go forward", () => {
        vi.setSystemTime(Date.parse("2026-03-29T21:30:00Z"));
        expect(when("2026-03-28T22:30:00Z", true)).toBe("eilen");
    });

    it("follows the user's choice of a clock", () => {
        const hass = mockHass();
        const twelve = { ...hass, locale: { ...hass.locale, time_format: "12" } } as HomeAssistant;
        expect(when("2026-07-15T10:05:00Z", false, twelve, "en")).toMatch(/1:05.PM$/);
        expect(when("2026-07-15T10:05:00Z", false, hass, "en")).toMatch(/13:05$/);
    });
});
