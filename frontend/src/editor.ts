/**
 * The card's visual editor, in the card's own order: the view and its layout, the title and the icon, the machine, what
 * the view shows, the list's height and the limits behind the colours. A setting the chosen view has no
 * use for is hidden and stays in the configuration. The card's height is set in YAML only.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { DEFAULT_LIMITS } from "./data";
import { Typing, dropdown, helperOf, layoutField, listRowsField, typedOnly } from "./editor-parts";
import type { Text } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { heightStyle } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import {
    DEFAULT_CALENDAR_DAYS,
    DEFAULT_DAYS,
    DEFAULT_ICON,
    LAYOUTS,
    LINES,
    METRICS,
    METRICS_LAYOUTS,
    ROOMS,
    ROOM_CHARTS,
    VIEWS,
    asCharts,
    colorsIcon,
    hasBars,
    hasCalendar,
    isLine,
    metricsOf,
    roomsOf,
} from "./types";
import type { Metric, Room, SleepCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

type FormData = Record<string, unknown>;

/** The defaults shown in the form, and left out of the configuration it writes. */
const DEFAULTS: Partial<SleepCardConfig> = {
    view: "last_night",
    layout: "full",
    icon: DEFAULT_ICON,
    icon_color: true,
    night_arrows: false,
    metrics_layout: "chooser",
    room_chart: "bins",
    room_line: "temperature",
    days: DEFAULT_DAYS,
    calendar_days: DEFAULT_CALENDAR_DAYS,
    ...DEFAULT_LIMITS,
};

/** A figure's own field for bars or a calendar, as the form has it. */
const SHOWN_AS = "shown_as_";

/** The integration's sensors, AHI first, as any of a machine's sensors finds its nights. */
export function cardEntities(hass: HomeAssistant): string[] {
    return Object.values(hass.entities ?? {})
        .filter(
            (entry) => entry?.platform === "resmed_myair_sleep" && entry.entity_id.startsWith("sensor.") && hass.states[entry.entity_id],
        )
        .sort((a, b) => Number(b?.translation_key === "ahi") - Number(a?.translation_key === "ahi"))
        .map((entry) => entry?.entity_id ?? "");
}

/** The configuration as the form's data: the defaults in force shown, the figures ticked, and each one's bars or calendar. */
export function formData(config: SleepCardConfig): FormData {
    const metrics = metricsOf(config);
    const rooms = roomsOf(config);
    return {
        ...DEFAULTS,
        ...config,
        metrics,
        rooms,
        metric: config.metric && metrics.includes(config.metric) ? config.metric : metrics[0],
        room: config.room && rooms.includes(config.room) ? config.room : rooms[0],
        ...Object.fromEntries(METRICS.map((metric) => [`${SHOWN_AS}${metric}`, config.calendars?.includes(metric) ? "calendar" : "bars"])),
    };
}

/**
 * The form's data as the configuration, with the defaults and empty fields left out, so it stays as short as one written
 * by hand. Unticking the last figure leaves the ticks as they were, as a card shows at least one.
 */
export function configFromForm(data: FormData, before: SleepCardConfig): SleepCardConfig {
    const config: FormData = Object.fromEntries(Object.entries(data).filter(([key]) => !key.startsWith(SHOWN_AS)));
    const ticked = <T extends string>(key: string, all: T[], shown: T[]): T[] => {
        const picked = all.filter((item) => (config[key] as T[] | undefined)?.includes(item));
        const kept = picked.length ? picked : shown;
        if (kept.length === all.length) {
            delete config[key];
        } else {
            config[key] = kept;
        }
        return kept;
    };
    const metrics = ticked<Metric>("metrics", METRICS, metricsOf(before));
    const rooms = ticked<Room>("rooms", ROOMS, roomsOf(before));
    if (config.metric === metrics[0] || !metrics.includes(config.metric as Metric)) {
        delete config.metric;
    }
    if (config.room === rooms[0] || !rooms.includes(config.room as Room)) {
        delete config.room;
    }
    const calendars = METRICS.filter((metric) => data[`${SHOWN_AS}${metric}`] === "calendar");
    if (calendars.length) {
        config.calendars = calendars;
    } else {
        delete config.calendars;
    }
    // An emptied icon is none, as one left out is the default.
    config.icon ??= "";
    for (const [key, value] of Object.entries(DEFAULTS)) {
        if (config[key] === value) {
            delete config[key];
        }
    }
    for (const [key, value] of Object.entries(config)) {
        // A cleared title is unset, which brings the default back. A space is kept, as it is the way to have none.
        if (value === undefined || value === null || (value === "" && key !== "icon")) {
            delete config[key];
        }
    }
    return config as unknown as SleepCardConfig;
}

