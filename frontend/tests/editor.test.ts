import { describe, expect, it } from "vitest";

import { configFromForm, formData, schema } from "../src/editor";
import type { SleepCardConfig } from "../src/types";

const base: SleepCardConfig = { type: "custom:resmed-myair-sleep-card", entity: "sensor.ahi", view: "nights" };
const edit = (config: SleepCardConfig, change: Record<string, unknown>) => configFromForm({ ...formData(config), ...change }, config);
const fields = (config: SleepCardConfig) => schema(config, (key) => key).map((field) => field.name);

describe("the editor's form", () => {
    it("writes nothing for the defaults it shows", () => {
        expect(edit(base, {})).toEqual(base);
        expect(edit({ ...base, view: "last_night" }, {})).toEqual({ type: base.type, entity: base.entity });
    });

    it("turns the ticks and each figure's bars or calendar to the card's own options and back", () => {
        const config = edit(base, { metrics: ["score", "usage"], shown_as_usage: "calendar", metric: "score" });
        expect(config).toEqual({ ...base, metrics: ["usage", "score"], calendars: ["usage"], metric: "score" });
        expect(formData(config)).toMatchObject({ shown_as_usage: "calendar", shown_as_score: "bars", metric: "score" });
        expect(edit(config, { metrics: ["ahi", "usage", "leak", "score"], shown_as_usage: "bars", metric: "ahi" })).toEqual(base);
    });

    it("keeps an emptied icon as none, and offers the colour only where the icon has one", () => {
        const last = { ...base, view: "last_night" } as SleepCardConfig;
        const bare = edit(last, { icon: undefined });
        expect(bare).toEqual({ type: base.type, entity: base.entity, icon: "" });
        expect(edit(bare, {})).toEqual(bare);
        expect(fields(last)).toEqual(expect.arrayContaining(["icon", "icon_color"]));
        expect(fields(bare)).not.toContain("icon_color");
        expect(fields(base)).not.toContain("icon_color");
        const line = fields({ ...last, layout: "line" });
        expect([line.includes("icon"), line.includes("icon_color")]).toEqual([false, false]);
    });

    it("keeps the last figure ticked", () => {
        const config: SleepCardConfig = { ...base, metrics: ["leak"] };
        expect(edit(config, { metrics: [] })).toEqual(config);
    });

    it("drops the figure shown first when it is unticked", () => {
        expect(edit({ ...base, metric: "leak" }, { metrics: ["ahi", "usage"] })).toEqual({ ...base, metrics: ["ahi", "usage"] });
    });

    it("offers only what the view shown has a use for", () => {
        expect(fields({ ...base, metrics: ["ahi"] })).not.toContain("metric");
        expect(fields({ ...base, metrics: ["ahi", "leak"] })).toContain("metric");
        const charts = fields({ ...base, metrics_layout: "charts", calendars: ["usage"] });
        expect(charts).toContain("days");
        for (const name of ["metric", "shown_as_usage", "calendar_days", "room_line", "list_rows"]) {
            expect(charts).not.toContain(name);
        }
        expect(fields({ ...base, calendars: ["usage"] })).toEqual(expect.arrayContaining(["days", "calendar_days", "list_rows"]));
        expect(fields({ ...base, calendars: ["usage"], rows: 8 })).not.toContain("list_rows");
    });
});
