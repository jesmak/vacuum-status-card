/**
 * A dashboard card for a robot vacuum: its state and battery, what is wrong with it as pills or marks that open a popup,
 * its map, the rooms to clean, its settings and its buttons. The full layout has them all, the compact one the header and
 * the buttons, and the line is a single row that opens the full card over it.
 *
 * The card finds the robot's companion entities on its own device (src/companions.ts). What it makes of them is in
 * src/robot.ts, and the map Valetudo hides in its picture is read and laid out in src/map.ts.
 */
import { LitElement, html, nothing, svg } from "lit";
import type { CSSResultGroup, PropertyValues, SVGTemplateResult, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";

import { GestureDetector, hasGestures } from "./actions";
import type { Gesture } from "./actions";
import { askRegistry, domain, findCompanions, missingEntities, roomsOf, withChanges } from "./companions";
import type { Companions, Registry, Room } from "./companions";
import {
    CARD_VERSION,
    DEFAULT_ICON,
    FEATURE_CLEAN_AREA,
    FEATURE_FAN_SPEED,
    FEATURE_LOCATE,
    FEATURE_RETURN_HOME,
    HISTORY_DAYS,
    STATISTICS_DAYS,
    TICK_MS,
} from "./const";
import "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import { pillsAndMarks } from "./fit";
import { areaText, durationText, percentText, textWidth, whenText } from "./format";
import type { HassEntity, HomeAssistant } from "./hass";
import { heightStyle, rowsHeight, validHeight, validRows, wholeRows } from "./list-size";
import { browserLanguage, translate, translateOwn } from "./localize/localize";
import { lookDialog, lookHeader, lookMessage, lookPills, lookPlot, lookScroll, markBar, placeDialog, problem } from "./look";
import { labelsOf } from "./map";
import type { MapShape } from "./map";
import { MapSource } from "./map-source";
import { closingPopup, enterPopup, leavePopup, pinPopup } from "./popup";
import {
    isMoving,
    isOut,
    lastCleanInHistory,
    lastCleanInStatistics,
    mainAction,
    minutesOf,
    noticesOf,
    numberOf,
    squareMetresOf,
} from "./robot";
import type { LastClean, MainAction, Notice } from "./robot";
import { GAP_PX, MIN_COLUMNS, NARROW_PX, ROWS, filledMap, isHeld, leastRows, mapHeight } from "./size";
import type { Shown } from "./size";
import { styles } from "./styles";
import { ICON_MODES, LAYOUTS, LISTS, MAX_MAP_ROWS, MIN_MAP_ROWS, PARTS, iconModeOf } from "./types";
import type { Layout, Part, VacuumStatusCardConfig } from "./types";
import { offFirst, plainWord, speedIcons, speedKey } from "./words";

console.info(
    `%c  VACUUM-STATUS-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "vacuum-status-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/vacuum-status-card",
    preview: true,
});

/** What the registry last told of each vacuum, so a card drawn again, such as after a change of view, has it at once. */
const registries = new Map<string, Registry>();

/** The map entities whose map the card has drawn itself, for a card that isn't on the page and so doesn't read its map. */
const drawnMaps = new Set<string>();

/** The options that are the line's own, which the whole card it opens doesn't take. */
const LINE_OPTIONS = ["layout", "rows", "height", "grid_options", "layout_options", "tap_action", "hold_action", "double_tap_action"];

/** What a header's pill takes beside its words: its padding, border, icon and gap. A mark, and the gap between two. */
const PILL_PX = 40;
const MARK_PX = 24;
const MARK_GAP_PX = 6;

/** The room kept between the drawn map and its frame, on each side. */
const MAP_AIR_PX = 5;

/** A room drawn narrower than this gets a round area to press, as wide as a finger. */
const FINGER_PX = 34;

/** The most speeds shown as buttons, and what a button takes beside its words: its air, and its icon with the gap. */
const MOST_SPEED_BUTTONS = 5;
const SPEED_AIR_PX = 10;
const SPEED_ICON_PX = 24;

/** The least width of a setting's menu. */
const MENU_PX = 90;

/** How long a chosen setting is shown as chosen before the robot has confirmed it. */
const PENDING_MS = 5_000;

/** The rows of a full card with no robot to show, which are those of a robot with nothing but its buttons. */
const EMPTY_ROWS = 3;

/** The shape of a map not read yet, as its height by its width. */
const USUAL_SHAPE = 0.6;

const MAIN_ICONS: Record<MainAction, string> = {
    pause: "mdi:pause",
    stop: "mdi:stop",
    dock: "mdi:home-import-outline",
    continue: "mdi:play",
    start: "mdi:play",
};

@customElement("vacuum-status-card")
export class VacuumStatusCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @property({ attribute: false }) public layout?: string;
    @state() private config?: VacuumStatusCardConfig;
    @state() private registry: Registry = {};
    /** The areas picked to be cleaned, in the order they were picked. */
    @state() private picked: string[] = [];
    @state() private lastClean?: LastClean;
    /** The card's width, its font and its map's frame, as last measured. */
    @state() private width = 0;
    @state() private font = "sans-serif";
    @state() private plot = { width: 0, height: 0 };
    /** Settings chosen a moment ago, by their entity, until the robot confirms them. */
    private readonly pending = new Map<string, { value: string; before: string; until: number }>();
    private companions: Companions = findNothing();
    private rooms: Room[] = [];
    private notices: Notice[] = [];
    private registryFor?: unknown;
    private lastCleanFor?: string;
    /** When the area and the time had last changed when the robot was last seen in. Until they change again, they are the last cleaning's. */
    private past: { area?: string; time?: string } = {};
    private ticker?: ReturnType<typeof setInterval>;
    /** The whole card a line has open in its dialog. */
    private inner?: VacuumStatusCard;
    private readonly map = new MapSource(() => this.requestUpdate());
    private readonly gestures = new GestureDetector(
        () => this.config,
        (gesture) => this.act(gesture),
    );
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.fit());
    /** The ha-card the observer follows. The host is inline, so its own box never changes size for an observer. */
    private observed?: Element;

    public constructor() {
        super();
        new ScrollFade(this, () => this.renderRoot.querySelectorAll<HTMLElement>(".rooms.look-scroll"));
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("vacuum-status-card-editor");
    }

    /** Offers the first vacuum there is when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entity: Object.keys(hass?.states ?? {}).find((id) => domain(id) === "vacuum") ?? "" };
    }

    public setConfig(config: VacuumStatusCardConfig): void {
        const fail = (key: string) => {
            throw new Error(translate(browserLanguage(), `common.${key}`));
        };
        // An empty entity is the picker's stub when there is no vacuum yet, and the card says so.
        if (!config || typeof config.entity !== "string" || (config.entity !== "" && domain(config.entity) !== "vacuum")) {
            fail("invalid_configuration");
        }
        if (config.layout != null && !LAYOUTS.includes(config.layout)) fail("invalid_layout");
        if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) fail("invalid_icon_mode");
        if (config.icon_color != null && typeof config.icon_color !== "boolean") fail("invalid_icon_color");
        const hide: unknown = config.hide;
        if (hide != null && !(Array.isArray(hide) && hide.every((part) => PARTS.includes(part as Part)))) fail("invalid_hide");
        if (LISTS.some((list) => config[list] != null && !Array.isArray(config[list]))) fail("invalid_lists");
        const rows: unknown = config.map_rows;
        if (rows != null && !(typeof rows === "number" && rows >= MIN_MAP_ROWS && rows <= MAX_MAP_ROWS)) fail("invalid_map_rows");
        // What a full card shows isn't known yet, so only what is too low for any card but a line is refused.
        if (!validRows(config, ROWS.compact) || !validHeight(config, ROWS.compact)) fail("invalid_rows");
        // A name of only digits is a number in YAML.
        this.config = config.name == null ? { ...config } : { ...config, name: String(config.name) };
    }

    public getCardSize(): number {
        const kind = this.kind();
        return kind === "full" ? Math.ceil(rowsHeight(this.mapEntity() ? 7 : 3) / 50) : ROWS[kind];
    }

    /** The full layout follows its content, so its rows are automatic until the layout tab holds it to some. */
    public getGridOptions(): Record<string, number> {
        const kind = this.kind();
        // The layout tab asks a card that never gets on the page, for which nothing has been looked up yet.
        if (!this.isConnected) this.find();
        const columns = { columns: 12, min_columns: MIN_COLUMNS, max_columns: 12 };
        if (kind === "full") return { ...columns, min_rows: leastRows(this.shownParts()) };
        return { ...columns, rows: ROWS[kind], min_rows: ROWS[kind], max_rows: ROWS[kind] };
    }

    // ---- The card's life ----

    public connectedCallback(): void {
        super.connectedCallback();
        this.requestUpdate();
        // "Yesterday" ages on its own, so the card redraws itself while it is on the page.
        this.ticker = setInterval(() => {
            this.map.retry();
            this.requestUpdate();
        }, TICK_MS);
        document.addEventListener("visibilitychange", this.pageShown);
        // The names on the map and the pills are measured in the font, which can arrive after the card.
        void document.fonts?.ready.then(() => this.requestUpdate());
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        clearInterval(this.ticker);
        document.removeEventListener("visibilitychange", this.pageShown);
        this.resizes?.disconnect();
        this.observed = undefined;
        this.gestures.dispose();
        this.map.pause();
        this.stopFollowing();
        // Off the page a dialog keeps its open attribute, and would come back open but no longer placed over the card.
        this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]")?.close();
    }

    private readonly pageShown = (): void => {
        if (document.visibilityState !== "hidden") void this.map.read();
    };

    protected shouldUpdate(changed: PropertyValues): boolean {
        const previous = changed.get("hass") as HomeAssistant | undefined;
        // A card moved to another place starts following its size again at its next render.
        if (!this.config || !this.observed || !changed.has("hass") || !previous || changed.size > 1) {
            return true;
        }
        // Home Assistant hands the card every state change in the house, and only the robot's own entities matter.
        const same = ["entities", "devices", "areas", "locale", "config", "language", "localize", "formatEntityState"] as const;
        if (same.some((key) => previous[key] !== this.hass?.[key])) {
            return true;
        }
        const { slots, resets, selects, consumables, problems, floor = "" } = this.companions;
        const own = [this.config.entity, floor, ...Object.values(slots), ...Object.values(resets), ...selects, ...consumables, ...problems];
        return own.some((id) => previous.states[id] !== this.hass?.states[id]);
    }

    protected willUpdate(changed: PropertyValues): void {
        if (!this.hass || !this.config) {
            return;
        }
        const { entity } = this.config;
        if ((changed.get("config") as VacuumStatusCardConfig | undefined)?.entity !== entity && changed.has("config")) {
            this.registry = registries.get(entity) ?? {};
            this.registryFor = undefined;
            this.picked = [];
            this.lastClean = undefined;
            this.lastCleanFor = undefined;
            this.past = {};
        }
        const vacuum = this.hass.states[entity];
        this.askRegistry(entity);
        this.find();
        if (vacuum && !this.isAway() && !isOut(vacuum.state)) {
            this.past = { area: this.slotState("area")?.last_changed, time: this.slotState("time")?.last_changed };
        }
        // A robot that has started, by the card or without it, is done with what was picked.
        const kept = this.picksRooms() ? this.picked.filter((area) => this.rooms.some((room) => room.area === area)) : [];
        if (kept.length !== this.picked.length) this.picked = kept;
        this.notices = vacuum ? this.findNotices(vacuum) : [];
        // An update already queued still runs after the card has left the page, and must not start reading the map again.
        if (this.isConnected) {
            const state = vacuum?.state ?? "";
            this.map.follow(this.kind() === "full" ? this.mapEntity() : undefined, state, isMoving(state));
        }
        if (this.kind() === "full" && this.shows("details")) this.readLastClean(vacuum);
    }

    /** The robot's companion entities and rooms, by what is known of them so far. */
    private find(): void {
        if (!this.hass || !this.config) return;
        const { entity } = this.config;
        const registry = this.isConnected ? this.registry : (registries.get(entity) ?? {});
        this.companions = withChanges(findCompanions(this.hass, entity, registry), this.config);
        this.rooms = this.shows("rooms") && this.can(FEATURE_CLEAN_AREA) ? roomsOf(this.hass, registry[entity]) : [];
    }

    protected updated(): void {
        if (this.inner) this.inner.hass = this.hass;
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (!this.isConnected) return;
        const card = this.renderRoot.querySelector("ha-card") ?? undefined;
        if (card !== this.observed) {
            if (this.observed) this.resizes?.unobserve(this.observed);
            if (card) this.resizes?.observe(card, { box: "border-box" });
            this.observed = card;
        }
        this.fit();
    }

    /**
     * Measures the card, and gives the map its height. A card that follows its content ends on a whole row in a sections
     * view, and what that leaves over goes to the map. Held to a height, the card's styles share it out.
     */
    private fit(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card?.offsetWidth) return;
        const style = getComputedStyle(card);
        this.width = card.offsetWidth;
        this.font = style.fontFamily || this.font;
        if (this.kind() !== "full") return;
        if (!this.vacuum()) {
            card.style.minHeight = this.layout === "grid" && !isHeld(this.config!, this.layout) ? `${rowsHeight(EMPTY_ROWS)}px` : "";
            return;
        }
        const plot = card.querySelector<HTMLElement>(":scope > .map");
        if (isHeld(this.config!, this.layout)) {
            card.style.minHeight = "";
            plot?.style.removeProperty("height");
        } else {
            const parts = [...card.querySelectorAll<HTMLElement>(":scope > .part")];
            const around = [style.paddingTop, style.paddingBottom, style.borderTopWidth, style.borderBottomWidth];
            const rest =
                parts.reduce((sum, part) => sum + (part === plot ? 0 : part.offsetHeight), 0) +
                (parts.length - 1) * GAP_PX +
                around.reduce((sum, side) => sum + (parseFloat(side) || 0), 0);
            const natural = plot ? mapHeight(this.config!, plot.clientWidth, this.mapShape()) : 0;
            const grid = this.layout === "grid";
            const filled = plot && grid ? filledMap(this.config!, rest, natural) : { card: wholeRows(rest - 0.01), map: natural };
            card.style.minHeight = grid ? `${filled.card}px` : "";
            if (plot) plot.style.height = `${Math.floor(filled.map)}px`;
        }
        markBar(this, card.querySelector<HTMLElement>(".look-scroll"));
        if (plot && (plot.clientWidth !== this.plot.width || plot.clientHeight !== this.plot.height)) {
            this.plot = { width: plot.clientWidth, height: plot.clientHeight };
        }
    }

    // ---- What the card knows ----

    private kind(): Layout {
        return this.config?.layout ?? "full";
    }

    private shows(part: Part): boolean {
        return !this.config?.hide?.includes(part);
    }

    private vacuum(): HassEntity | undefined {
        return this.hass?.states[this.config?.entity ?? ""];
    }

    private can(feature: number): boolean {
        return !!(Number(this.vacuum()?.attributes.supported_features ?? 0) & feature);
    }

    private isAway(): boolean {
        return ["unavailable", "unknown"].includes(this.vacuum()?.state ?? "unavailable");
    }

    private action(): MainAction | undefined {
        const vacuum = this.vacuum();
        return vacuum && mainAction(vacuum.state, Number(vacuum.attributes.supported_features ?? 0));
    }

    private picksRooms(): boolean {
        return this.action() === "start" && !this.isAway();
    }

    private slotState(slot: keyof Companions["slots"]): HassEntity | undefined {
        return this.hass?.states[this.companions.slots[slot] ?? ""];
    }

    private mapEntity(): HassEntity | undefined {
        return this.shows("map") ? this.slotState("map") : undefined;
    }

    /** The map the card draws itself, if it has one. */
    private drawn(): MapShape | undefined {
        return this.map.map && "shape" in this.map.map ? this.map.map.shape : undefined;
    }

    /** Whether the rooms are pills: when the card doesn't draw a map to pick them from, nor is about to. */
    private hasRoomPills(): boolean {
        const map = this.mapEntity();
        if (map && this.drawn()) drawnMaps.add(map.entity_id);
        const reading = !!map && !this.map.map && !this.map.failed && (this.isConnected || drawnMaps.has(map.entity_id));
        return this.rooms.length > 0 && !this.drawn() && !reading;
    }

    private speeds(): string[] {
        const speeds = this.vacuum()?.attributes.fan_speed_list;
        return this.can(FEATURE_FAN_SPEED) && Array.isArray(speeds) ? offFirst(speeds.map(String)) : [];
    }

    /** The settings' entities that are there and have something to choose from. */
    private selects(): HassEntity[] {
        return this.companions.selects
            .map((id) => this.hass?.states[id])
            .filter((entity): entity is HassEntity => Array.isArray(entity?.attributes.options));
    }

    private shownParts(): Shown {
        return {
            map: !!this.mapEntity(),
            rooms: this.hasRoomPills(),
            details: this.shows("details"),
            settings: this.shows("settings") ? this.selects().length + (this.speeds().length ? 1 : 0) : 0,
        };
    }

    /** The map's height by its width. Until it is read, that of the last one seen in this browser, so the card doesn't jump. */
    private mapShape(): number {
        const drawn = this.drawn();
        const key = `vacuum-status-card.map.${this.companions.slots.map}`;
        try {
            if (drawn) localStorage.setItem(key, String(drawn.height / drawn.width));
            return Number(localStorage.getItem(key)) || USUAL_SHAPE;
        } catch {
            return drawn ? drawn.height / drawn.width : USUAL_SHAPE;
        }
    }

    private readonly pictureLoaded = (event: Event): void => {
        const { naturalWidth, naturalHeight } = event.target as HTMLImageElement;
        if (!naturalWidth) return;
        try {
            localStorage.setItem(`vacuum-status-card.map.${this.companions.slots.map}`, String(naturalHeight / naturalWidth));
        } catch {
            // The picture then keeps the usual shape.
        }
        this.fit();
    };

    /** Asks the registry again whenever an entity in it changes, such as when the vacuum's rooms have been linked. */
    private askRegistry(entity: string): void {
        const key = this.hass!.entities;
        if (!entity || !key || key === this.registryFor) return;
        this.registryFor = key;
        askRegistry(this.hass!, entity).then(
            (answer) => {
                registries.set(entity, answer);
                if (this.config?.entity === entity) this.registry = answer;
            },
            () => {
                // The card shows what Home Assistant's own standards find.
            },
        );
    }

    private findNotices(vacuum: HassEntity): Notice[] {
        const missing = missingEntities(this.hass!, this.config!);
        const notices = this.isAway() ? [] : noticesOf(this.hass!, vacuum, this.companions, (entity) => this.entityName(entity), this.text);
        if (missing.length) {
            notices.push({
                id: "missing",
                level: "warning",
                icon: "mdi:help-circle-outline",
                label: this.text(missing.length === 1 ? "notice.missing_one" : "notice.missing_other", { count: String(missing.length) }),
                text: missing.join("\n"),
            });
        }
        return notices;
    }

    /**
     * Finds when the robot last cleaned: from the sensor that tells it, else from its history, else from the statistics
     * of its count of cleanings, which go back further than the history.
     */
    private readLastClean(vacuum: HassEntity | undefined): void {
        const told = Date.parse(this.slotState("last_clean")?.state ?? "");
        if (!Number.isNaN(told)) {
            this.lastClean = { end: told, dayOnly: false };
            this.lastCleanFor = undefined;
            return;
        }
        if (!vacuum) return;
        const count = this.companions.slots.count;
        const key = `${vacuum.entity_id}|${vacuum.state}|${vacuum.last_changed}|${count}`;
        if (key === this.lastCleanFor) return;
        this.lastCleanFor = key;
        this.searchLastClean(vacuum, count).then(
            (found) => {
                if (this.lastCleanFor === key) this.lastClean = found;
            },
            () => {
                // The last one found stays.
            },
        );
    }

    private async searchLastClean(vacuum: HassEntity, count: string | undefined): Promise<LastClean | undefined> {
        const since = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
        const history = await this.hass!.callWS<Record<string, Array<{ s: string; lu: number; lc?: number }>>>({
            type: "history/history_during_period",
            start_time: since(HISTORY_DAYS),
            entity_ids: [vacuum.entity_id],
            minimal_response: true,
            no_attributes: true,
            significant_changes_only: false,
        });
        const rows = [...(history[vacuum.entity_id] ?? [])];
        // The recorder writes every few seconds, so the change that started this read is often not in it yet. The state the
        // card already has stands in for it.
        if (rows.length && rows.at(-1)!.s !== vacuum.state) {
            rows.push({ s: vacuum.state, lu: Date.parse(vacuum.last_changed) / 1000 });
        }
        const recent = lastCleanInHistory(rows);
        if (!count || (recent && "end" in recent)) return recent;
        const statistics = await this.hass!.callWS<Record<string, Array<{ start: number; change?: number | null }>>>({
            type: "recorder/statistics_during_period",
            start_time: since(STATISTICS_DAYS),
            statistic_ids: [count],
            period: "day",
            types: ["change"],
        });
        return lastCleanInStatistics(statistics[count] ?? []) ?? recent;
    }

    // ---- Drawing ----

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const kind = this.kind();
        const vacuum = this.vacuum();
        const held = kind === "full" && isHeld(this.config, this.layout);
        const classes = [kind, this.width && this.width < NARROW_PX ? "narrow" : "", held ? "held" : "", this.isAway() ? "away" : ""];
        const style = kind === "full" ? heightStyle(this.config, this.layout) : `height: ${rowsHeight(ROWS[kind])}px`;
        return html`<ha-card class=${classes.filter(Boolean).join(" ")} style=${style} lang=${this.language()}>
            ${
                !vacuum
                    ? this.noVacuum(kind)
                    : kind === "line"
                      ? this.lineLayout(vacuum)
                      : html`${this.header(vacuum)} ${kind === "full" ? this.fullParts(vacuum) : nothing} ${this.buttons()}`
            }
        </ha-card>`;
    }

    /** The card without a robot to show: none chosen yet, or the one chosen is missing. */
    private noVacuum(kind: Layout): TemplateResult {
        const { entity, name } = this.config!;
        const beside = kind === "line";
        const trouble = entity
            ? problem("missing", this.text("common.no_entity"), { ids: [entity], beside })
            : problem("setup", this.text("common.no_vacuum"), { beside });
        const title = name?.trim() ?? "";
        const disc = this.disc();
        if (beside || (!title && disc === nothing)) return trouble;
        return html`<div class="part look-header">
                ${disc}
                <div class="look-title" title=${title || nothing}>${title}</div>
            </div>
            ${trouble}`;
    }

    /** The robot's icon, or the user's own, in the state's colour unless the user has turned it off. */
    private disc(vacuum?: HassEntity): TemplateResult | typeof nothing {
        const custom = iconModeOf(this.config!) === "custom";
        const icon = this.config!.icon;
        if (custom && !icon) return nothing;
        const picture =
            custom || !vacuum
                ? html`<ha-icon icon=${custom ? icon! : DEFAULT_ICON}></ha-icon>`
                : html`<ha-state-icon .hass=${this.hass} .stateObj=${vacuum}></ha-state-icon>`;
        const tone = this.config!.icon_color === false || !vacuum ? "" : this.tone();
        if (!vacuum || this.kind() === "line") return html`<span class="look-disc ${tone}">${picture}</span>`;
        return this.opener(`look-disc ${tone}`, this.name(), picture);
    }

    /** A part that stands for the robot and takes the card's actions, or only shows itself when none of them does anything. */
    private opener(classes: string, label: string, content: TemplateResult | string): TemplateResult {
        if (!hasGestures(this.config!)) return html`<div class=${classes} title=${label}>${content}</div>`;
        const released = () => this.gestures.pointerUp();
        return html`<button
            class="${classes} acts"
            title=${label}
            aria-label=${label}
            @pointerdown=${(event: PointerEvent) => this.gestures.pointerDown(event)}
            @pointerup=${released}
            @pointercancel=${released}
            @pointerleave=${released}
            @click=${() => this.gestures.click()}
        >
            ${content}
        </button>`;
    }

    private act(action: Gesture): void {
        const { entity, tap_action, hold_action, double_tap_action } = this.config!;
        const config = { entity, tap_action, hold_action, double_tap_action };
        this.dispatchEvent(new CustomEvent("hass-action", { detail: { config, action }, bubbles: true, composed: true }));
    }

    /** On the move in the info colour, an error in the error colour, no answer in the warning colour, anything else neutral. */
    private tone(): string {
        if (this.isAway()) return "warning";
        const state = this.vacuum()!.state;
        return state === "error" ? "error" : isMoving(state) ? "info" : "";
    }

    /** The state in words, with the room the robot is in, and its battery. */
    private stateParts(vacuum: HassEntity): string[] {
        if (this.isAway()) return [this.text("state.unavailable")];
        const word =
            translateOwn(this.language(), `state.${vacuum.state}`) ??
            (this.hass!.localize(`component.vacuum.entity_component._.state.${vacuum.state}`) || this.hass!.formatEntityState(vacuum));
        const room = vacuum.state === "cleaning" ? this.currentRoom() : undefined;
        const battery = numberOf(this.slotState("battery")) ?? vacuum.attributes.battery_level;
        return [room ? `${word}, ${room}` : word, ...(typeof battery === "number" ? [percentText(battery, this.language())] : [])];
    }

    /** The room the robot says it is in, or the one it is in on the map. */
    private currentRoom(): string | undefined {
        const told = this.slotState("room");
        if (told && !["unknown", "unavailable", "none", ""].includes(told.state.toLowerCase())) return this.hass!.formatEntityState(told);
        const shape = this.drawn();
        const room = shape?.rooms.find(({ id }) => id === shape.robotRoom);
        return room && (this.roomNames(shape!).get(room.id) || room.name || undefined);
    }

    /** The disc, the name over the state, and what is wrong as pills, or as marks where they don't fit. */
    private header(vacuum: HassEntity): TemplateResult {
        const parts = this.stateParts(vacuum);
        // With the name hidden, the state is in its place.
        const nameless = !!this.config!.name && !this.config!.name.trim();
        const title = nameless ? parts[0] : this.name();
        const state = (nameless ? parts.slice(1) : parts).join(" · ");
        const disc = this.disc(vacuum);
        const padding = this.width < NARROW_PX ? 12 : 16;
        const words = Math.max(textWidth(title, `400 20px ${this.font}`), textWidth(state, `400 12px ${this.font}`));
        const room = this.width - 2 * padding - 2 - (disc === nothing ? 0 : 40) - words - 12;
        return html`<div class="part head">
            ${disc}
            <div class="texts ${this.tone()}">
                ${nameless ? this.opener("look-title toned", title, title) : html`<span class="look-title" title=${title}>${title}</span>`}
                ${state ? this.opener("state", state, state) : nothing}
            </div>
            ${this.marks(room)}
        </div>`;
    }

    /** What is wrong, as pills as far as `room` lets, and as marks after them, the last one standing for the rest. */
    private marks(room: number): TemplateResult | typeof nothing {
        if (!this.notices.length) return nothing;
        const widths = this.notices.map(({ label }) => textWidth(label, `400 12px ${this.font}`) + PILL_PX);
        const { words, marks } = pillsAndMarks(widths, room, MARK_GAP_PX, MARK_PX, MARK_GAP_PX);
        const groups = this.notices.slice(0, words + marks).map((notice) => [notice]);
        groups.at(-1)!.push(...this.notices.slice(words + marks));
        // Each popup stays its own notice's when another comes before it, as a pinned one has buttons to press. A class map
        // leaves a pinned one's own class alone.
        return html`<div class="marks">
            ${repeat(
                groups,
                ([{ id }]) => id,
                (group, index) =>
                    html`<button
                            class="pill ${classMap({ [group[0].level]: true, mark: index >= words })}"
                            aria-label=${group.map(({ label }) => label).join(", ")}
                            @pointerenter=${enterPopup}
                            @pointerleave=${leavePopup}
                            @click=${pinPopup}
                        >
                            <ha-icon icon=${group[0].icon}></ha-icon>${index < words ? group[0].label : nothing}
                            ${group.length > 1 ? html`<span class="badge">${group.length}</span>` : nothing}
                        </button>
                        <div class="popup" popover="auto" @beforetoggle=${closingPopup}>${group.map((notice) => this.block(notice))}</div>`,
            )}
        </div>`;
    }

    private block({ level, icon, label, text, reset }: Notice): TemplateResult {
        return html`<div class="block ${level}">
            <div class="block-title"><ha-icon icon=${icon}></ha-icon>${label}</div>
            <div class="block-text">${text}</div>
            ${
                reset
                    ? html`<div class="block-buttons">
                          <button
                              class="reset"
                              @click=${(event: Event) => {
                                  (event.currentTarget as HTMLElement).closest<HTMLElement>(".popup")?.hidePopover();
                                  this.perform("button.press", reset.entity);
                              }}
                          >
                              ${reset.label}
                          </button>
                      </div>`
                    : nothing
            }
        </div>`;
    }

    private fullParts(vacuum: HassEntity): TemplateResult {
        return html`${this.mapPart()} ${this.hasRoomPills() ? this.roomPills() : nothing}
        ${this.shows("details") ? this.details(vacuum) : nothing} ${this.shows("settings") ? this.settings(vacuum) : nothing}`;
    }

    private mapPart(): TemplateResult | typeof nothing {
        if (!this.mapEntity()) return nothing;
        const map = this.map.map;
        const content = !map
            ? this.map.failed
                ? problem("unavailable", this.text("common.no_map"))
                : nothing
            : "shape" in map
              ? this.drawing(map.shape)
              : html`<img src=${map.picture} alt=${this.text("common.map")} @load=${this.pictureLoaded} />`;
        return html`<div class="part map look-plot">${content}</div>`;
    }

    /** Each room's name by its place on the map: its area's, on the largest of the area's parts only. */
    private roomNames(shape: MapShape): Map<string, string> {
        const names = new Map<string, string>();
        for (const { name, segments } of this.rooms) {
            const parts = shape.rooms.filter(({ id }) => segments.includes(id)).sort((a, b) => b.area - a.area);
            parts.forEach(({ id }, index) => names.set(id, index ? "" : name));
        }
        return names;
    }

    private drawing(shape: MapShape): TemplateResult | typeof nothing {
        const scale = Math.min((this.plot.width - 2 * MAP_AIR_PX) / shape.width, (this.plot.height - 2 * MAP_AIR_PX) / shape.height);
        if (scale <= 0) return nothing;
        const names = this.roomNames(shape);
        const labels = labelsOf(shape, names, scale, (name) => textWidth(name, `400 11px ${this.font}`));
        const out = isOut(this.vacuum()!.state);
        const at = ({ x, y }: { x: number; y: number }) => `left: ${x}px; top: ${y}px`;
        const place = ({ x, y }: { x: number; y: number }) => at({ x: x * scale, y: y * scale });
        // The largest first, so a small room's area to press lies over its neighbours.
        const rooms = [...shape.rooms].sort((a, b) => b.area - a.area);
        return html`<div class="drawing" style="width: ${shape.width * scale}px; height: ${shape.height * scale}px">
            <svg viewBox="0 0 ${shape.width} ${shape.height}">
                <path class="floor" d=${shape.floor}></path>
                <g>${rooms.map((room) => this.roomShape(room, scale))}</g>
                <path class="walls" d=${shape.walls}></path>
                ${out ? svg`<polyline class="track" points=${shape.track}></polyline>` : nothing}
            </svg>
            ${labels.map(
                (label) =>
                    html`<span class="label ${names.size && !names.has(label.id) ? "unlinked" : ""}" style=${at(label)}
                        >${label.name}</span
                    >`,
            )}
            ${shape.dock ? html`<span class="place dock" style=${place(shape.dock)}><ha-icon icon="mdi:flash"></ha-icon></span>` : nothing}
            ${
                out && shape.robot
                    ? html`<span class="place" style=${place(shape.robot)}><ha-icon icon=${DEFAULT_ICON}></ha-icon></span>`
                    : nothing
            }
        </div>`;
    }

    private roomShape(shape: MapShape["rooms"][number], scale: number): SVGTemplateResult {
        const room = this.rooms.find(({ segments }) => segments.includes(shape.id));
        const name = room?.name ?? shape.name;
        const label = [name, areaText(shape.area, this.hass!, this.language())].filter(Boolean).join(", ");
        const picks = room && this.picksRooms();
        const on = !!room && this.picked.includes(room.area);
        const finger = picks && shape.width * scale < FINGER_PX;
        return svg`<g
            class="room ${on ? "on" : ""}"
            role=${picks ? "button" : nothing}
            tabindex=${picks ? "0" : nothing}
            aria-pressed=${picks ? String(on) : nothing}
            aria-label=${picks ? label : nothing}
            @click=${picks ? () => this.pick(room.area) : undefined}
            @keydown=${
                picks
                    ? (event: KeyboardEvent) => {
                          if (event.key !== "Enter" && event.key !== " ") return;
                          event.preventDefault();
                          this.pick(room.area);
                      }
                    : undefined
            }
        >
            <title>${label}</title>
            <path d=${shape.path}></path>
            ${picks ? svg`<path class="press" d=${shape.press}></path>` : nothing}
            ${finger ? svg`<circle cx=${shape.x} cy=${shape.y} r=${FINGER_PX / 2 / scale}></circle>` : nothing}
        </g>`;
    }

    private roomPills(): TemplateResult {
        const held = isHeld(this.config!, this.layout);
        return html`<div class="part rooms look-pills ${held ? "look-scroll" : ""}" role="group">
            ${this.rooms.map(({ area, name }) => {
                const on = this.picked.includes(area);
                return html`<button
                    class="look-pill ${on ? "on" : ""}"
                    aria-pressed=${String(on)}
                    ?disabled=${!this.picksRooms()}
                    @click=${() => this.pick(area)}
                >
                    ${name}
                </button>`;
            })}
        </div>`;
    }

    private pick(area: string): void {
        this.picked = this.picked.includes(area) ? this.picked.filter((other) => other !== area) : [...this.picked, area];
    }

    /** One line: the rooms picked, how the cleaning is going, how to pick rooms, or the last cleaning. */
    private details(vacuum: HassEntity): TemplateResult {
        const text = this.detailsText(vacuum);
        return html`<div class="part details" title=${text || nothing}>${text}</div>`;
    }

    private detailsText(vacuum: HassEntity): string {
        if (this.isAway()) return this.text("details.away");
        if (this.picked.length) {
            const rooms = this.picked.map((area) => this.rooms.find((room) => room.area === area)!);
            const shapes = this.drawn()?.rooms.filter(({ id }) => rooms.some(({ segments }) => segments.includes(id))) ?? [];
            const names = rooms.map(({ name }) => name).join(", ");
            return shapes.length ? `${names} · ${this.areaOf(shapes.reduce((sum, { area }) => sum + area, 0))}` : names;
        }
        const current = (slot: "area" | "time") => {
            const entity = this.slotState(slot);
            return isOut(vacuum.state) && entity?.last_changed === this.past[slot] ? undefined : entity;
        };
        const area = squareMetresOf(current("area"));
        const minutes = minutesOf(current("time"));
        const numbers = [...(area ? [this.areaOf(area)] : []), ...(minutes ? [durationText(minutes, this.text)] : [])];
        if (isOut(vacuum.state)) {
            if (numbers.length || vacuum.state !== "cleaning") return numbers.join(" · ");
            return this.text("details.started", { when: this.when(Date.parse(vacuum.last_changed)) });
        }
        // Whether the rooms are linked is known once the registry has answered.
        const known = !!this.registry[vacuum.entity_id];
        if (known && this.can(FEATURE_CLEAN_AREA) && this.shows("rooms") && !this.rooms.length) return this.text("details.link_rooms");
        if (!this.lastClean) return "";
        if ("since" in this.lastClean) {
            const days = Math.floor((Date.now() - this.lastClean.since) / 86_400_000);
            // A day or less of history without a cleaning says nothing worth a line.
            return days >= 2 ? this.text("details.last_long_ago", { days: String(days) }) : "";
        }
        return [this.text("details.last", { when: this.when(this.lastClean.end, this.lastClean.dayOnly) }), ...numbers].join(" · ");
    }

    /** The suction as buttons when that is all there is and its words fit, otherwise every setting as a menu. */
    private settings(vacuum: HassEntity): TemplateResult | typeof nothing {
        const speeds = this.speeds();
        const selects = this.selects();
        const count = selects.length + (speeds.length ? 1 : 0);
        if (!count) return nothing;
        const room = this.width - 2 * (this.width < NARROW_PX ? 12 : 16) - 2 - 6;
        const share = (parts: number) => (room - 3 * (parts - 1)) / parts;
        const fan = this.chosen(vacuum.entity_id, String(vacuum.attributes.fan_speed ?? ""));
        if (!selects.length && speeds.length <= MOST_SPEED_BUTTONS) {
            const names = speeds.map((speed) => this.speedName(vacuum, speed));
            const widest = Math.max(...names.map((name) => textWidth(name, `500 12px ${this.font}`))) + SPEED_AIR_PX;
            if (widest <= share(speeds.length)) {
                const icons = widest + SPEED_ICON_PX <= share(speeds.length) ? speedIcons(speeds) : undefined;
                return html`<div
                    class="part tray"
                    style="--columns: ${speeds.length}"
                    role="group"
                    aria-label=${this.text("setting.suction")}
                >
                    ${speeds.map(
                        (speed, index) =>
                            html`<button
                                class="speed ${speed === fan ? "on" : ""}"
                                aria-pressed=${String(speed === fan)}
                                ?disabled=${this.isAway()}
                                @click=${() => this.setSpeed(speed)}
                            >
                                ${icons ? html`<ha-icon icon=${icons[index]}></ha-icon>` : nothing}${names[index]}
                            </button>`,
                    )}
                </div>`;
            }
        }
        const columns = share(count) >= MENU_PX ? count : Math.min(count, 2);
        return html`<div class="part tray ${columns < count ? "pairs" : ""}" style="--columns: ${columns}">
            ${
                speeds.length
                    ? this.menu(
                          this.text("setting.suction"),
                          speeds.map((speed) => ({ value: speed, label: this.speedName(vacuum, speed) })),
                          fan,
                          (speed) => this.setSpeed(speed),
                      )
                    : nothing
            }
            ${selects.map((entity) => {
                const kind = this.companions.settings[entity.entity_id];
                return this.menu(
                    kind ? this.text(`setting.${kind}`) : this.entityName(entity),
                    (entity.attributes.options as string[]).map((value) => ({ value, label: this.optionName(entity, value) })),
                    this.chosen(entity.entity_id, entity.state),
                    (option) => {
                        this.expect(entity.entity_id, option, entity.state);
                        this.perform(`${domain(entity.entity_id)}.select_option`, entity.entity_id, { option });
                    },
                );
            })}
        </div>`;
    }

    private menu(
        name: string,
        options: Array<{ value: string; label: string }>,
        chosen: string,
        choose: (value: string) => void,
    ): TemplateResult {
        const label = options.find(({ value }) => value === chosen)?.label ?? "–";
        return html`<label class="menu" title="${name}, ${label}">
            <span><small>${name}</small><b>${label}</b></span>
            <ha-icon icon="mdi:chevron-down"></ha-icon>
            <select
                aria-label=${name}
                ?disabled=${this.isAway()}
                @change=${(event: Event) => choose((event.currentTarget as HTMLSelectElement).value)}
            >
                ${options.map(({ value, label }) => html`<option value=${value} .selected=${value === chosen}>${label}</option>`)}
            </select>
        </label>`;
    }

    /** What a setting is, or what it was just set to, until the robot answers or takes too long to. */
    private chosen(entity: string, value: string): string {
        const pending = this.pending.get(entity);
        if (!pending) return value;
        if (pending.before === value && Date.now() < pending.until) return pending.value;
        this.pending.delete(entity);
        return value;
    }

    private expect(entity: string, value: string, before: string): void {
        this.pending.set(entity, { value, before, until: Date.now() + PENDING_MS });
        this.requestUpdate();
        setTimeout(() => this.requestUpdate(), PENDING_MS + 100);
    }

    private setSpeed(speed: string): void {
        const { entity_id, attributes } = this.vacuum()!;
        this.expect(entity_id, speed, String(attributes.fan_speed ?? ""));
        this.perform("vacuum.set_fan_speed", entity_id, { fan_speed: speed });
    }

    /** A speed in Home Assistant's words where it has them, else in the card's, else in the integration's own. */
    private speedName(vacuum: HassEntity, speed: string): string {
        const told = this.hass!.formatEntityAttributeValue?.(vacuum, "fan_speed", speed);
        if (told && told !== speed) return told;
        const key = speedKey(speed);
        return key ? this.text(key) : plainWord(speed);
    }

    private optionName(entity: HassEntity, option: string): string {
        const told = this.hass!.formatEntityState(entity, option);
        return told && told !== option ? told : plainWord(option);
    }

    /** The main button's words by what it does, and by what there is to clean. */
    private mainLabel(action: MainAction): string {
        if (action !== "start") return this.text(`action.${action}`);
        if (this.picked.length > 1) return this.text("action.clean_rooms", { count: String(this.picked.length) });
        return this.text(this.picked.length ? "action.clean_room" : this.rooms.length ? "action.clean_all" : "action.clean");
    }

    private buttons(): TemplateResult {
        const action = this.action();
        const state = this.vacuum()!.state;
        const label = this.mainLabel(action ?? "start");
        const round = (icon: string, key: string, press: () => void) =>
            html`<button class="round" title=${this.text(key)} aria-label=${this.text(key)} ?disabled=${this.isAway()} @click=${press}>
                <ha-icon icon=${icon}></ha-icon>
            </button>`;
        const { entity } = this.config!;
        const canDock = this.can(FEATURE_RETURN_HOME) && action !== "dock" && ["cleaning", "paused", "error", "idle"].includes(state);
        return html`<div class="part buttons">
            <button class="main" title=${label} ?disabled=${!action || this.isAway()} @click=${this.press}>
                <ha-icon icon=${MAIN_ICONS[action ?? "start"]}></ha-icon><span>${label}</span>
            </button>
            ${this.picked.length ? round("mdi:close", "action.clear", () => (this.picked = [])) : nothing}
            ${canDock ? round("mdi:home-import-outline", "action.dock", () => this.perform("vacuum.return_to_base", entity)) : nothing}
            ${
                this.can(FEATURE_LOCATE)
                    ? round("mdi:map-marker-radius-outline", "action.locate", () => this.perform("vacuum.locate", entity))
                    : nothing
            }
        </div>`;
    }

    private readonly press = (): void => {
        const { entity } = this.config!;
        const action = this.action();
        if (action === "start" && this.picked.length) {
            // They stay picked until the robot starts, or a second press meanwhile would clean the whole home.
            this.perform("vacuum.clean_area", entity, { cleaning_area_id: this.picked });
        } else if (action) {
            const services = { pause: "pause", stop: "stop", dock: "return_to_base", continue: "start", start: "start" };
            this.perform(`vacuum.${services[action]}`, entity);
        }
    };

    /** Through Home Assistant's own action handling, so a failure shows as its own notice. */
    private perform(action: string, entity: string, data?: Record<string, unknown>): void {
        const tap = { action: "perform-action", perform_action: action, target: { entity_id: entity }, data };
        this.dispatchEvent(
            new CustomEvent("hass-action", {
                detail: { config: { entity, tap_action: tap }, action: "tap" },
                bubbles: true,
                composed: true,
            }),
        );
    }

    // ---- The line and the whole card it opens ----

    /** One row: the disc, the name over the state, what is wrong as one mark, and the main button. A press opens the rest. */
    private lineLayout(vacuum: HassEntity): TemplateResult {
        const state = this.stateParts(vacuum).join(" · ");
        const nameless = !!this.config!.name && !this.config!.name.trim();
        const title = nameless ? state : this.name();
        const whole = nameless ? state : `${title}, ${state}`;
        const action = this.action();
        const label = this.mainLabel(action ?? "start");
        return html`<button class="cover" aria-haspopup="dialog" aria-label=${whole} title=${whole} @click=${this.openWhole}></button>
            ${this.disc(vacuum)}
            <div class="texts ${this.tone()}">
                <b class=${nameless ? "toned" : ""}>${title}</b>${nameless ? nothing : html`<span class="state">${state}</span>`}
            </div>
            ${this.marks(0)}
            <button class="round" title=${label} aria-label=${label} ?disabled=${!action || this.isAway()} @click=${this.press}>
                <ha-icon icon=${MAIN_ICONS[action ?? "start"]}></ha-icon>
            </button>
            <dialog class="look-dialog" @click=${this.dialogClicked} @close=${this.dialogClosed} @hass-action=${this.innerActed}></dialog>`;
    }

    private readonly openWhole = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>(".look-dialog");
        if (!dialog || dialog.open || !this.config) return;
        const inner = document.createElement("vacuum-status-card") as VacuumStatusCard;
        inner.toggleAttribute("in-dialog", true);
        inner.setConfig(
            Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key))) as VacuumStatusCardConfig,
        );
        inner.hass = this.hass;
        this.inner = inner;
        dialog.replaceChildren(inner);
        dialog.showModal();
        this.place();
        this.dialogResizes?.observe(dialog);
        window.addEventListener("resize", this.place);
        window.addEventListener("scroll", this.place, true);
        void inner.updateComplete.then(this.place);
    };

    /** Over the card, where it stays through scrolls and resizes. */
    private readonly place = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]");
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (dialog && card) placeDialog(dialog, card);
    };

    private readonly dialogResizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(this.place);

    private stopFollowing(): void {
        this.dialogResizes?.disconnect();
        window.removeEventListener("resize", this.place);
        window.removeEventListener("scroll", this.place, true);
    }

    private readonly dialogClosed = (): void => {
        this.stopFollowing();
        this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
        this.inner = undefined;
        this.renderRoot.querySelector<HTMLElement>(".cover")?.focus();
    };

    /** A tap on the backdrop, outside the dialog's box, closes it. */
    private readonly dialogClicked = (event: MouseEvent): void => {
        const dialog = event.currentTarget as HTMLDialogElement;
        const box = dialog.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (event.target === dialog && outside) dialog.close();
    };

    /** What the whole card opens, such as the robot's own dialog, takes the place of this one. What it tells the robot doesn't. */
    private readonly innerActed = (event: CustomEvent<{ config: { tap_action?: { action?: string } } }>): void => {
        if (event.detail.config.tap_action?.action !== "perform-action") {
            (event.currentTarget as HTMLDialogElement).close();
        }
    };

    // ---- Texts ----

    private name(): string {
        const entity = this.vacuum();
        const deviceId = this.hass?.entities?.[this.config!.entity]?.device_id;
        const device = deviceId ? this.hass?.devices?.[deviceId] : undefined;
        return (
            this.config?.name?.trim() ||
            device?.name_by_user ||
            device?.name ||
            (entity && this.hass?.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }])) ||
            String(entity?.attributes.friendly_name ?? this.config!.entity)
        );
    }

    /** An entity's own name, without its device's. */
    private entityName(entity: HassEntity): string {
        return this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || String(entity.attributes.friendly_name ?? entity.entity_id);
    }

    private areaOf(squareMetres: number): string {
        return areaText(squareMetres, this.hass!, this.language());
    }

    private when(time: number, dayOnly = false): string {
        return whenText(time, dayOnly, this.hass!, this.language(), this.text);
    }

    /** A text in the viewer's language, with each `{name}` in it replaced, so a translation can put the value where it reads right. */
    private readonly text = (key: string, values: Record<string, string> = {}): string =>
        translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [lookHeader, lookPlot, lookPills, lookScroll, lookMessage, lookDialog, fadeStyles, styles];
    }
}

function findNothing(): Companions {
    return { slots: {}, selects: [], consumables: [], problems: [], settings: {}, parts: {}, kinds: {}, resets: {} };
}

declare global {
    interface HTMLElementTagNameMap {
        "vacuum-status-card": VacuumStatusCard;
    }
}
