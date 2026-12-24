/** What the card makes of the robot's states: which button leads, what is wrong, and when it last cleaned. */
import { NO_ERROR, isEmpty } from "./words";
import { FEATURE_PAUSE, FEATURE_RETURN_HOME, FEATURE_START, FEATURE_STOP } from "./const";
import type { Companions, PartKind, ProblemKind } from "./companions";
import type { HassEntity, HomeAssistant } from "./hass";
import type { Text } from "./format";

export type MainAction = "pause" | "stop" | "dock" | "continue" | "start";

/** Whether the robot is out on a cleaning, or on its way to or from one. */
export function isOut(state: string): boolean {
    return ["cleaning", "paused", "returning", "error"].includes(state);
}

/** Whether the robot is on the move, so its map changes. */
export function isMoving(state: string): boolean {
    return state === "cleaning" || state === "returning";
}

/**
 * The big button: pause while the robot moves, or what it can do instead, continue what was interrupted, otherwise
 * start. Undefined when the robot can do none of what its state calls for.
 */
export function mainAction(state: string, features: number): MainAction | undefined {
    if (isMoving(state)) {
        if (features & FEATURE_PAUSE) return "pause";
        if (features & FEATURE_STOP) return "stop";
        return state === "cleaning" && features & FEATURE_RETURN_HOME ? "dock" : undefined;
    }
    if (!(features & FEATURE_START)) return undefined;
    return isOut(state) ? "continue" : "start";
}

export function numberOf(entity: HassEntity | undefined): number | null {
    if (!entity || isEmpty(entity.state)) {
        return null;
    }
    const value = Number(entity.state);
    return Number.isFinite(value) ? value : null;
}

/** A sensor's value in the unit the factors lead to, by the sensor's own unit. Null in a unit they don't have. */
function converted(entity: HassEntity | undefined, factors: Record<string, number>, usual: string): number | null {
    const value = numberOf(entity);
    const factor = factors[String(entity?.attributes.unit_of_measurement ?? usual)];
    return value === null || factor === undefined ? null : value * factor;
}

/** A duration sensor's value in minutes. */
export function minutesOf(entity: HassEntity | undefined): number | null {
    return converted(entity, { s: 1 / 60, min: 1, h: 60, d: 1440 }, "min");
}

/** An area sensor's value in square metres. */
export function squareMetresOf(entity: HassEntity | undefined): number | null {
    return converted(entity, { "cm²": 0.0001, "m²": 1, "in²": 0.00064516, "ft²": 0.09290304, "yd²": 0.83612736 }, "m²");
}

/** The last cleaning: when it ended, or only its day, or how far back there is no cleaning. */
export type LastClean = { end: number; dayOnly: boolean } | { since: number };

/** The end of the last cleaning in the robot's history (oldest first), or how far back the history goes without one. */
export function lastCleanInHistory(rows: Array<{ s: string; lu: number; lc?: number }>): LastClean | undefined {
    for (let index = rows.length - 1; index > 0; index--) {
        if (rows[index - 1].s === "cleaning" && rows[index].s !== "cleaning") {
            return { end: (rows[index].lc ?? rows[index].lu) * 1000, dayOnly: false };
        }
    }
    return rows.length ? { since: rows[0].lu * 1000 } : undefined;
}

/** The last day the robot's count of cleanings grew, from the count's daily statistics (oldest first). */
export function lastCleanInStatistics(days: Array<{ start: number; change?: number | null }>): LastClean | undefined {
    const last = days.filter((day) => (day.change ?? 0) > 0).at(-1);
    return last && { end: last.start, dayOnly: true };
}

/** Something wrong with the robot or its dock, or a part to change, as the card shows it. */
export interface Notice {
    /** Tells one notice from another. */
    id: string;
    level: "error" | "warning";
    icon: string;
    label: string;
    text: string;
    /** The button that tells the robot the part was changed or cleaned, and what it says. */
    reset?: { entity: string; label: string };
}

/** What a dock error is of the problems its own sensors tell of, so the same trouble isn't told twice. */
const DOCK_PROBLEMS: Record<string, ProblemKind> = { water_empty: "clean_water", waste_water_tank_full: "dirty_water" };

