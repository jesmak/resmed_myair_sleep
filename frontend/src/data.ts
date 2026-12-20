/** What the card works out from the stored nights: the days it shows, how good a value is, compliance and the room's bins. */
import { dateFormat } from "./format";
import type { Limits, Metric, Night, Room } from "./types";

export const DEFAULT_LIMITS: Limits = { ahi_limit: 5, leak_limit: 24, usage_hours: 4 };

/** How a value compares with its limit, for its colour. */
export type Level = "good" | "high" | "bad";

/** A date string moved by whole days. Dates are calendar days, so they are counted in UTC to keep clear of DST. */
export function addDays(date: string, days: number): string {
    const day = new Date(`${date}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() + days);
    return day.toISOString().slice(0, 10);
}

/** A night's value of a metric. Usage is in hours. */
export function metricValue(night: Night | undefined, metric: Metric): number | undefined {
    if (!night) {
        return undefined;
    }
    return metric === "usage" ? (night.usage_minutes === undefined ? undefined : night.usage_minutes / 60) : night[metric];
}

/** Whether a night had the machine on at all. myAir keeps a night without use as zeros. */
export function used(night: Night | undefined): boolean {
    return (night?.usage_minutes ?? 0) > 0;
}

/**
 * The value over which AHI or leak is bad: twice the AHI's limit, and 5/3 of the leak's, which makes the usual 24 L/min a
 * limit of 40. Rounded to the decimal the legend shows, so the colours and the legend agree.
 */
export function badOver(metric: "ahi" | "leak", limits: Limits): number {
    return metric === "ahi" ? 2 * limits.ahi_limit : Math.round((limits.leak_limit * 50) / 3) / 10;
}

/**
 * How good a value is. AHI and leak are high from their limit and bad over `badOver`. Usage is good from its hours, short
 * below them and bad at none. The score has no setting: good from 80, high (fair) from 60.
 */
export function level(metric: Metric, value: number | undefined, limits: Limits): Level | undefined {
    if (value === undefined) {
        return undefined;
    }
    switch (metric) {
        case "ahi":
            return value < limits.ahi_limit ? "good" : value <= badOver("ahi", limits) ? "high" : "bad";
        case "leak":
            return value < limits.leak_limit ? "good" : value <= badOver("leak", limits) ? "high" : "bad";
        case "usage":
            return value >= limits.usage_hours ? "good" : value > 0 ? "high" : "bad";
        case "score":
            return value >= 80 ? "good" : value >= 60 ? "high" : "bad";
    }
}

/** The newest night the machine was used on, or the newest night when none was. */
export function latestNight(nights: Night[]): Night | undefined {
    return [...nights].reverse().find(used) ?? nights.at(-1);
}

/** The nights that can be stepped through, oldest first: those the machine was used on, or all of them when none was. */
export function steppedNights(nights: Night[]): Night[] {
    const stepped = nights.filter(used);
    return stepped.length ? stepped : nights;
}

/** The share of a limit past which a night is left out of its chart's scale. */
const CUT_TIMES = 10;

/**
 * The value past which a night no longer sets its chart's scale, as one far-off night would flatten every other. Usage and
 * the score have a greatest value of their own.
 */
export function cutOver(metric: Metric, limits: Limits): number | undefined {
    return metric === "ahi" ? CUT_TIMES * limits.ahi_limit : metric === "leak" ? CUT_TIMES * limits.leak_limit : undefined;
}

/**
 * The last day a window ends on: the newest night, or last night when that is newer, so a window doesn't end at an
 * old night when myAir has stopped sending new ones.
 */
export function windowEnd(nights: Night[], today: string): string {
    const yesterday = addDays(today, -1);
    const newest = nights.at(-1)?.date;
    return newest && newest > yesterday ? newest : yesterday;
}

/**
 * The last day compliance counts, as the integration's sensor counts it: the newest night, but never tonight's, and the
 * night before last when the newest is older, so a night myAir hasn't received yet doesn't count against it.
 */
export function complianceEnd(nights: Night[], today: string): string {
    const beforeLast = addDays(today, -2);
    const yesterday = addDays(today, -1);
    const newest = nights.at(-1)?.date;
    const end = newest && newest > beforeLast ? newest : beforeLast;
    return end < yesterday ? end : yesterday;
}

/** The `days` days ending on `end`, oldest first, each with its night when one is stored. */
export function nightsIn(nights: Night[], end: string, days: number): { date: string; night?: Night }[] {
    const byDate = new Map(nights.map((night) => [night.date, night]));
    return Array.from({ length: days }, (_, index) => {
        const date = addDays(end, index - days + 1);
        return { date, night: byDate.get(date) };
    });
}

/** The share of the 30 days ending on `end` with at least the usage limit, as a whole percentage. A day without a night counts as unused. */
export function compliance(nights: Night[], end: string, limits: Limits): number {
    const days = nightsIn(nights, end, 30);
    const kept = days.filter(({ night }) => (night?.usage_minutes ?? 0) >= limits.usage_hours * 60).length;
    return Math.round((kept / days.length) * 100);
}

export interface Bin {
    /** The bin's lower edge; it holds values from it up to the next step. */
    from: number;
    to: number;
    average: number;
    least: number;
    most: number;
    count: number;
}

/** The room's step between bins: a degree of temperature, five points of humidity. */
export function roomStep(room: Room): number {
    return room === "temperature" ? 1 : 5;
}

/** The nights used, with an AHI and the room's value, grouped by the room's value into steps, lowest first. */
export function bins(nights: Night[], room: Room): Bin[] {
    const step = roomStep(room);
    const groups = new Map<number, number[]>();
    for (const night of nights) {
        const value = night[room];
        if (!used(night) || value === undefined || night.ahi === undefined) {
            continue;
        }
        const from = Math.floor(value / step) * step;
        groups.set(from, [...(groups.get(from) ?? []), night.ahi]);
    }
    return [...groups.entries()]
        .sort(([a], [b]) => a - b)
        .map(([from, values]) => ({
            from,
            to: from + step,
            average: values.reduce((sum, value) => sum + value, 0) / values.length,
            least: Math.min(...values),
            most: Math.max(...values),
            count: values.length,
        }));
}

/** The nights used that have an AHI and the room's value, for the scatter. */
export function roomNights(nights: Night[], room: Room): Night[] {
    return nights.filter((night) => used(night) && night.ahi !== undefined && night[room] !== undefined);
}

/** The night's timeline from the evening's 20 to noon, in hours from the evening's midnight. */
export const NIGHT = { from: 20, to: 36, every: 4 };

/** An hour's place on the timeline in percent, one outside it at its end. */
export function placeOfHour(hour: number): number {
    const { from, to } = NIGHT;
    return ((Math.min(to, Math.max(from, hour)) - from) / (to - from)) * 100;
}

/** A time as hours from the midnight the night's date starts with, so the next morning's 07:15 is 31.25. */
function hourOfNight(iso: string, date: string, timeZone: string | undefined): number {
    const parts = dateFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(new Date(iso));
    const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "0";
    const day = `${part("year")}-${part("month")}-${part("day")}`;
    const hour = Number(part("hour")) + Number(part("minute")) / 60;
    return day > date ? hour + 24 : hour;
}

/** The session's bar on the timeline in percent, at least 1 % wide so a short one shows, and always inside it. */
export function sessionBar(night: Night, timeZone: string | undefined): { left: number; width: number } | undefined {
    if (!night.start || !night.end) {
        return undefined;
    }
    const left = Math.min(99, placeOfHour(hourOfNight(night.start, night.date, timeZone)));
    return { left, width: Math.max(1, placeOfHour(hourOfNight(night.end, night.date, timeZone)) - left) };
}

/**
 * A month of the calendar: its days and the empty places before them, the week starting on Monday. The oldest month starts
 * at the week of the window's first day, not with weeks of empty days.
 */
export function monthDays(month: string, windowStart: string): { blanks: number; dates: string[] } {
    const weekday = (date: string) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
    const first = `${month}-01`;
    const week = addDays(windowStart, -weekday(windowStart));
    const from = windowStart > first && week > first ? week : first;
    const length = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate();
    const dates = Array.from({ length: length - Number(from.slice(8)) + 1 }, (_, index) => addDays(from, index));
    return { blanks: weekday(from), dates };
}
