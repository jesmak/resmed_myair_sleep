/**
 * The card's height in a sections view's rows, from its configuration and never its width. Every view but the room's
 * ranges is so many rows whatever it shows, its chart or its calendar taking what the other parts leave. The ranges
 * follow the number of them there is, up to `list_rows`. A card that can show several figures is as high for each.
 */
import { rowsHeight } from "./list-size";
import { asCharts, hasBars, hasCalendar, iconOf, isLine, metricsOf, roomsOf } from "./types";
import type { SleepCardConfig } from "./types";

/** A row of a sections view with the gap under it, and the gap alone. */
const ROW_STEP_PX = 64;
const ROW_GAP_PX = 8;

/** The gap between the card's parts, and its padding and border top and bottom together. Rows are counted with the 16 px padding. */
export const PART_GAP = 12;
const EDGES = 2 * 16 + 2 * 1;

const HEADER = 32;
const SEGMENTS = 28;
const PILLS = 26;
/** The dates under a plot, a small chart's name over it and the gap between two, the calendar's legend, the ranges' heading. */
export const AXIS = 18;
export const SMALL_LABEL = 18;
export const SMALL_GAP = 6;
const CALENDAR_LEGEND = 16;
export const BINS_HEAD = 18;
/** A range's row. */
export const BIN = 28;

/** Each part's least height, and the height it has at the card's default rows. */
const BARS = { least: 40, preferred: 80 };
const SMALL = { least: 40, preferred: 50 };
const SCATTER = { least: 60, preferred: 100 };
/** What a held calendar and the ranges have at least, and the rows they take by default before they scroll. */
const LIST_LEAST = { calendar: 64, bins: 48 };
const DEFAULT_LIST_ROWS = 3;

/** Last night's rows: 5 with the points as lines in the tiles, and at least 4, with the points in the tiles' corners. */
export const LAST_NIGHT = { least: 4, preferred: 5 };

type Fill = "least" | "preferred";

/** A title of only spaces, or an empty one, is no title. Left out, it is the card's own. */
export function titleOf(config: Pick<SleepCardConfig, "title">, fallback: string): string {
    return config.title === undefined || config.title === null ? fallback : String(config.title).trim();
}

/**
 * Whether the card has its header row. Without a title and an icon it stays where it says something else: the night's
 * date, the calendar's compliance, the count of nights in the room view.
 */
export function hasHeader(config: SleepCardConfig): boolean {
    return config.view !== "nights" || hasCalendar(config) || iconOf(config) !== "" || titleOf(config, "-") !== "";
}

/** The part of the calendar or the ranges that scrolls, at most. */
function listMost(config: SleepCardConfig): number {
    return (config.list_rows ?? DEFAULT_LIST_ROWS) * ROW_STEP_PX;
}

/** Everything over the view's own part: the edges, the header and the control that chooses, each with the gap under it. */
function above(config: SleepCardConfig, choices: number): number {
    return EDGES + (hasHeader(config) ? HEADER + PART_GAP : 0) + (choices > 1 ? SEGMENTS + PART_GAP : 0);
}

/** The small charts' labels, gaps and dates, which leave the rest to their plots. */
function smallRest(count: number): number {
    return count * SMALL_LABEL + (count - 1) * SMALL_GAP + AXIS;
}

/** The card's content in pixels, with the part that grows at its least or at its default. */
function contentHeight(config: SleepCardConfig, room: Fill, bins: number): number {
    if (config.view === "room") {
        const top = above(config, roomsOf(config).length);
        if (config.room_chart === "scatter") return top + SCATTER[room] + AXIS;
        return top + BINS_HEAD + (room === "least" ? LIST_LEAST.bins : Math.min(Math.max(1, bins) * BIN, listMost(config)));
    }
    const count = metricsOf(config).length;
    if (asCharts(config)) return above(config, 1) + smallRest(count) + count * SMALL[room];
    const top = above(config, count);
    const bars = hasBars(config) ? top + BARS[room] + AXIS + PART_GAP + PILLS : 0;
    const list = room === "least" ? LIST_LEAST.calendar : listMost(config);
    const calendar = hasCalendar(config) ? top + list + PART_GAP + CALENDAR_LEGEND : 0;
    return Math.max(bars, calendar);
}

/** The whole rows of a sections view that hold that many pixels. */
export function rowsFor(pixels: number): number {
    return Math.ceil((pixels + ROW_GAP_PX) / ROW_STEP_PX - 1e-9);
}

/** The fewest rows the card can be held to. */
export function leastRows(config: SleepCardConfig): number {
    if (isLine(config)) return 1;
    return (config.view ?? "last_night") === "last_night" ? LAST_NIGHT.least : rowsFor(contentHeight(config, "least", 1));
}

/** The rows the card takes by itself. `bins` is the number of ranges, the most of any value the room view can show. */
export function ownRows(config: SleepCardConfig, bins: number): number {
    if (isLine(config)) return 1;
    if ((config.view ?? "last_night") === "last_night") return LAST_NIGHT.preferred;
    return Math.max(leastRows(config), rowsFor(contentHeight(config, "preferred", bins)));
}

/** The rows set in a sections view's layout tab. */
function layoutRows(config: SleepCardConfig): number | undefined {
    const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
    return typeof rows === "number" ? rows : undefined;
}

/**
 * The card's height in pixels: the layout tab's rows in a sections view, then `rows`, then `height`, then its own. What is
 * set is raised to the card's least rows, so a figure added to the card never leaves it too low.
 */
export function cardHeight(config: SleepCardConfig, layout: string | undefined, bins: number): number {
    const least = leastRows(config);
    const set = (layout === "grid" ? layoutRows(config) : undefined) ?? config.rows ?? undefined;
    if (isLine(config)) return rowsHeight(1);
    if (set !== undefined) return rowsHeight(Math.max(least, set));
    if (typeof config.height === "number") return Math.max(rowsHeight(least), config.height);
    return rowsHeight(ownRows(config, bins));
}