/** What a dock's status says while all is well with it, as Valetudo's does. */
const DOCK_STATES = ["idle", "pause", "emptying", "cleaning", "drying"];

/** The states in which a sensor of a dock's tank or bag tells of a problem, as Valetudo's do. */
const TANK_PROBLEMS = ["empty", "full", "missing"];

const PROBLEM_ICONS: Record<ProblemKind, string> = {
    clean_water: "mdi:water-alert-outline",
    dirty_water: "mdi:water-alert",
    detergent: "mdi:bottle-tonic-outline",
    dustbin: "mdi:delete-alert-outline",
    dust_bag: "mdi:delete-alert-outline",
    other: "mdi:alert-outline",
};

const PART_ICONS: Record<PartKind, string> = {
    main_brush: "mdi:broom",
    side_brush: "mdi:broom",
    filter: "mdi:air-filter",
    sensors: "mdi:broom",
    mop: "mdi:square-rounded-outline",
    dust_bag: "mdi:delete-alert-outline",
    other: "mdi:wrench-outline",
};

/** An error as a person reads it: the description its sensor gives, or its state in the user's language. */
function errorText(entity: HassEntity, hass: HomeAssistant): string {
    const description = entity.attributes.description;
    const text = typeof description === "string" && description ? description : hass.formatEntityState(entity);
    return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

function isError(entity: HassEntity | undefined): entity is HassEntity {
    return !!entity && !isEmpty(entity.state) && !NO_ERROR.has(entity.state.toLowerCase());
}

/** What is wrong, the errors first. `name` gives an entity's own name, for a sensor the card has no words for. */
export function noticesOf(
    hass: HomeAssistant,
    vacuum: HassEntity,
    companions: Companions,
    name: (entity: HassEntity) => string,
    text: Text,
): Notice[] {
    const notices: Notice[] = [];
    const slot = (key: "error" | "dock_error") => hass.states[companions.slots[key] ?? ""];

    const error = slot("error");
    if (vacuum.state === "error" || isError(error)) {
        notices.push({
            id: "error",
            level: "error",
            icon: "mdi:alert-circle-outline",
            label: text("notice.error"),
            text: isError(error) ? errorText(error, hass) : text("notice.error_text"),
        });
    }

    const problems = companions.problems.flatMap((id): Notice[] => {
        const entity = hass.states[id];
        const kind = companions.kinds[id] ?? "other";
        if (!entity || !(entity.state === "on" || TANK_PROBLEMS.includes(entity.state))) return [];
        const missing = entity.state === "missing";
        const label = kind === "other" ? name(entity) : text(missing ? `problem.${kind}_missing` : `problem.${kind}`);
        const say = kind === "other" ? "problem.other_text" : missing ? "problem.missing_text" : `problem.${kind}_text`;
        return [{ id, level: "warning", icon: PROBLEM_ICONS[kind], label, text: text(say) }];
    });

    const dock = slot("dock_error");
    if (isError(dock) && !DOCK_STATES.includes(dock.state)) {
        const same = DOCK_PROBLEMS[dock.state];
        const told = same && companions.problems.some((id) => companions.kinds[id] === same && hass.states[id]?.state === "on");
        if (!told) {
            notices.push({
                id: "dock_error",
                level: "error",
                icon: "mdi:home-alert-outline",
                label: text("notice.dock_error"),
                text: dock.state === "error" ? text("notice.dock_error_text") : errorText(dock, hass),
            });
        }
    }
    notices.push(...problems);

    for (const id of companions.consumables) {
        const entity = hass.states[id];
        const left = numberOf(entity);
        if (!entity || left === null || left > 0) continue;
        const kind = companions.parts[id] ?? "other";
        const cleaned = kind === "sensors";
        const reset = companions.resets[id];
        notices.push({
            id,
            level: "warning",
            icon: PART_ICONS[kind],
            label: kind === "other" ? name(entity) : text(`part.${kind}`),
            text: text(cleaned ? "part.sensors_text" : kind === "other" ? "part.other_text" : "part.text"),
            reset:
                reset && hass.states[reset]
                    ? { entity: reset, label: text(cleaned ? "part.cleaned" : kind === "other" ? "part.done" : "part.changed") }
                    : undefined,
        });
    }
    return notices;
}
