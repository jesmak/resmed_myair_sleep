import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../src/hass";
import "../src/resmed-myair-sleep-card";
import type { ResmedMyairSleepCard } from "../src/resmed-myair-sleep-card";
import type { Night } from "../src/types";

const night = (date: string, values: Partial<Night> = {}): Night => ({ date, usage_minutes: 400, ahi: 2, leak: 10, score: 90, ...values });
const NIGHTS = [
    night("2026-09-27", { ahi: 3 }),
    night("2026-09-28", { usage_minutes: 0, ahi: 0 }),
    night("2026-09-29", { ahi: 7, temperature: 19.4 }),
];

function hassWith(nights: Night[]): HomeAssistant {
    const sensor = (key: string) => ({
        entity_id: `sensor.${key}`,
        device_id: "cpap",
        platform: "resmed_myair_sleep",
        translation_key: key,
    });
    const state = (id: string) => ({ entity_id: id, state: "1", last_changed: "", attributes: {} });
    return {
        language: "en",
        states: { "sensor.ahi": state("sensor.ahi"), "sensor.leak": state("sensor.leak") },
        entities: { "sensor.ahi": sensor("ahi"), "sensor.leak": sensor("leak") },
        callWS: <T>() => Promise.resolve({ nights } as T),
    };
}

async function draw(config: Record<string, unknown> = {}, nights = NIGHTS): Promise<ResmedMyairSleepCard> {
    const card = document.createElement("resmed-myair-sleep-card");
    card.setConfig({ type: "custom:resmed-myair-sleep-card", entity: "sensor.ahi", ...config });
    card.hass = hassWith(nights);
    document.body.append(card);
    await vi.waitFor(() => expect(card.shadowRoot!.querySelector("ha-card")!.childElementCount).toBeGreaterThan(0));
    return card;
}

const texts = (card: ResmedMyairSleepCard, selector: string) =>
    [...card.shadowRoot!.querySelectorAll(selector)].map((part) => part.textContent!.replace(/\s+/g, " ").trim());