/** A list of ticks for the figures or the room's values. */
function ticks(name: string, values: string[], label: (value: string) => string): FormData {
    return {
        name,
        selector: { select: { multiple: true, mode: "list", options: values.map((value) => ({ value, label: label(value) })) } },
    };
}

/** What the chosen view shows, in the card's order. */
function viewSchema(config: SleepCardConfig, text: Text): FormData[] {
    const days = (name: string) => ({
        name,
        selector: { number: { min: 7, max: 3650, mode: "box", unit_of_measurement: text("editor.days_unit") } },
    });
    if (config.view === "nights") {
        const metrics = metricsOf(config);
        const several = metrics.length > 1;
        const charts = asCharts(config);
        return [
            ticks("metrics", METRICS, (metric) => text(`metric.${metric}`)),
            ...(several ? [dropdown("metrics_layout", METRICS_LAYOUTS, text)] : []),
            ...(several && !charts ? [dropdown("metric", metrics, text)] : []),
            ...(charts
                ? []
                : metrics.map((metric) => ({
                      name: `${SHOWN_AS}${metric}`,
                      required: true,
                      selector: {
                          select: {
                              mode: "dropdown",
                              options: ["bars", "calendar"].map((value) => ({ value, label: text(`editor.shown_as_${value}`) })),
                          },
                      },
                  }))),
            ...(hasBars(config) ? [dropdown("room_line", LINES, text)] : []),
            ...(charts || hasBars(config) ? [days("days")] : []),
            ...(hasCalendar(config) ? [days("calendar_days")] : []),
        ];
    }
    if (config.view === "room") {
        return [
            dropdown("room_chart", ROOM_CHARTS, text),
            ticks("rooms", ROOMS, (room) => text(`room.${room}`)),
            ...(roomsOf(config).length > 1 ? [dropdown("room", ROOMS, text)] : []),
            days("days"),
        ];
    }
    return isLine(config) ? [] : [{ name: "night_arrows", selector: { boolean: {} } }];
}

export function schema(config: SleepCardConfig, text: Text): FormData[] {
    const number = (name: string, step: number) => ({ name, selector: { number: { min: step, step, mode: "box" } } });
    const lastNight = (config.view ?? "last_night") === "last_night";
    const list = hasCalendar(config) || (config.view === "room" && config.room_chart !== "scatter");
    return [
        dropdown("view", VIEWS, text),
        ...(lastNight ? [layoutField(LAYOUTS, text)] : []),
        { name: "title", selector: { text: {} } },
        // The line's disc holds the score.
        ...(isLine(config) ? [] : [{ name: "icon", selector: { icon: {} } }]),
        ...(colorsIcon(config) ? [{ name: "icon_color", selector: { boolean: {} } }] : []),
        { name: "entity", required: true, selector: { entity: { filter: [{ integration: "resmed_myair_sleep" }] } } },
        ...viewSchema(config, text),
        ...(list ? listRowsField(heightStyle(config, "grid") !== "") : []),
        {
            name: "limits",
            type: "expandable",
            flatten: true,
            schema: [number("ahi_limit", 0.5), number("leak_limit", 1), number("usage_hours", 0.5)],
        },
    ];
}

export class ResmedMyairSleepCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: SleepCardConfig = { type: "custom:resmed-myair-sleep-card" };
    private readonly typing = new Typing(this, () => this.send());

    public setConfig(config: SleepCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        const text = (key: string) => this.text(key);
        return html`
            <ha-form
                .hass=${this.hass}
                .data=${formData(this.config)}
                .schema=${schema(this.config, text)}
                .computeLabel=${(entry: SchemaEntry) => this.label(entry.name)}
                .computeHelper=${(entry: SchemaEntry) => helperOf(text, entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
    }

    private label(name: string): string {
        if (name.startsWith(SHOWN_AS)) {
            return this.text("editor.shown_as").replace("{name}", this.text(`metric.${name.slice(SHOWN_AS.length)}`));
        }
        return this.text(name === "list_rows" && hasCalendar(this.config) ? "editor.list_rows_calendar" : `editor.${name}`);
    }

    private valueChanged(event: CustomEvent<{ value: FormData }>): void {
        event.stopPropagation();
        const config = configFromForm(event.detail.value, this.config);
        const typed = typedOnly(config, this.config, ["title", "days", "calendar_days"]);
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

if (!customElements.get("resmed-myair-sleep-card-editor")) {
    customElements.define("resmed-myair-sleep-card-editor", ResmedMyairSleepCardEditor);
}

declare global {
    interface HTMLElementTagNameMap {
        "resmed-myair-sleep-card-editor": ResmedMyairSleepCardEditor;
    }
}
