import { describe, expect, it } from "vitest";

import { cardHeight, leastRows, ownRows } from "../src/size";
import type { SleepCardConfig } from "../src/types";

const config = (options: Partial<SleepCardConfig> = {}): SleepCardConfig => ({ type: "", entity: "sensor.ahi", ...options });
const nights = (options: Partial<SleepCardConfig> = {}) => config({ view: "nights", ...options });

describe("the card's rows", () => {
    it("are 5 for last night, 4 at the least, and 1 as a line", () => {
        expect([ownRows(config(), 0), leastRows(config())]).toEqual([5, 4]);
        expect(ownRows(config({ layout: "line" }), 0)).toBe(1);
        // Only last night has a line.
        expect(ownRows(nights({ layout: "line" }), 0)).toBe(5);
    });

    it("follow the figures shown and how they are shown", () => {
        expect(ownRows(nights(), 0)).toBe(5);
        expect(ownRows(nights({ metrics: ["ahi"] }), 0)).toBe(4);
        expect(ownRows(nights({ metrics: ["usage"], calendars: ["usage"] }), 0)).toBe(5);
        expect(ownRows(nights({ calendars: ["usage"] }), 0)).toBe(6);
        expect(ownRows(nights({ metrics_layout: "charts" }), 0)).toBe(7);
        expect(ownRows(nights({ metrics_layout: "charts", metrics: ["ahi", "leak"] }), 0)).toBe(4);
        // One figure has no small charts, and a calendar of a figure that isn't shown has no say.
        expect(ownRows(nights({ metrics_layout: "charts", metrics: ["ahi"], calendars: ["usage"] }), 0)).toBe(4);
    });

    it("follow the number of ranges up to the list's greatest height", () => {
        const room = config({ view: "room" });
        expect([1, 4, 5, 30].map((bins) => ownRows(room, bins))).toEqual([3, 4, 5, 6]);
        expect(ownRows({ ...room, list_rows: 1 }, 30)).toBe(4);
        expect(ownRows({ ...room, room_chart: "scatter" }, 30)).toBe(4);
    });

    it("count a header for the icon alone, and none without an icon and a title", () => {
        const charts = { metrics_layout: "charts", title: " " } as const;
        expect(ownRows(nights(charts), 0)).toBe(7);
        expect(ownRows(nights({ ...charts, icon: "" }), 0)).toBe(6);
    });

    it("raise a height that is set to the least the card needs", () => {
        expect(cardHeight(config({ rows: 2 }), undefined, 0)).toBe(4 * 64 - 8);
        expect(cardHeight(config({ height: 270 }), undefined, 0)).toBe(270);
        expect(cardHeight(config({ height: 100 }), undefined, 0)).toBe(4 * 64 - 8);
        const inTab = config({ rows: 6, grid_options: { rows: 4 } });
        expect(cardHeight(inTab, "grid", 0)).toBe(4 * 64 - 8);
        expect(cardHeight(inTab, undefined, 0)).toBe(6 * 64 - 8);
    });
});
