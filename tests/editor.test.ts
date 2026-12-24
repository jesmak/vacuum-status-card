import { afterEach, describe, expect, it } from "vitest";

import "../src/editor";
import type { VacuumStatusCardConfig } from "../src/types";
import { VACUUM, mockHass } from "./fixtures";

const CONFIG = { type: "custom:vacuum-status-card", entity: VACUUM } as VacuumStatusCardConfig;

interface Form extends HTMLElement {
    schema: Array<{ name: string }>;
    data: Record<string, unknown>;
}

async function editor(config: Partial<VacuumStatusCardConfig> = {}) {
    const element = document.createElement("vacuum-status-card-editor");
    element.setConfig({ ...CONFIG, ...config });
    element.hass = mockHass();
    document.body.append(element);
    // The registry's answer comes after the first render.
    for (let round = 0; round < 3; round++) await element.updateComplete;
    const [source, entities, rest] = [...element.shadowRoot!.querySelectorAll<Form>("ha-form")];
    /** What a form's change is saved as. */
    const save = (form: Form, value: Record<string, unknown>) => {
        let saved: unknown;
        element.addEventListener("config-changed", (event) => (saved = (event as CustomEvent).detail.config), { once: true });
        form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form.data, ...value } } }));
        return saved;
    };
    return { source, entities, rest, save, names: (form: Form) => form.schema.map(({ name }) => name) };
}

afterEach(() => document.body.replaceChildren());

describe("the card's editor", () => {
    it("writes nothing that is as it was by default", async () => {
        const { source, rest, save } = await editor();
        expect(save(source, {})).toEqual(CONFIG);
        expect(save(source, { layout: "compact", icon_color: false })).toEqual({ ...CONFIG, layout: "compact", icon_color: false });
        expect(save(rest, { shown: ["map", "details"], map_rows: 5 })).toEqual({ ...CONFIG, hide: ["rooms", "settings"], map_rows: 5 });
        expect(save(rest, { map_rows: null })).toEqual(CONFIG);
    });

    it("drops what was the last robot's when another is chosen", async () => {
        const { source, save } = await editor({ name: "Rosie", entities: { map: "none" }, problems: [], layout: "line" });
        expect(save(source, { entity: "vacuum.robbie" })).toEqual({ ...CONFIG, entity: "vacuum.robbie", layout: "line" });
    });

    it("drops the user's icon with its mode", async () => {
        const { source, save } = await editor({ icon: "mdi:broom" });
        expect(source.data.icon_mode).toBe("custom");
        expect(save(source, { icon_mode: "auto" })).toEqual(CONFIG);
    });

    it("shows the entities found, and writes only what is chosen differently", async () => {
        const { entities, save } = await editor();
        expect(entities.data).toMatchObject({ map: "camera.rosie_map_data", consumables: ["sensor.rosie_filter"], selects: [] });
        expect(save(entities, {})).toEqual(CONFIG);
        expect(save(entities, { battery: "", selects: ["select.a", "select.b", "select.c", "select.d"], consumables: [] })).toEqual({
            ...CONFIG,
            entities: { battery: "none" },
            selects: ["select.a", "select.b", "select.c"],
            consumables: [],
        });
    });

    it("offers what the layout has", async () => {
        const rest = async (config: Partial<VacuumStatusCardConfig>) => {
            const { rest, names } = await editor(config);
            return names(rest);
        };
        expect(await rest({})).toEqual(["shown", "map_rows", "interactions"]);
        expect(await rest({ hide: ["map"] })).toEqual(["shown", "interactions"]);
        expect(await rest({ layout: "compact" })).toEqual(["interactions"]);
        expect(await rest({ layout: "line" })).toEqual(["shown", "map_rows"]);
        const { entities, names } = await editor({ layout: "compact" });
        expect(names(entities)).toEqual(["battery", "room", "error", "dock_error", "consumables", "problems"]);
    });

    it("keeps in a compact card what was chosen for the full one", async () => {
        const { entities, save } = await editor({ layout: "compact", entities: { map: "none" }, selects: ["select.a"] });
        expect(save(entities, { battery: "" })).toMatchObject({ entities: { map: "none", battery: "none" }, selects: ["select.a"] });
    });
});
