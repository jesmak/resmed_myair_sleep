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
        const config: Record<string, unknown> = { icon_color: "no", metrics: [], days: 1.5, list_rows: 0, rows: 5 };
        expect(() => card.setConfig({ type: "", entity: "sensor.ahi", ...config })).toThrow(
            "Unknown value in icon_color, metrics, days, list_rows",
        );
    });

    it("says what keeps it from showing anything, with the sensor's ID only in its popup", async () => {
        const broken = async (config: Record<string, unknown>, callWS?: () => Promise<never>) => {
            const card = document.createElement("resmed-myair-sleep-card");
            card.setConfig({ type: "", entity: "sensor.ahi", ...config });
            card.hass = { ...hassWith(NIGHTS), ...(callWS ? { callWS } : {}) };
            document.body.append(card);
            await vi.waitFor(() => expect(card.shadowRoot!.querySelector(".look-message")).not.toBeNull());
            return card;
        };
        const said = (card: ResmedMyairSleepCard) => [texts(card, ".look-message-words")[0], texts(card, ".look-ids > div")];
        const refuse = (code: string) => () => Promise.reject(Object.assign(new Error(), { code }));
        expect(said(await broken({ entity: undefined }))).toEqual(["Select a ResMed myAir sensor in the card's settings", []]);
        expect(said(await broken({ entity: "sensor.gone" }))).toEqual(["Sensor not found", ["sensor.gone"]]);
        expect(said(await broken({}, refuse("not_found")))).toEqual(["The selected sensor is not a ResMed myAir sensor", ["sensor.ahi"]]);
        expect(said(await broken({}, refuse("not_loaded")))).toEqual(["The nights are not available right now", []]);
        // Of the header only what the configuration itself has stays, and the icon has no colour.
        const gone = { entity: "sensor.gone" };
        expect((await broken(gone)).shadowRoot!.querySelector(".look-header")).toBeNull();
        const own = await broken({ ...gone, title: "Sleep", icon: "mdi:sleep" });
        expect(texts(own, ".look-title")).toEqual(["Sleep"]);
        expect(own.shadowRoot!.querySelector(".look-disc")!.getAttribute("style")).toBeNull();
        const line = await broken({ ...gone, layout: "line" });
        expect(line.shadowRoot!.querySelector(".look-line > .look-beside")).not.toBeNull();
    });

    it("keeps its header when there are no nights yet", async () => {
        const card = await draw({ view: "room" }, []);
        expect(texts(card, ".look-title")).toEqual(["Sleep and the room"]);
        expect(texts(card, ".look-message-words")).toEqual(["No nights yet"]);
        expect(texts(await draw({ layout: "line" }, []), ".look-line .look-message-words")).toEqual(["No nights yet"]);
    });

    it("keeps every tile in its place, a dash for what the night lacks", async () => {
        const card = await draw();
        expect(texts(card, ".tile-value")).toEqual(["7.0", "6h 40min", "10.0L/min", "–", "19.4°C", "–"]);
    });

    it("colours the last night's icon by the score of the night shown, and no other view's", async () => {
        const style = async (config: Record<string, unknown>, score?: number) => {
            const card = await draw(config, [night("2026-09-29", { score })]);
            return card.shadowRoot!.querySelector(".look-disc")!.getAttribute("style");
        };
        const colours = [await style({}, 90), await style({}, 70), await style({}, 40)];
        expect(new Set(colours).size).toBe(3);
        expect(colours.every((colour) => colour?.startsWith("--look-state: "))).toBe(true);
        expect([await style({}), await style({}, 0), await style({ view: "nights" }, 90)]).toEqual([null, null, null]);
        expect(await style({ icon_color: false }, 90)).toBeNull();
    });

    it("has a moon for an icon, unless it has another or an empty one", async () => {
        const icon = async (config: Record<string, unknown>) =>
            (await draw(config)).shadowRoot!.querySelector(".look-disc ha-icon")?.getAttribute("icon");
        expect(await icon({})).toBe("mdi:weather-night");
        expect(await icon({ icon: null })).toBe("mdi:weather-night");
        expect(await icon({ icon: "mdi:sleep" })).toBe("mdi:sleep");
        expect(await icon({ icon: "" })).toBeUndefined();
        expect((await draw({ view: "nights", title: " ", icon: "" })).shadowRoot!.querySelector(".look-header")).toBeNull();
        expect((await draw({ view: "nights", title: " " })).shadowRoot!.querySelector(".look-header")).not.toBeNull();
    });

    it("closes the line's dialog when it leaves the page or from its button, and opens it again", async () => {
        const card = await draw({ layout: "line" });
        const dialog = card.shadowRoot!.querySelector("dialog")!;
        const line = () => card.shadowRoot!.querySelector<HTMLElement>(".look-line")!;
        line().click();
        expect(dialog.open).toBe(true);
        card.remove();
        expect(dialog.open).toBe(false);
        document.body.append(card);
        await card.updateComplete;
        line().click();
        expect(dialog.open).toBe(true);
        const inner = dialog.querySelector("resmed-myair-sleep-card")!;
        await inner.updateComplete;
        inner.shadowRoot!.querySelector<HTMLElement>(".close")!.click();
        expect(dialog.open).toBe(false);
    });

    it("keeps the dialog's close button when the machine's sensor goes", async () => {
        const card = await draw({ layout: "line" });
        card.shadowRoot!.querySelector<HTMLElement>(".look-line")!.click();
        card.hass = { ...hassWith(NIGHTS), states: {} };
        await card.updateComplete;
        const inner = card.shadowRoot!.querySelector("dialog resmed-myair-sleep-card") as ResmedMyairSleepCard;
        await inner.updateComplete;
        expect(texts(inner, ".look-message-words")).toEqual(["Sensor not found"]);
        expect(inner.shadowRoot!.querySelector(".close")).not.toBeNull();
    });

    it("looks the machine's sensors up again only when the registry changes", async () => {
        const card = await draw();
        const looked = vi.spyOn(Object, "values");
        const hass = card.hass!;
        card.hass = { ...hass, states: { ...hass.states, "light.hall": hass.states["sensor.ahi"]! } };
        card.requestUpdate();
        await card.updateComplete;
        expect(looked.mock.calls.filter(([entities]) => entities === hass.entities)).toEqual([]);
        looked.mockRestore();
        const taps = () => card.shadowRoot!.querySelectorAll(".tap").length;
        const before = taps();
        const usage = { ...hass.entities!["sensor.ahi"]!, entity_id: "sensor.usage", translation_key: "usage" };
        const other = { ...usage, entity_id: "sensor.other", device_id: "another" };
        card.hass = {
            ...hass,
            states: { ...hass.states, "sensor.usage": hass.states["sensor.ahi"]!, "sensor.other": hass.states["sensor.ahi"]! },
            entities: { ...hass.entities, "sensor.usage": usage, "sensor.other": other },
        };
        await card.updateComplete;
        expect(taps()).toBe(before + 1);
        card.setConfig({ type: "", entity: "sensor.other" });
        await vi.waitFor(() => expect(taps()).toBe(1));
    });

    it("makes no formatter anew on a redraw", async () => {
        const card = await draw({ view: "nights", metrics: ["ahi"], calendars: ["ahi"] });
        const made = [vi.spyOn(Intl, "DateTimeFormat"), vi.spyOn(Intl, "NumberFormat")];
        card.requestUpdate();
        await card.updateComplete;
        expect(made.map((spy) => spy.mock.calls.length)).toEqual([0, 0]);
        made.forEach((spy) => spy.mockRestore());
    });

    it("opens a tile's own sensor, and only where the machine has it", async () => {
        const card = await draw();
        const opened: string[] = [];
        card.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent).detail.entityId));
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
        expect(texts(two, ".look-segment")).toEqual(["AHI", "Leak"]);
        expect(texts(two, ".look-segment.on")).toEqual(["Leak"]);
        const one = await draw({ view: "nights", metrics: ["usage"], calendars: ["usage"], calendar_days: 30 });
        expect(texts(one, ".look-segment")).toEqual([]);
        expect(texts(one, ".look-title")).toEqual(["Usage"]);
    });

    it("counts compliance as the sensor does, without last night before myAir has it", async () => {
        // The 30 nights up to the night before last, all kept, on the morning last night isn't in yet.
        const nights = Array.from({ length: 30 }, (_, index) => night(new Date(Date.UTC(2026, 7, 30 + index)).toISOString().slice(0, 10)));
        const card = await draw({ view: "nights", metrics: ["usage"], calendars: ["usage"], calendar_days: 30 }, nights);
        expect(texts(card, ".look-header")[0]).toContain("100 % kept");
    });

    it("draws the calendar's days once, not again for each day pointed at", async () => {
        const card = await draw({ view: "nights", metrics: ["usage"], calendars: ["usage"], calendar_days: 30 });
        const labels = vi.spyOn(card as unknown as { dayLabel: (date: string) => string }, "dayLabel");
        card.shadowRoot!.querySelector(".day.hit")!.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse" }));
        await card.updateComplete;
        expect(card.shadowRoot!.querySelector(".look-tip")).not.toBeNull();
        expect(labels.mock.calls.length).toBeLessThan(3);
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
