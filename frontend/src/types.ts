import type { SizeConfig } from "./list-size";

/** A stored night, as the integration's `resmed_myair_sleep/nights` command returns it. Every field but the date is optional. */
export interface Night {
    date: string;
    start?: string;
    end?: string;
    usage_minutes?: number;
    ahi?: number;
    leak?: number;
    mask_pairs?: number;
    score?: number;
    usage_score?: number;
    ahi_score?: number;
    mask_score?: number;
    leak_score?: number;
    temperature?: number;
    temperature_min?: number;
    temperature_max?: number;
    humidity?: number;
    humidity_min?: number;
    humidity_max?: number;
}

export type View = "last_night" | "nights" | "room";
export type Layout = "full" | "line";
export type MetricsLayout = "chooser" | "charts";
export type RoomChart = "scatter" | "bins";
export type Metric = "ahi" | "usage" | "leak" | "score";
export type Room = "temperature" | "humidity";

export const VIEWS: View[] = ["last_night", "nights", "room"];
export const LAYOUTS: Layout[] = ["full", "line"];
export const METRICS_LAYOUTS: MetricsLayout[] = ["chooser", "charts"];
export const ROOM_CHARTS: RoomChart[] = ["bins", "scatter"];
export const METRICS: Metric[] = ["ahi", "usage", "leak", "score"];
export const ROOMS: Room[] = ["temperature", "humidity"];
export const LINES: (Room | "none")[] = ["none", ...ROOMS];

export interface Limits {
    /** A night's AHI is good below this. */
    ahi_limit: number;
    /** A night's mask leak is good below this, in L/min. */
    leak_limit: number;
    /** A night's usage is good from this many hours up. */
    usage_hours: number;
}

/** The icon before the title, unless the configuration has another or an empty one for none. */
export const DEFAULT_ICON = "mdi:weather-night";

export interface SleepCardConfig extends SizeConfig, Partial<Limits> {
    type: string;
    /** Any of the machine's sensors. */
    entity?: string;
    view?: View;
    /** Last night as the whole card or as one row. The other views have no line. */
    layout?: Layout;
    title?: string | null;
    /** Left out, a moon. Empty is none. */
    icon?: string;
    /** Whether last night's icon has the score's colour. It does unless set to false. */
    icon_color?: boolean;
    /** Arrows that step last night to earlier nights. */
    night_arrows?: boolean;
    /** The figures the nights view has, all of them when left out. */
    metrics?: Metric[];
    /** Several figures one at a time, or all of them as small charts. */
    metrics_layout?: MetricsLayout;
    /** The figure shown first. */
    metric?: Metric;
    /** The figures shown as a calendar instead of bars. */
    calendars?: Metric[];
    /** The room's value drawn over the bars, or none. */
    room_line?: Room | "none";
    room_chart?: RoomChart;
    /** The values the room view has, both when left out. */
    rooms?: Room[];
    /** The room's value shown first. */
    room?: Room;
    /** How far back the charts reach. */
    days?: number;
    /** How far back the calendar reaches. */
    calendar_days?: number;
}

export const DEFAULT_DAYS = 90;
export const DEFAULT_CALENDAR_DAYS = 360;

export function iconOf(config: Pick<SleepCardConfig, "icon">): string {
    return String(config.icon ?? DEFAULT_ICON).trim();
}

/** Whether the card's icon takes a colour, which only last night has, from its score. The line's disc is the score itself. */
export function colorsIcon(config: SleepCardConfig): boolean {
    return (config.view ?? "last_night") === "last_night" && !isLine(config) && iconOf(config) !== "";
}

/** The figures shown, in the card's own order. */
export function metricsOf(config: Pick<SleepCardConfig, "metrics">): Metric[] {
    return METRICS.filter((metric) => config.metrics?.includes(metric) ?? true);
}

/** The room's values shown, in the card's own order. */
export function roomsOf(config: Pick<SleepCardConfig, "rooms">): Room[] {
    return ROOMS.filter((room) => config.rooms?.includes(room) ?? true);
}

/** Whether the nights are drawn as small charts, which takes two figures or more. */
export function asCharts(config: SleepCardConfig): boolean {
    return config.metrics_layout === "charts" && metricsOf(config).length > 1;
}

/** Whether a figure can be shown as a calendar: in the nights view, one figure at a time. */
export function hasCalendar(config: SleepCardConfig): boolean {
    return config.view === "nights" && !asCharts(config) && metricsOf(config).some((metric) => config.calendars?.includes(metric));
}

/** Whether a figure can be shown as bars over its whole room. */
export function hasBars(config: SleepCardConfig): boolean {
    return config.view === "nights" && !asCharts(config) && metricsOf(config).some((metric) => !config.calendars?.includes(metric));
}

/** Whether the card is one row, which only last night can be. */
export function isLine(config: SleepCardConfig): boolean {
    return config.layout === "line" && (config.view ?? "last_night") === "last_night";
}
