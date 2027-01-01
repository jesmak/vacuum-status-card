import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../src/hass";
import { MapSource } from "../src/map-source";
import type { VacuumStatusCardConfig } from "../src/types";
import "../src/vacuum-status-card";
import type { VacuumStatusCard } from "../src/vacuum-status-card";
import { NOW, VACUUM, VALETUDO, demoMap, mockHass } from "./fixtures";
import type { Setting } from "./fixtures";

/** The width the card is given, as happy-dom lays nothing out. */
let width = 431;

/** Waits until the card is drawn with its map, whose picture is unpacked outside the event loop and can take any time. */
async function settled(element: VacuumStatusCard): Promise<void> {
    const { map } = element as unknown as { map: { reading: boolean } };
    for (let round = 0; round < 6 || map.reading; round++) {
        await new Promise((resolve) => setTimeout(resolve));
        await element.updateComplete;
    }
    await element.updateComplete;
}

async function card(setting: Setting = {}, config: Partial<VacuumStatusCardConfig> = {}): Promise<VacuumStatusCard> {
    return drawn(mockHass(setting), config);
}

async function drawn(hass: HomeAssistant, config: Partial<VacuumStatusCardConfig> = {}): Promise<VacuumStatusCard> {
    const element = document.createElement("vacuum-status-card");
    element.setConfig({ type: "custom:vacuum-status-card", entity: VACUUM, ...config });
    element.hass = hass;
    document.body.append(element);
    await settled(element);
    return element;
}

const all = (element: VacuumStatusCard, selector: string) => [...element.shadowRoot!.querySelectorAll<HTMLElement>(selector)];
const one = (element: VacuumStatusCard, selector: string) => element.shadowRoot!.querySelector<HTMLElement>(selector)!;
const text = (element: Element | null | undefined) => (element?.textContent ?? "").replace(/\s+/g, " ").trim();
const texts = (element: VacuumStatusCard, selector: string) => all(element, selector).map(text);

/** What the card asked Home Assistant to do, as `[action, target, data]`, or `[gesture]` for the user's own actions. */
function acted(element: VacuumStatusCard): unknown[][] {
    const actions: unknown[][] = [];
    element.addEventListener("hass-action", (event) => {
        const { action, config } = (event as CustomEvent).detail;
        const tap = config.tap_action;
        actions.push(tap?.perform_action ? [tap.perform_action, tap.target.entity_id, tap.data] : [action]);
    });
    return actions;
}

const ROBOROCK: Setting = {
    platform: "roborock",
    entities: {
        "image.downstairs": { state: "2026-07-14T10:00:00+00:00", attributes: { entity_picture: "/picture.png" } },
        "select.water": { state: "low", key: "mop_intensity", attributes: { options: ["low", "very_high"] } },
        "sensor.room": { state: "Living room", key: "current_room" },
    },
    rooms: { kitchen: ["0_16"], living_room: ["0_17"] },
};

beforeEach(() => {
    width = 431;
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubGlobal("fetch", async (address: string) => {
        const bytes = address === "/map.png" ? demoMap() : new ArrayBuffer(4);
        return address === "/gone.png" ? { ok: false } : { ok: true, blob: async () => ({ arrayBuffer: async () => bytes }) };
    });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:map");
    for (const side of ["offsetWidth", "clientWidth"] as const)
        vi.spyOn(HTMLElement.prototype, side, "get").mockImplementation(() => width);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(260);
});

