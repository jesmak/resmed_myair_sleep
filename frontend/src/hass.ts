/** The little of Home Assistant a card needs, so the unmaintained custom-card-helpers isn't a dependency. */

interface HassEntity {
    entity_id: string;
    state: string;
    last_changed: string;
    last_updated?: string;
    attributes: Record<string, unknown>;
}

/** An entity's entry in the frontend's registry, which leaves out a disabled one. */
interface EntityRegistryEntry {
    entity_id: string;
    device_id?: string | null;
    platform: string;
    translation_key?: string | null;
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    entities?: Record<string, EntityRegistryEntry | undefined>;
    callWS?<T>(message: Record<string, unknown>): Promise<T>;
    language?: string;
    /** The user's profile settings: `number_format` is "language", "system", "comma_decimal", "decimal_comma", "space_comma", "quote_decimal" or "none". */
    locale?: {
        language?: string;
        number_format?: string;
        time_zone?: "local" | "server";
        time_format?: "language" | "system" | "12" | "24";
    };
    config?: { time_zone?: string };
}

/** A tap, hold or double tap action, which Home Assistant's own handler reads. */
export interface ActionConfig {
    action: string;
    [key: string]: unknown;
}
