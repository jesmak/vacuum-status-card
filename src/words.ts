// The words integrations use for having nothing to say, and for a fan speed.

/** A sensor's way of saying it has nothing. */
const EMPTY = new Set(["", "unknown", "unavailable", "none", "null"]);

export function isEmpty(state: string): boolean {
    return EMPTY.has(state.toLowerCase());
}

/** An error sensor's way of saying all is well: Valetudo's words, Roborock's dock's, and Ecovacs's code. */
export const NO_ERROR = new Set(["no error", "no_error", "ok", "0"]);

/** The speeds the card has words of its own for, where Home Assistant has no translation of an integration's. */
const SPEEDS = [
    "off",
    "min",
    "low",
    "medium",
    "high",
    "max",
    "turbo",
    "quiet",
    "silent",
    "gentle",
    "standard",
    "normal",
    "balanced",
    "strong",
    "auto",
    "eco",
];

/** The key of a speed's own text, or undefined for one the card doesn't know. */
export function speedKey(speed: string): string | undefined {
    const word = speed.trim().toLowerCase();
    return SPEEDS.includes(word) ? `speed.${word}` : undefined;
}

/** An integration's own word as a person reads it: "max_plus" as "Max plus". */
export function plainWord(word: string): string {
    const text = word.replace(/_/g, " ").trim();
    return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/** The speeds from the lowest up, as integrations list them, but with off, which some list last, before them all. */
export function offFirst(speeds: string[]): string[] {
    const isOff = (speed: string) => speed.toLowerCase() === "off";
    return [...speeds.filter(isOff), ...speeds.filter((speed) => !isOff(speed))];
}

const SPEED_ICONS = ["mdi:fan-speed-1", "mdi:fan-speed-2", "mdi:fan-speed-3", "mdi:fan"];

/** An icon for each speed, the ones that spin from the lowest up, as integrations list them. */
export function speedIcons(speeds: string[]): string[] {
    let place = 0;
    return speeds.map((speed) => {
        if (speed.toLowerCase() === "off") return "mdi:fan-off";
        if (speed.toLowerCase() === "auto") return "mdi:fan-auto";
        return SPEED_ICONS[Math.min(place++, SPEED_ICONS.length - 1)];
    });
}