afterEach(() => {
    document.body.replaceChildren();
    localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

describe("the configuration", () => {
    it.each<[string, Record<string, unknown>]>([
        ["another domain", { entity: "light.kitchen" }],
        ["an unknown layout", { layout: "huge" }],
        ["an unknown icon mode", { icon_mode: "robot" }],
        ["an icon colour that is no yes or no", { icon_color: "red" }],
        ["an unknown part to hide", { hide: ["header"] }],
        ["a list that is none", { selects: "select.water" }],
        ["a map out of its rows", { map_rows: 1 }],
        ["fewer rows than the card needs", { rows: 1 }],
    ])("is refused with %s", (_, config) => {
        const element = document.createElement("vacuum-status-card");
        expect(() => element.setConfig({ type: "custom:vacuum-status-card", entity: VACUUM, ...config })).toThrow(/^Invalid/);
    });

    it("takes a name of digits, which YAML hands over as a number", async () => {
        expect(text(one(await card({}, { name: 5 as unknown as string }), ".look-title"))).toBe("5");
    });

    it("starts from the first vacuum in the card picker, and says so when there is none or it is gone", async () => {
        const stub = (document.createElement("vacuum-status-card").constructor as typeof VacuumStatusCard).getStubConfig;
        expect(stub(mockHass())).toEqual({ entity: VACUUM });
        expect(stub()).toEqual({ entity: "" });
        expect(text(one(await card({}, { entity: "" }), "ha-card"))).toContain("Select a robot vacuum");
        expect(text(one(await card({}, { entity: "vacuum.gone" }), "ha-card"))).toContain("Robot vacuum not found");
    });
});

describe("the header", () => {
    it("tells the state, the battery and the room the robot is in, from its sensor or from its map", async () => {
        expect(text(one(await card(), ".texts"))).toBe("Rosie Docked · 87%");
        expect(text(one(await card({ vacuum: { state: "cleaning" } }), ".state"))).toBe("Cleaning, Kitchen · 87%");
        expect(text(one(await card({ ...ROBOROCK, vacuum: { state: "cleaning" } }), ".state"))).toBe("Cleaning, Living room");
    });

    it("puts the state in a hidden name's place", async () => {
        const element = await card({}, { name: " " });
        expect(texts(element, ".look-title, .state")).toEqual(["Docked", "87%"]);
        const actions = acted(element);
        one(element, ".look-title").click();
        expect(actions).toEqual([["tap"]]);
    });

    it("opens the robot, or what the user chose, and is no button when there is nothing to do", async () => {
        const element = await card();
        const actions = acted(element);
        one(element, ".state").click();
        expect(actions).toEqual([["tap"]]);
        const chosen = await card({}, { tap_action: { action: "navigate", navigation_path: "/robots" } });
        const heard = vi.fn();
        chosen.addEventListener("hass-action", (event) => heard((event as CustomEvent).detail.config.tap_action));
        one(chosen, ".state").click();
        expect(heard).toHaveBeenCalledWith({ action: "navigate", navigation_path: "/robots" });
        expect(all(await card({}, { tap_action: { action: "none" } }), ".head button")).toEqual([]);
    });

    it("draws the user's own icon, or none", async () => {
        const icon = async (config: Partial<VacuumStatusCardConfig>) =>
            one(await card({}, config), ".look-disc ha-icon")?.getAttribute("icon");
        expect(await icon({ icon: "mdi:broom" })).toBe("mdi:broom");
        expect(all(await card({}, { icon_mode: "custom" }), ".look-disc")).toEqual([]);
        expect(all(await card(), ".look-disc ha-state-icon")).toHaveLength(1);
    });
});

describe("the notices", () => {
    const spent = { entities: { ...VALETUDO, "sensor.rosie_filter": { ...VALETUDO["sensor.rosie_filter"], state: "0" } } };

    it("are pills where they fit and marks where they don't", async () => {
        expect(texts(await card(spent), ".pill")).toEqual(["Change the filter"]);
        width = 260;
        const narrow = await card(spent);
        expect(texts(narrow, ".pill")).toEqual([""]);
        expect(one(narrow, ".pill").getAttribute("aria-label")).toBe("Change the filter");
    });

    it("tell the robot that a part was changed, by the integration's own button", async () => {
        HTMLElement.prototype.hidePopover = () => undefined;
        const element = await card(spent);
        const actions = acted(element);
        one(element, ".reset").click();
        expect(actions).toEqual([["button.press", "button.rosie_filter", undefined]]);
    });

    it("keep their own popup when another comes before them, so its button stays the same part's", async () => {
        const element = await card(spent);
        const popup = one(element, ".popup");
        const { hass } = element;
        const error = { ...hass!.states["sensor.rosie_error"]!, state: "Wheel stuck" };
        element.hass = { ...hass!, states: { ...hass!.states, "sensor.rosie_error": error } };
        await settled(element);
        expect(texts(element, ".popup .block-title")).toEqual(["Error", "Change the filter"]);
        expect(all(element, ".popup")[1]).toBe(popup);
    });

    it("stay pinned when another turns their pill into a mark, as the popup's button works only then", async () => {
        HTMLElement.prototype.togglePopover = () => true;
        width = 330;
        const element = await card(spent);
        const pill = one(element, ".pill");
        pill.click();
        const { hass } = element;
        const error = { ...hass!.states["sensor.rosie_error"]!, state: "Wheel stuck" };
        element.hass = { ...hass!, states: { ...hass!.states, "sensor.rosie_error": error } };
        await settled(element);
        expect([...pill.classList]).toEqual(expect.arrayContaining(["mark", "open"]));
    });

    it("name the configuration's entities that aren't there, and tell nothing else of a robot that doesn't answer", async () => {
        const element = await card({ ...spent, vacuum: { state: "unavailable" } }, { entities: { error: "sensor.gone" } });
        expect(texts(element, ".pill")).toEqual(["Entity not found"]);
        expect(text(one(element, ".block-text"))).toBe("sensor.gone");
    });
});

describe("the map and the rooms", () => {
    const press = (element: VacuumStatusCard, name: string) =>
        all(element, ".room")
            .find((room) => room.getAttribute("aria-label")?.startsWith(name))!
            .dispatchEvent(new MouseEvent("click", { bubbles: true }));

    it("are drawn from Valetudo's picture, the rooms named by their areas and the others by the robot", async () => {
        const element = await card();
        expect(all(element, ".room")).toHaveLength(9);
        expect(texts(element, ".label")).toEqual(expect.arrayContaining(["Kitchen", "Bedroom"]));
        // Only the three linked to an area can be picked.
        expect(all(element, ".room[role=button]")).toHaveLength(3);
        expect(all(element, ".rooms")).toEqual([]);
    });

    it("cleans the rooms picked on the map, and the same ones for a second press before the robot has started", async () => {
        const element = await card();
        const actions = acted(element);
        press(element, "Kitchen");
        await element.updateComplete;
        expect(text(one(element, ".main"))).toBe("Clean the room");
        press(element, "Hallway");
        await element.updateComplete;
        expect(text(one(element, ".main"))).toBe("Clean 2 rooms");
        expect(text(one(element, ".details"))).toMatch(/^Kitchen, Hallway · \d+ m²$/);
        one(element, ".main").click();
        await element.updateComplete;
        one(element, ".main").click();
        const clean = ["vacuum.clean_area", VACUUM, { cleaning_area_id: ["kitchen", "hallway"] }];
        expect(actions).toEqual([clean, clean]);
    });

    it("can be picked with the keyboard", async () => {
        const element = await card();
        const room = all(element, ".room[role=button]")[0];
        room.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        await element.updateComplete;
        expect(all(element, ".room.on")).toHaveLength(1);
    });

    it("forgets the picked rooms once the robot starts by other means", async () => {
        const element = await card();
        press(element, "Kitchen");
        await element.updateComplete;
        const { hass } = element;
        element.hass = { ...hass!, states: { ...hass!.states, [VACUUM]: { ...hass!.states[VACUUM]!, state: "cleaning" } } };
        await settled(element);
        expect(all(element, ".room.on, .room[role=button]")).toEqual([]);
        expect(text(one(element, ".main"))).toBe("Pause");
    });

    it("are a picture and pills for another integration, whose map the card can't draw on", async () => {
        const element = await card(ROBOROCK);
        expect(one(element, ".map img").getAttribute("src")).toBe("blob:map");
        expect(texts(element, ".rooms button")).toEqual(["Kitchen", "Living room"]);
    });

    it("names an area of several rooms once, on the largest of them", async () => {
        // The kitchen is 16, the bedroom 18 and the closet 23.
        const place = (element: VacuumStatusCard) =>
            all(element, ".label:not(.unlinked)")
                .filter((label) => text(label) === "Kitchen")
                .map((label) => label.getAttribute("style"));
        const element = await card({ rooms: { kitchen: ["23", "18", "16"] } });
        expect(place(element)).toEqual(place(await card({ rooms: { kitchen: ["18"] } })));
        expect(place(element)).toHaveLength(1);
        expect(texts(element, ".label").filter((label) => ["Bedroom", "Closet"].includes(label))).toEqual([]);
    });

    it("are read again and again only while the robot moves", async () => {
        const follow = vi.spyOn(MapSource.prototype, "follow");
        for (const [state, moving] of Object.entries({ cleaning: true, returning: true, paused: false, error: false, docked: false })) {
            await card({ vacuum: { state } });
            expect(follow).toHaveBeenLastCalledWith(expect.objectContaining({ entity_id: "camera.rosie_map_data" }), state, moving);
        }
    });

    it("are read no more once the card has left the page", async () => {
        const element = await card({ vacuum: { state: "cleaning" } });
        const read = vi.fn(async () => ({ ok: false }));
        vi.stubGlobal("fetch", read);
        element.remove();
        element.requestUpdate();
        await settled(element);
        expect(read).not.toHaveBeenCalled();
    });

    it("say when there is no map to show, and leave the rooms as pills", async () => {
        const camera = { ...VALETUDO["camera.rosie_map_data"], attributes: { entity_picture: "/gone.png" } };
        const element = await card({ entities: { ...VALETUDO, "camera.rosie_map_data": camera } });
        expect(text(one(element, ".map"))).toBe("The map is not available right now");
        expect(texts(element, ".rooms button")).toHaveLength(3);
    });

    it("say how to pick rooms while none is linked, and offer the whole home", async () => {
        const element = await card({ rooms: {} });
        expect(text(one(element, ".details"))).toBe("Link the rooms to areas to pick them here");
        expect(text(one(element, ".main"))).toBe("Clean");
        // Whether they are linked isn't known when the registry doesn't answer.
        const hass = mockHass({ rooms: {} });
        const states = { ...hass.states, "vacuum.robbie": { ...hass.states[VACUUM]!, entity_id: "vacuum.robbie" } };
        const silent = await drawn({ ...hass, states, callWS: () => Promise.reject(new Error("offline")) }, { entity: "vacuum.robbie" });
        expect(text(one(silent, ".details"))).toBe("");
    });

    it("leave out the parts hidden in the configuration", async () => {
        expect(all(await card({}, { hide: ["map", "rooms", "details", "settings"] }), ".map, .rooms, .details, .tray")).toEqual([]);
    });
});

describe("the last cleaning", () => {
    const seconds = (time: string) => Date.parse(time) / 1000;

    it("is told by a sensor, or found in the history", async () => {
        const told = { "sensor.end": { state: "2026-07-14T09:00:00Z", key: "last_clean_end" } };
        expect(text(one(await card({ ...ROBOROCK, entities: told }), ".details"))).toBe("Last cleaned yesterday at 12:00");
        const history = [
            { s: "cleaning", lu: seconds("2026-07-15T06:00:00Z") },
            { s: "docked", lu: seconds("2026-07-15T07:00:00Z") },
        ];
        expect(text(one(await card({ history }), ".details"))).toBe("Last cleaned today at 10:00 · 39 m² · 51 min");
    });

    it("is found in the statistics when the history has none, or is only said to be longer ago", async () => {
        const history = [{ s: "docked", lu: seconds("2026-07-05T12:00:00Z") }];
        const statistics = [{ start: Date.parse("2026-06-20T21:00:00Z"), change: 1 }];
        expect(text(one(await card({ history, statistics }), ".details"))).toContain("Last cleaned 6/21");
        expect(text(one(await card({ history }), ".details"))).toContain("Last cleaned over 10 days ago");
    });

    it("counts one that ended a moment ago, which the history lacks", async () => {
        const history = [{ s: "cleaning", lu: seconds("2026-07-15T11:00:00Z") }];
        const element = await card({ history, vacuum: { last_changed: "2026-07-15T11:59:58Z" } });
        expect(text(one(element, ".details"))).toContain("Last cleaned today at 14:59");
    });
});

describe("the cleaning under way", () => {
    it("has its own area and time only once they have come, and until then when it started", async () => {
        const element = await card();
        const start = "2026-07-15T11:58:00Z";
        const change = async (id: string, changes: object) => {
            const { hass } = element;
            element.hass = { ...hass!, states: { ...hass!.states, [id]: { ...hass!.states[id]!, ...changes } } };
            await settled(element);
            return text(one(element, ".details"));
        };
        expect(await change(VACUUM, { state: "cleaning", last_changed: start })).toBe("Started today at 14:58");
        expect(await change("sensor.rosie_time", { state: "120", last_changed: "2026-07-15T12:00:00Z" })).toBe("2 min");
        // A pause is the same cleaning.
        await change(VACUUM, { state: "paused", last_changed: "2026-07-15T12:01:00Z" });
        expect(await change(VACUUM, { state: "cleaning", last_changed: "2026-07-15T12:02:00Z" })).toBe("2 min");
    });

    it("has what the sensors tell when the card missed its start and sees the robot paused", async () => {
        const element = await card();
        const { hass } = element;
        const states = {
            ...hass!.states,
            [VACUUM]: { ...hass!.states[VACUUM]!, last_changed: "2026-07-15T11:59:00Z", state: "paused" },
            "sensor.rosie_time": { ...hass!.states["sensor.rosie_time"]!, last_changed: "2026-07-15T11:58:00Z", state: "120" },
        };
        element.hass = { ...hass!, states };
        await settled(element);
        expect(text(one(element, ".details"))).toBe("2 min");
    });

    it("has what the sensors tell when the card is opened in the middle of it", async () => {
        const element = await card({ vacuum: { state: "cleaning", last_changed: "2026-07-15T11:58:00Z" } });
        expect(text(one(element, ".details"))).toBe("39 m² · 51 min");
    });
});

describe("the settings", () => {
    it("are buttons for the suction alone, and show a chosen one before the robot has confirmed it", async () => {
        const element = await card();
        const actions = acted(element);
        expect(texts(element, ".speed")).toEqual(["Low", "Medium", "High", "Max"]);
        all(element, ".speed")[3].click();
        await element.updateComplete;
        expect(actions).toEqual([["vacuum.set_fan_speed", VACUUM, { fan_speed: "max" }]]);
        expect(texts(element, ".speed.on")).toEqual(["Max"]);
    });

    it("go back to what the robot tells when it doesn't take the chosen one, and follow it when it does", async () => {
        const element = await card();
        const choose = async (index: number) => {
            all(element, ".speed")[index].click();
            await element.updateComplete;
        };
        await choose(3);
        vi.setSystemTime(NOW + 5_100);
        element.requestUpdate();
        await element.updateComplete;
        expect(texts(element, ".speed.on")).toEqual(["Low"]);
        await choose(3);
        const { hass } = element;
        const vacuum = hass!.states[VACUUM]!;
        const told = { ...vacuum, attributes: { ...vacuum.attributes, fan_speed: "high" } };
        element.hass = { ...hass!, states: { ...hass!.states, [VACUUM]: told } };
        await element.updateComplete;
        expect(texts(element, ".speed.on")).toEqual(["High"]);
    });

    it("are menus when there are others, or when the suction's words don't fit", async () => {
        const element = await card(ROBOROCK);
        const actions = acted(element);
        expect(texts(element, ".menu small")).toEqual(["Suction", "Water"]);
        const water = all(element, ".menu select")[1] as HTMLSelectElement;
        expect([...water.options].map(text)).toEqual(["Low", "Very high"]);
        water.value = "very_high";
        water.dispatchEvent(new Event("change"));
        await element.updateComplete;
        expect(actions).toEqual([["select.select_option", "select.water", { option: "very_high" }]]);
        expect(texts(element, ".menu b")[1]).toBe("Very high");
        width = 230;
        expect(texts(await card(), ".menu small")).toEqual(["Suction"]);
    });
});

describe("the buttons", () => {
    it("pause a cleaning, send the robot home and find it", async () => {
        const element = await card({ vacuum: { state: "cleaning" } });
        const actions = acted(element);
        all(element, ".buttons button").forEach((button) => button.click());
        expect(actions.map(([action]) => action)).toEqual(["vacuum.pause", "vacuum.return_to_base", "vacuum.locate"]);
    });

    it("are off while the robot doesn't answer", async () => {
        const element = await card({ vacuum: { state: "unavailable" } });
        expect(all(element, ".buttons button").map((button) => (button as HTMLButtonElement).disabled)).toEqual([true, true]);
        expect(text(one(element, ".state"))).toBe("Not responding");
    });

    it("leave out what the robot can't do", async () => {
        const element = await card({ vacuum: { state: "cleaning", attributes: { supported_features: 8192 | 8 } } });
        expect(texts(element, ".buttons button")).toEqual(["Stop"]);
        expect(all(element, ".tray")).toEqual([]);
    });
});

describe("the layout tab", () => {
    it("is told the same least rows by a card that isn't on the page as by one that is", async () => {
        const hass = mockHass();
        const shown = await drawn(hass);
        const asked = document.createElement("vacuum-status-card");
        asked.setConfig({ type: "custom:vacuum-status-card", entity: VACUUM });
        asked.hass = hass;
        expect(asked.getGridOptions()).toEqual(shown.getGridOptions());
        expect(asked.getGridOptions()).toMatchObject({ min_rows: 5 });
    });

    it("counts the rooms' row for a map that is a picture, also from a card that isn't on the page", async () => {
        const hass = mockHass(ROBOROCK);
        const shown = await drawn(hass);
        const asked = document.createElement("vacuum-status-card");
        asked.setConfig({ type: "custom:vacuum-status-card", entity: VACUUM });
        asked.hass = hass;
        expect(shown.getGridOptions()).toMatchObject({ min_rows: 6 });
        expect(asked.getGridOptions()).toEqual(shown.getGridOptions());
    });
});

describe("the small layouts", () => {
    it("have only the header and the buttons, and no map to read", async () => {
        const read = vi.fn();
        vi.stubGlobal("fetch", read);
        const element = await card({}, { layout: "compact" });
        expect(all(element, ".part")).toHaveLength(2);
        expect(read).not.toHaveBeenCalled();
        expect(element.getGridOptions()).toMatchObject({ rows: 2, min_rows: 2, max_rows: 2 });
    });

    it("open the whole card from a line, which stays open for the robot's buttons and closes for its dialog", async () => {
        const element = await card({}, { layout: "line", hide: ["details"] });
        const dialog = one(element, "dialog") as HTMLDialogElement;
        expect(one(element, ".cover").title).toBe("Rosie, Docked · 87%");
        one(element, ".cover").click();
        await settled(element);
        expect(dialog.open).toBe(true);
        const inner = dialog.querySelector("vacuum-status-card")!;
        await settled(inner);
        expect(all(inner, ".map, .details, .tray").map(({ className }) => className.split(" ")[1])).toEqual(["map", "tray"]);
        one(inner, ".main").click();
        expect(dialog.open).toBe(true);
        one(inner, ".state").click();
        expect(dialog.open).toBe(false);
        expect(dialog.children).toHaveLength(0);
    });

    it("keep the picked rooms when a press in the whole card ends beside it", async () => {
        const element = await card(ROBOROCK, { layout: "line" });
        const dialog = one(element, "dialog") as HTMLDialogElement;
        one(element, ".cover").click();
        await settled(element);
        const inner = dialog.querySelector("vacuum-status-card")!;
        await settled(inner);
        one(inner, ".rooms button").click();
        const press = (target: HTMLElement, clientX: number) =>
            target.dispatchEvent(new PointerEvent("pointerdown", { clientX, bubbles: true, composed: true }));
        press(one(inner, ".rooms"), 0);
        dialog.dispatchEvent(new MouseEvent("click", { clientX: 50 }));
        await settled(inner);
        expect(dialog.open).toBe(true);
        expect(all(inner, ".rooms button.on")).toHaveLength(1);
        press(dialog, 50);
        dialog.dispatchEvent(new MouseEvent("click", { clientX: 50 }));
        expect(dialog.open).toBe(false);
    });
});

describe("a new state in the house", () => {
    it("redraws the card only when it is one of the robot's", async () => {
        const element = await card();
        const { hass } = element;
        const drawn = vi.spyOn(element as unknown as { render: () => unknown }, "render");
        const change = async (id: string) => {
            element.hass = { ...element.hass!, states: { ...hass!.states, [id]: { ...hass!.states[VACUUM]!, entity_id: id } } };
            await element.updateComplete;
        };
        // happy-dom has no ResizeObserver to follow, and a card that follows nothing always draws itself.
        (element as unknown as { observed: unknown }).observed ??= element;
        await change("light.kitchen");
        expect(drawn).not.toHaveBeenCalled();
        await change("sensor.rosie_battery");
        expect(drawn).toHaveBeenCalled();
    });

    it("changes the map when it is the floor of a Roborock", async () => {
        const image = (name: string, picture: string) => ({
            name,
            state: "2026-07-14T10:00:00+00:00",
            attributes: { entity_picture: picture },
        });
        const element = await card({
            platform: "roborock",
            entities: {
                "image.a": image("Downstairs", "/a.png"),
                "image.b": image("Upstairs", "/b.png"),
                "select.map": { state: "Downstairs", key: "selected_map" },
            },
        });
        const read = vi.spyOn(globalThis, "fetch");
        const { hass } = element;
        const floor = { ...hass!.states["select.map"]!, state: "Upstairs" };
        element.hass = { ...hass!, states: { ...hass!.states, "select.map": floor } };
        await settled(element);
        expect(read.mock.calls.map(([address]) => address)).toEqual(["/b.png"]);
    });
});
