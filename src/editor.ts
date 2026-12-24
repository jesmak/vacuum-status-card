/**
 * The card's visual editor: the layout, the robot's name on the card, the icon, the robot, the companion entities the card
 * found on it, each of which can be swapped or turned off, the parts shown, the map's height and the actions. Only what
 * differs from what was found is written.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { LIST_DOMAINS, SLOT_DOMAINS, askRegistry, findCompanions, slotChanges, withChanges } from "./companions";
import type { Companions, Registry } from "./companions";
import { dropdown, editorHelperStyle, helperOf, hiddenOf, interactionsSection, layoutField, shownField, shownOf } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { heightStyle } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { ICON_MODES, LAYOUTS, LISTS, MAX_MAP_ROWS, MIN_MAP_ROWS, MOST_SELECTS, PARTS, SLOTS, iconModeOf } from "./types";
import type { List, Part, Slot, VacuumStatusCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

type Found = Partial<Record<Slot, string>> & Partial<Record<List, string[]>>;

const DEFAULTS: Record<string, unknown> = { layout: "full", icon_color: true };

/** The layout, the name, the icon, whose colour is asked only while there is one, and the robot, before its entities. */
function sourceSchema(config: VacuumStatusCardConfig, text: (key: string) => string) {
    const custom = iconModeOf(config) === "custom";
    return [
        layoutField(LAYOUTS, text),
        { name: "name", selector: { text: {} } },
        dropdown("icon_mode", ICON_MODES, text),
        ...(custom ? [{ name: "icon", selector: { icon: {} } }] : []),
        ...(custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]),
        { name: "entity", required: true, selector: { entity: { domain: "vacuum" } } },
    ];
}

/**
 * After the companion entities: the parts shown and the map's height, which a line has too, for the whole card it opens,
 * and the actions, which a line hasn't, as a press on it opens that card.
 */
function restSchema(config: VacuumStatusCardConfig, text: (key: string) => string) {
    const compact = config.layout === "compact";
    const sized = !compact && !config.hide?.includes("map") && heightStyle(config, "grid") === "";
    return [
        ...(compact ? [] : [shownField(PARTS, (part) => text(`editor.shown_${part}`))]),
        ...(sized ? [{ name: "map_rows", selector: { number: { min: MIN_MAP_ROWS, max: MAX_MAP_ROWS, step: 1, mode: "box" } } }] : []),
        ...(config.layout === "line" ? [] : [interactionsSection()]),
    ];
}

/** What the compact layout has no use for, as it shows no map, no cleanings and no settings. */
const FULL_ONLY: Array<Slot | List> = ["map", "area", "time", "last_clean", "count", "selects"];

function entitiesSchema(compact: boolean) {
    return [
        ...SLOTS.map((slot) => ({ name: slot, selector: { entity: { domain: SLOT_DOMAINS[slot] } } })),
        ...LISTS.map((list) => ({ name: list, selector: { entity: { domain: LIST_DOMAINS[list], multiple: true } } })),
    ].filter(({ name }) => !compact || !FULL_ONLY.includes(name));
}