describe("the card", () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-09-30T09:00:00Z") });
    });
    afterEach(() => {
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it("names the options that went", () => {
        const card = document.createElement("resmed-myair-sleep-card");
        for (const option of ["nights_chart", "height_mode", "max_height", "row_step", "scroll_indicator"]) {
            expect(() => card.setConfig({ type: "", entity: "sensor.ahi", [option]: "x" })).toThrow(
                new RegExp(`no longer used, ${option}\\.`),
            );
        }
    });

    it("names the options with a value it doesn't know", () => {
        const card = document.createElement("resmed-myair-sleep-card");
        expect(() => card.setConfig({ type: "", entity: "sensor.ahi", metrics: [], days: 1.5, list_rows: 0, rows: 5 })).toThrow(
            "Unknown value in metrics, days, list_rows",
        );
    });

    it("keeps every tile in its place, a dash for what the night lacks", async () => {
        const card = await draw();
        expect(texts(card, ".tile-value")).toEqual(["7.0", "6h 40min", "10.0L/min", "–", "19.4°C", "–"]);
    });

    it("colours the last night's icon by the score of the night shown, and no other view's", async () => {
        const style = async (config: Record<string, unknown>, score?: number) => {
            const card = await draw({ icon: "mdi:sleep", ...config }, [night("2026-09-29", { score })]);
            return card.shadowRoot!.querySelector(".look-disc")!.getAttribute("style");
        };
        const colours = [await style({}, 90), await style({}, 70), await style({}, 40)];
        expect(new Set(colours).size).toBe(3);
        expect(colours.every((colour) => colour?.startsWith("--look-state: "))).toBe(true);
        expect([await style({}), await style({}, 0), await style({ view: "nights" }, 90)]).toEqual([null, null, null]);
    });

    it("opens a tile's own sensor, and only where the machine has it", async () => {
        const card = await draw();
        const opened: string[] = [];
        card.addEventListener("hass-action", (event) => opened.push((event as CustomEvent).detail.config.entity));
        const tiles = [...card.shadowRoot!.querySelectorAll<HTMLElement>(".tile")];
        tiles.forEach((tile) => tile.click());
        expect(opened).toEqual(["sensor.ahi", "sensor.leak"]);
    });

    it("steps over a night without use, and calls only the newest one last night", async () => {
        const card = await draw({ night_arrows: true });
        const arrows = () => [...card.shadowRoot!.querySelectorAll<HTMLButtonElement>(".arrow")];
        expect(texts(card, ".look-title")).toEqual(["Last night"]);
        expect(arrows().map((arrow) => arrow.disabled)).toEqual([false, true]);
        arrows()[0]!.click();
        await card.updateComplete;
        expect(texts(card, ".look-title")).toEqual(["Night"]);
        expect(texts(card, ".tile-value")[0]).toBe("3.0");
        expect(arrows().map((arrow) => arrow.disabled)).toEqual([true, false]);
    });

    it("follows its size again after a move that also hands it a new hass", async () => {
        const observed: Element[] = [];
        vi.stubGlobal(
            "ResizeObserver",
            class {
                observe = (element: Element) => observed.push(element);
                disconnect = () => observed.splice(0);
            },
        );
        const card = await draw();
        expect(observed).toHaveLength(1);
        card.remove();
        expect(observed).toHaveLength(0);
        document.body.append(card);
        card.hass = { ...card.hass! };
        await card.updateComplete;
        expect(observed).toEqual([card.shadowRoot!.querySelector("ha-card")]);
    });

    it("has a control for two figures or more, and the figure's name as the title for one", async () => {
        const two = await draw({ view: "nights", metrics: ["leak", "ahi"], metric: "leak" });
        expect(texts(two, ".segment")).toEqual(["AHI", "Leak"]);
        expect(texts(two, ".segment.on")).toEqual(["Leak"]);
        const one = await draw({ view: "nights", metrics: ["usage"], calendars: ["usage"], calendar_days: 30 });
        expect(texts(one, ".segment")).toEqual([]);
        expect(texts(one, ".look-title")).toEqual(["Usage"]);
    });

    it("says the limits set in the legend", async () => {
        const legend = async (config: Record<string, unknown>) =>
            texts(await draw({ view: "nights", calendar_days: 30, ...config, calendars: config.metrics }), ".legend > span");
        expect(await legend({ metrics: ["ahi"], ahi_limit: 2.25 })).toEqual(["< 2.25", "2.25–4.5", "> 4.5", "no use"]);
        expect(await legend({ metrics: ["leak"], leak_limit: 25 })).toEqual(["< 25", "25–41.7", "> 41.7 L/min", "no use"]);
        expect(await legend({ metrics: ["usage"], usage_hours: 4.5 })).toEqual(["≥ 4.5 h", "< 4.5 h", "no use"]);
        expect(await legend({ metrics: ["score"] })).toEqual(["≥ 80", "60–79", "< 60", "no use"]);
    });

    it("shows the session's times by the profile's clock", async () => {
        const nights = [night("2026-09-29", { start: "2026-09-29T21:07:00Z", end: "2026-09-30T04:30:00Z" })];
        const card = await draw({}, nights);
        const times = async (time_format: "12" | "24") => {
            card.hass = { ...hassWith(nights), locale: { language: "en", time_format } };
            await card.updateComplete;
            return card.shadowRoot!.querySelector(".track")!.textContent.replace(/\s+/g, " ").trim();
        };
        card.setAttribute("style", "width: 400px");
        (card as unknown as { trackWidth: number }).trackWidth = 400;
        expect(await times("24")).toMatch(/21:07.*04:30/);
        expect(await times("12")).toMatch(/09:07 PM.*04:30 AM/);
    });

    it("draws no bar for a night without use", async () => {
        const card = await draw({ view: "nights", metrics: ["ahi"], room_line: "none", days: 7 });
        (card as unknown as { plot: object }).plot = { width: 300, height: 150 };
        await card.updateComplete;
        expect(card.shadowRoot!.querySelectorAll(".chart rect:not(.hit):not(.hover)")).toHaveLength(2);
    });
});
