/** The little of Home Assistant a card needs, so the unmaintained custom-card-helpers isn't a dependency. */

export interface HassEntity {
    entity_id: string;
    state: string;
    last_changed: string;
    attributes: Record<string, unknown>;
}

/** An entity as the frontend's registry hands it to cards: enough to find a device's other entities and what they are. */
export interface EntityRegistryEntry {
    entity_id: string;
    name?: string | null;
    device_id?: string | null;
    platform?: string;
    translation_key?: string;
    hidden?: boolean;
}

export interface DeviceRegistryEntry {
    id: string;
    name?: string | null;
    name_by_user?: string | null;
    identifiers?: Array<[string, string]>;
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    /** Empty for a moment while the page loads: the frontend fetches the registries separately from the states. */
    entities?: Record<string, EntityRegistryEntry | undefined>;
    devices?: Record<string, DeviceRegistryEntry | undefined>;
    areas?: Record<string, { area_id: string; name: string } | undefined>;
    language?: string;
    /**
     * `time_zone` is the user's choice between the browser's zone and the server's, `time_format` their choice of a 12- or
     * 24-hour clock, or the language's own, or the system's.
     */
    locale?: { language?: string; time_zone?: "local" | "server"; time_format?: "language" | "system" | "12" | "24" };
    config?: { time_zone?: string; unit_system?: { area?: string } };
    /** A state in the user's language and number format, with its unit, or another state of the same entity. */
    formatEntityState: (entity: HassEntity, state?: string) => string;
    /** An attribute's value in the user's language, such as a fan speed. */
    formatEntityAttributeValue?: (entity: HassEntity, attribute: string, value?: unknown) => string;
    /** An entity's name as Home Assistant composes it from the parts given. Older frontends don't have it. */
    formatEntityName?: (entity: HassEntity, parts: Array<{ type: "entity" | "device" | "area" | "floor" }>) => string;
    /** A text from Home Assistant's translations by its key, or "" when there is none. */
    localize: (key: string) => string;
    callWS: <T>(message: Record<string, unknown>) => Promise<T>;
    callService: (
        domain: string,
        service: string,
        data?: Record<string, unknown>,
        target?: { entity_id: string | string[] },
    ) => Promise<unknown>;
}

export interface ActionConfig {
    action: string;
    [key: string]: unknown;
}

export interface LovelaceCardConfig {
    type: string;
    [key: string]: unknown;
}