@customElement("vacuum-status-card-editor")
export class VacuumStatusCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: VacuumStatusCardConfig = { type: "custom:vacuum-status-card", entity: "" };
    @state() private registry: Registry = {};
    private registryFor = "";

    public setConfig(config: VacuumStatusCardConfig): void {
        this.config = { ...config };
    }

    protected willUpdate(): void {
        const { entity } = this.config;
        if (!this.hass || !entity || entity === this.registryFor) return;
        this.registryFor = entity;
        this.registry = {};
        askRegistry(this.hass, entity).then(
            (answer) => {
                if (this.registryFor === entity) this.registry = answer;
            },
            () => {
                // The fields show what Home Assistant's own standards find.
            },
        );
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        const data = { ...DEFAULTS, ...this.config, icon_mode: iconModeOf(this.config), shown: shownOf(PARTS, this.config.hide) };
        const text = (key: string) => this.text(key);
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => helperOf(text, entry.name)}
                @value-changed=${this.mainChanged}
            ></ha-form>`;
        // The companion entities belong to the robot, so they come right after it, between two forms.
        return html`${form(sourceSchema(this.config, text))} ${this.config.entity ? this.entitiesPanel() : nothing}
        ${form(restSchema(this.config, text))}`;
    }

    /** Each field shows what is used: what was found, what was chosen instead, or nothing when it was turned off. */
    private entitiesPanel(): TemplateResult {
        const found = findCompanions(this.hass!, this.config.entity, this.registry);
        const { slots, selects, consumables, problems } = withChanges(found, this.config);
        return html`
            <ha-expansion-panel outlined .header=${this.text("editor.entities")} .leftChevron=${true}>
                <ha-icon slot="leading-icon" icon="mdi:format-list-bulleted"></ha-icon>
                <p class="editor-helper">${this.text("editor.entities_helper")}</p>
                <ha-form
                    .hass=${this.hass}
                    .data=${{ ...slots, selects, consumables, problems }}
                    .schema=${entitiesSchema(this.config.layout === "compact")}
                    .computeLabel=${(entry: SchemaEntry) => this.text(`slot.${entry.name}`)}
                    .computeHelper=${(entry: SchemaEntry) => this.slotHelper(entry.name)}
                    @value-changed=${(event: CustomEvent<{ value: Found }>) => this.entitiesChanged(found, event.detail.value)}
                ></ha-form>
            </ha-expansion-panel>
        `;
    }

    private slotHelper(name: string): string | undefined {
        const key = `slot.${name}_helper`;
        const helper = this.text(key);
        return helper === key ? undefined : helper;
    }

    static get styles(): CSSResultGroup {
        return [
            editorHelperStyle,
            css`
                ha-expansion-panel {
                    display: block;
                    margin: 24px 0;
                }
            `,
        ];
    }

    private mainChanged(event: CustomEvent<{ value: VacuumStatusCardConfig & { shown?: string[] } }>): void {
        const { shown, ...config } = event.detail.value;
        // Another robot has entities and a name of its own, so what was set for the last one goes.
        if (config.entity !== this.config.entity) {
            for (const key of ["entities", "name", ...LISTS]) delete config[key];
        }
        if (shown) {
            const hide = hiddenOf(PARTS, PARTS, shown, this.config.hide) as Part[];
            if (hide.length) config.hide = hide;
            else delete config.hide;
        }
        // The robot's own icon needs no icon, and an icon kept in the YAML would turn the mode back.
        if (config.icon_mode === ICON_MODES[0]) {
            delete config.icon_mode;
            delete config.icon;
        }
        for (const key of ["name", "icon", "map_rows"]) {
            if (config[key] === "" || config[key] === undefined || config[key] === null) delete config[key];
        }
        // The defaults are shown in the form but left out of the configuration.
        for (const [key, value] of Object.entries(DEFAULTS)) {
            if (config[key] === value || config[key] === undefined || config[key] === null) delete config[key];
        }
        this.fire(config as VacuumStatusCardConfig);
    }

    private entitiesChanged(found: Companions, chosen: Found): void {
        const config: VacuumStatusCardConfig = { ...this.config };
        const changes = slotChanges(found.slots, chosen, this.config.entities);
        if (Object.keys(changes).length) config.entities = changes;
        else delete config.entities;
        for (const list of LISTS) {
            const entities = (chosen[list] ?? []).slice(0, list === "selects" ? MOST_SELECTS : undefined);
            if (entities.join() === found[list].join()) delete config[list];
            else config[list] = entities;
        }
        this.fire(config);
    }

    private fire(config: VacuumStatusCardConfig): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "vacuum-status-card-editor": VacuumStatusCardEditor;
    }
}
