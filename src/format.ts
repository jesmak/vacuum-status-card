/** Numbers, durations and days as the viewer reads them. */
import type { HomeAssistant } from "./hass";

/** A text of the card's own by its key, with its values filled in. */
export type Text = (key: string, values?: Record<string, string>) => string;

const formats = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();

/** A formatter made once and kept, as making one costs far more than using it. */
function kept<T extends Intl.DateTimeFormat | Intl.NumberFormat>(key: string, make: () => T): T {
    let format = formats.get(key) as T | undefined;
    if (!format) {
        format = make();
        formats.set(key, format);
    }
    return format;
}

function dateFormat(language: string | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    return kept(`date ${language} ${JSON.stringify(options)}`, () => new Intl.DateTimeFormat(language, options));
}

function numberFormat(language: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
    return kept(`number ${language} ${JSON.stringify(options)}`, () => new Intl.NumberFormat(language, options));
}

/** "46 %" in Finnish, "46%" in English. */
export function percentText(value: number, language: string): string {
    return numberFormat(language, { style: "percent", maximumFractionDigits: 0 }).format(value / 100);
}

const SQUARE_FEET = 10.7639;

/** An area given in square metres, in the unit system's own unit: square feet in the US, square metres elsewhere. */
export function areaText(squareMetres: number, hass: HomeAssistant, language: string): string {
    const feet = hass.config?.unit_system?.area === "ft²";
    const value = numberFormat(language, { maximumFractionDigits: 0 }).format(feet ? squareMetres * SQUARE_FEET : squareMetres);
    return `${value}\u00a0${feet ? "ft²" : "m²"}`;
}

export function durationText(minutes: number, text: Text): string {
    const total = Math.round(minutes);
    return total < 60
        ? text("duration.minutes", { minutes: String(total) })
        : text("duration.hours", { hours: String(Math.floor(total / 60)), minutes: String(total % 60) });
}

/**
 * When something happened: today and yesterday by those words, with the time when it is known, and any earlier day as its
 * date alone.
 */
export function whenText(time: number, dayOnly: boolean, hass: HomeAssistant, language: string, text: Text): string {
    const timeZone = hass.locale?.time_zone === "server" ? hass.config?.time_zone : undefined;
    // The calendar day as a number, so "yesterday" holds on the 23- and 25-hour days of the clock changes too.
    const dayNumber = (value: number) => {
        const parts = dateFormat("en", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(value);
        const part = (type: string) => Number(parts.find((entry) => entry.type === type)?.value);
        return Date.UTC(part("year"), part("month") - 1, part("day")) / 86_400_000;
    };
    const daysAgo = dayNumber(Date.now()) - dayNumber(time);
    if (daysAgo > 1) {
        return dateFormat(language, { timeZone, day: "numeric", month: "numeric" }).format(time);
    }
    const day = text(daysAgo === 1 ? "when.yesterday" : "when.today");
    return dayOnly ? day : text("when.format", { day, time: text("when.time", { clock: clockText(time, timeZone, hass, language) }) });
}

function clockText(time: number, timeZone: string | undefined, hass: HomeAssistant, language: string): string {
    // "system" follows the browser's own locale, as Home Assistant itself does, not the language Home Assistant is in.
    const format = hass.locale?.time_format;
    const hour12 =
        format === "12"
            ? true
            : format === "24"
              ? false
              : format === "system"
                ? dateFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12
                : undefined;
    return dateFormat(language, { timeZone, hour: "numeric", minute: "2-digit", hour12 }).format(time);
}

let canvas: CanvasRenderingContext2D | null | undefined;

/** A text's width in pixels in a font, as `"500 12px Roboto"`. Without a canvas, as in the tests, a guess from its length. */
export function textWidth(text: string, font: string): number {
    canvas ??= document.createElement("canvas").getContext("2d");
    if (!canvas?.measureText) {
        return text.length * parseFloat(/([\d.]+)px/.exec(font)?.[1] ?? "12") * 0.55;
    }
    canvas.font = font;
    return canvas.measureText(text).width;
}
