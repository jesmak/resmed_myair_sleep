/**
 * A dashboard card for the ResMed myAir Sleep integration: last night, the nights over time, or sleep against the
 * bedroom's temperature or humidity, all drawn from the nights the integration keeps. Last night can also be one row that
 * opens the whole card in a dialog.
 */
import { LitElement, html, nothing } from "lit";
import type { PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { guard } from "lit/directives/guard.js";

import { barChart, scatter, tooltipPosition } from "./charts";
import type { Bar } from "./charts";
import { CARD_VERSION } from "./const";
import {
    DEFAULT_LIMITS,
    NIGHT,
    badOver,
    bins,
    compliance,
    complianceEnd,
    cutOver,
    latestNight,
    level,
    metricValue,
    monthDays,
    nightsIn,
    placeOfHour,
    roomNights,
    roomStep,
    sessionBar,
    steppedNights,
    used,
    windowEnd,
} from "./data";
import type { Bin, Level } from "./data";
import { cardEntities } from "./editor";
import { ScrollFade } from "./fade";
import { dateFormat, numberFormat } from "./format";
import type { HomeAssistant } from "./hass";
import { removedOptions, rowsHeight, validListRows } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { fitSegments, lineRest, markBar, measureLine, nothingToShow, placeDialog, problem, segments } from "./look";
import type { LineFit } from "./look";
import { AXIS, LAST_NIGHT, SMALL_GAP, SMALL_LABEL, cardHeight, hasHeader, leastRows, rowsFor, titleOf } from "./size";
import { cardStyles } from "./styles";
import {
    DEFAULT_CALENDAR_DAYS,
    DEFAULT_DAYS,
    LAYOUTS,
    LINES,
    METRICS,
    METRICS_LAYOUTS,
    ROOMS,
    ROOM_CHARTS,
    VIEWS,
    asCharts,
    iconOf,
    isLine,
    metricsOf,
    roomsOf,
} from "./types";
import type { Limits, Metric, Night, Room, SleepCardConfig, View } from "./types";

const RETRY = 60_000;

/** The options that went with 2.0.0 besides the ones every card had for its height. */
const REMOVED_OPTIONS = ["nights_chart"];

/** Under this card width the padding is 12 px. */
const NARROW_PX = 400;
/** What the session's two times take in its bar: each character at the most, and the bar's padding with a gap between them. */
const SESSION_TEXT = { character: 6, rest: 16 };
/** The score's ring. */
const RING = { size: 46, line: 4 };
/** The most points each part of the score gives. */
const POINTS = { usage: 70, ahi: 5, mask: 5, leak: 20 };
/** The room a tooltip keeps from the card's bottom, and the height of its edges and of a line. */
const TIP = { edge: 4, edges: 14, line: 15 };

const LEVEL_COLORS: Record<Level, string> = {
    good: "var(--sleep-good)",
    high: "var(--sleep-high)",
    bad: "var(--sleep-bad)",
};
/** The icon of a card that has no nights yet. */
const NO_NIGHTS_ICON = "mdi:bed-empty";
const ROOM_COLORS: Record<Room, string> = { temperature: "var(--sleep-temperature)", humidity: "var(--sleep-humidity)" };
const ICONS: Record<Metric | Room, string> = {
    ahi: "mdi:lungs",
    usage: "mdi:timer-outline",
    leak: "mdi:face-mask",
    score: "mdi:star-outline",
    temperature: "mdi:thermometer",
    humidity: "mdi:water-percent",
};

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

/** What the pointer is on, a night or a range of the room's values, and where its tooltip goes in the card. */
interface Tip {
    date?: string;
    bin?: number;
    x: number;
    top: number;
    flip: boolean;
}

/** One of last night's tiles. */
interface Tile {
    /** The sensor behind it, by its translation key. */
    sensor: string;
    name: string;
    /** The whole name, where the tile's own is a shorter one. */
    long?: string;
    value: TemplateResult | string;
    level?: Level;
    points?: number;
    most?: number;
    /** The night's least and greatest value, where there are no points. */
    range?: string;
}

/**
 * The locales Home Assistant's number format setting asks for, as its own frontend reads it: `numberFormatToLocale`, except
 * none, which `formatNumberToParts` writes in en-US without grouping.
 */
function numberLocale(hass: HomeAssistant | undefined, language: string): string | string[] | undefined {
    switch (hass?.locale?.number_format) {
        case "comma_decimal":
            return ["en-US", "en"];
        case "decimal_comma":
            return ["de", "es", "it"];
        case "space_comma":
            return ["fr", "sv", "cs"];
        case "quote_decimal":
            return ["de-CH"];
        case "none":
            return "en-US";
        case "system":
            return undefined;
        default:
            return language;
    }
}

export class ResmedMyairSleepCard extends LitElement {
    static styles = cardStyles;

    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: SleepCardConfig;
    @state() private nights?: Night[];
    /** Why there are no nights: the sensor isn't a machine's, or the integration didn't answer. */
    @state() private error?: "wrong" | "unavailable";
    /** What the viewer picked on the card itself, over the config's starting choice. */
    @state() private picked: { metric?: Metric; line?: Room | "none"; room?: Room; hidden?: Level[]; night?: string } = {};
    @state() private narrow = false;
    /** The room the chart has, which it is drawn for. */
    @state() private plot = { width: 0, height: 0 };
    /** The session's times fit inside its bar. */
    @state() private trackWidth = 0;
    @state() private lineFit: LineFit = { rest: "words", label: true };
    @state() private tip?: Tip;
    private fetchedFor?: string;
    /** The machine's sensors, and the sensor and the registry they were looked up with. */
    private machine?: { entity: string; entities: HomeAssistant["entities"]; ids: string[] };
    private retry?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measure());
    private observed?: Element;
    /** The whole card, drawn in the line's dialog while it is open. */
    private inner?: ResmedMyairSleepCard;

    public constructor() {
        super();
        new ScrollFade(this, () => this.renderRoot.querySelectorAll<HTMLElement>(".look-scroll"));
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("resmed-myair-sleep-card-editor");
    }

    /** Offers the integration's first machine when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entity: (hass ? cardEntities(hass)[0] : undefined) ?? "" };
    }

    public setConfig(config: SleepCardConfig): void {
        const fail = (key: string, replacements?: Record<string, string>): never => {
            throw new Error(this.text(`error.${key}`, replacements));
        };
        const removed = [...REMOVED_OPTIONS.filter((option) => option in config), ...removedOptions(config)];
        if (removed.length) {
            fail("removed_options", { options: removed.join(", ") });
        }
        const oneOf =
            (allowed: readonly string[]) =>
            (value: unknown): boolean =>
                allowed.includes(value as string);
        const someOf =
            (allowed: readonly string[], least: number) =>
            (value: unknown): boolean =>
                Array.isArray(value) && value.length >= least && value.every(oneOf(allowed));
        const positive = (value: unknown): boolean => typeof value === "number" && value > 0;
        const whole = (value: unknown): boolean => positive(value) && Number.isInteger(value);
        const valid: Partial<Record<keyof SleepCardConfig, (value: unknown) => boolean>> = {
            entity: (value) => typeof value === "string",
            icon_color: (value) => typeof value === "boolean",
            view: oneOf(VIEWS),
            layout: oneOf(LAYOUTS),
            metrics_layout: oneOf(METRICS_LAYOUTS),
            room_chart: oneOf(ROOM_CHARTS),
            metric: oneOf(METRICS),
            room: oneOf(ROOMS),
            room_line: oneOf(LINES),
            metrics: someOf(METRICS, 1),
            rooms: someOf(ROOMS, 1),
            calendars: someOf(METRICS, 0),
            ahi_limit: positive,
            leak_limit: positive,
            usage_hours: positive,
            height: positive,
            days: whole,
            calendar_days: whole,
            rows: whole,
            list_rows: () => validListRows(config),
        };
        const wrong = Object.entries(valid).filter(([option, isValid]) => {
            const value = config[option as keyof SleepCardConfig];
            return value != null && !isValid(value);
        });
        if (wrong.length) {
            fail("invalid_option", { options: wrong.map(([option]) => option).join(", ") });
        }
        if (config.entity !== this.config?.entity) {
            this.nights = undefined;
            this.fetchedFor = undefined;
            this.error = undefined;
            window.clearTimeout(this.retry);
            this.retry = undefined;
        }
        this.picked = {};
        this.tip = undefined;
        this.config = withoutEmpty(config);
    }

    /** The card's height in 50 px units, as Home Assistant counts it, a pixel less so its own rounding takes no row more. */
    public getCardSize(): number {
        return (this.height() - 1) / 50;
    }

    public getGridOptions(): Record<string, unknown> {
        const config = this.config;
        // A section's full width, as three tiles and four segments need it, and no more, as more makes nothing clearer.
        const columns = { columns: 12, min_columns: 12, max_columns: 12 };
        if (!config) {
            return columns;
        }
        if (isLine(config)) {
            return { ...columns, rows: 1, min_rows: 1, max_rows: 1 };
        }
        // The ranges follow their number, which the layout tab calls automatic. The other views are so many rows.
        const follows =
            config.view === "room" && config.room_chart !== "scatter" && config.rows === undefined && config.height === undefined;
        return { ...columns, ...(follows ? {} : { rows: rowsFor(cardHeight(config, undefined, 0)) }), min_rows: leastRows(config) };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        document.addEventListener("pointerdown", this.touchedElsewhere);
        if (this.hass) {
            this.requestUpdate();
        }
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        document.removeEventListener("pointerdown", this.touchedElsewhere);
        this.stopFollowing();
        this.resizes?.disconnect();
        this.observed = undefined;
        // Off the page a dialog keeps its open attribute, and would come back open but no longer placed over the card.
        this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]")?.close();
        if (this.retry !== undefined) {
            window.clearTimeout(this.retry);
            this.retry = undefined;
            this.fetchedFor = undefined;
        }
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if ([...changed.keys()].some((key) => key !== "hass") || !this.config) {
            return true;
        }
        const previous = changed.get("hass") as HomeAssistant | undefined;
        return (
            !previous ||
            // A card moved to another place starts following its size again at its next render.
            !this.observed ||
            this.deviceEntities().some((id) => previous.states[id] !== this.hass?.states[id]) ||
            previous.entities !== this.hass?.entities ||
            previous.locale !== this.hass?.locale ||
            previous.language !== this.hass?.language
        );
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const line = isLine(this.config);
        const trouble = this.trouble(line);
        const body = trouble
            ? line
                ? html`<div class="look-line look-line-inset">${trouble}</div>`
                : html`${this.ownHeader()} ${trouble}`
            : this.nights
              ? this.shown(line, this.nights)
              : nothing;
        return html`
            <ha-card
                class="${this.narrow ? "narrow" : ""} ${line ? "line" : ""}"
                style="height: ${this.height()}px"
                @pointermove=${this.point}
                @pointerdown=${this.point}
                @pointerleave=${this.unpoint}
            >
                ${body} ${trouble ? nothing : this.tooltip()}
            </ha-card>
            ${
                line
                    ? html`<dialog
                          class="look-dialog"
                          aria-label=${this.lineTitle()}
                          @close=${this.dialogClosed}
                          @click=${this.dialogClick}
                      ></dialog>`
                    : nothing
            }
        `;
    }

    /** What keeps the card from showing anything: no sensor chosen, one that is gone or isn't a machine's, or no answer. */
    private trouble(beside: boolean): TemplateResult | undefined {
        const entity = this.config?.entity;
        if (!entity) {
            return problem("setup", this.text("error.no_entity"), { beside });
        }
        const ids = [entity];
        if (!this.hass?.states[entity]) {
            return problem("missing", this.text("error.not_found"), { ids, beside });
        }
        if (this.error === "wrong") {
            return problem("missing", this.text("error.wrong_entity"), { ids, beside });
        }
        return this.error ? problem("unavailable", this.text("error.unavailable"), { beside }) : undefined;
    }

    private shown(line: boolean, nights: Night[]): TemplateResult {
        if (nights.length) {
            return line ? this.line(nights) : this.content(this.view(), nights);
        }
        const none = nothingToShow(NO_NIGHTS_ICON, this.text("common.no_nights"));
        return line ? html`<div class="look-line look-line-inset">${none}</div>` : html`${this.head(this.viewTitle())} ${none}`;
    }

    /** The title the view has without one of its own. */
    private viewTitle(): string {
        const view = this.view();
        return view === "nights" ? this.nightsTitle() : this.text(`view.${view}`);
    }

    private lineTitle(): string {
        return titleOf(this.config ?? {}, "") || this.text("view.last_night");
    }

    protected updated(changed: PropertyValues): void {
        void this.fetch();
        if (this.inner && changed.has("hass")) {
            this.inner.hass = this.hass;
        }
        const card = this.renderRoot.querySelector("ha-card");
        if (card && card !== this.observed) {
            this.resizes?.disconnect();
            // Its border box, as measuring changes the padding, which would call the observer again.
            this.resizes?.observe(card, { box: "border-box" });
            this.observed = card;
        }
        markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
        if ([...changed.keys()].some((key) => key !== "tip")) {
            this.measure();
        }
    }

    // ---- Data ----

    private async fetch(): Promise<void> {
        const hass = this.hass;
        const entity = this.config?.entity;
        if (!hass?.callWS || !entity || !hass.states[entity] || this.retry !== undefined) {
            return;
        }
        // A new night or upload changes one of the machine's sensors, though not always the card's own.
        const key = [entity, ...this.deviceEntities().map((id) => hass.states[id]?.last_updated ?? "")].join("|");
        if (key === this.fetchedFor) {
            return;
        }
        this.fetchedFor = key;
        try {
            const result = await hass.callWS<{ nights: Night[] }>({ type: "resmed_myair_sleep/nights", entity_id: entity });
            if (key === this.fetchedFor) {
                this.nights = result.nights;
                this.error = undefined;
            }
        } catch (error) {
            if (key !== this.fetchedFor) {
                return;
            }
            if ((error as { code?: string })?.code === "not_found") {
                this.error = "wrong";
                return;
            }
            this.error = "unavailable";
            this.retry = window.setTimeout(() => {
                this.retry = undefined;
                this.fetchedFor = undefined;
                this.error = undefined;
            }, RETRY);
        }
    }

    /**
     * The card's sensor and the other sensors of its machine, found through its device in the registry. They are looked up
     * again only when the registry changes, as it can have thousands of entities and this is asked at every state change.
     */
    private deviceEntities(): string[] {
        const entity = this.config?.entity ?? "";
        const entities = this.hass?.entities;
        if (this.machine?.entity !== entity || this.machine.entities !== entities) {
            const device = entities?.[entity]?.device_id;
            const ids = device
                ? Object.values(entities ?? {}).flatMap((entry) => (entry?.device_id === device ? [entry.entity_id] : []))
                : [entity];
            this.machine = { entity, entities, ids };
        }
        return this.machine.ids;
    }

    // ---- Settings ----

    private view(): View {
        return this.config?.view ?? "last_night";
    }

    private limits(): Limits {
        return {
            ahi_limit: this.config?.ahi_limit ?? DEFAULT_LIMITS.ahi_limit,
            leak_limit: this.config?.leak_limit ?? DEFAULT_LIMITS.leak_limit,
            usage_hours: this.config?.usage_hours ?? DEFAULT_LIMITS.usage_hours,
        };
    }

    /** The figures the card has. */
    private metrics(): Metric[] {
        return metricsOf(this.config ?? {});
    }

    private metric(): Metric {
        const metrics = this.metrics();
        const asked = this.picked.metric ?? this.config?.metric;
        return asked && metrics.includes(asked) ? asked : (metrics[0] ?? "ahi");
    }

    private roomLine(): Room | "none" {
        return this.picked.line ?? this.config?.room_line ?? "temperature";
    }

    private room(): Room {
        const rooms = roomsOf(this.config ?? {});
        const asked = this.picked.room ?? this.config?.room;
        return asked && rooms.includes(asked) ? asked : (rooms[0] ?? "temperature");
    }

    /** The days the card's charts cover, oldest first, or its calendar's. */
    private window(nights: Night[], days = this.config?.days ?? DEFAULT_DAYS): { date: string; night?: Night }[] {
        return nightsIn(nights, windowEnd(nights, this.today()), days);
    }

    private windowNights(nights: Night[]): Night[] {
        return this.window(nights).flatMap(({ night }) => (night ? [night] : []));
    }

    /** The card's height. The ranges are counted for the room's value that has the most of them, so choosing one moves nothing. */
    private height(): number {
        const config = this.config;
        if (!config) {
            return rowsHeight(LAST_NIGHT.preferred);
        }
        const nights = config.view === "room" && config.room_chart !== "scatter" ? this.windowNights(this.nights ?? []) : [];
        return cardHeight(config, this.layout, Math.max(0, ...roomsOf(config).map((room) => bins(nights, room).length)));
    }

    // ---- Views ----

    private content(view: View, nights: Night[]): TemplateResult {
        if (view === "last_night") {
            return this.lastNight(nights);
        }
        if (view === "nights") {
            if (asCharts(this.config as SleepCardConfig)) {
                return this.smallCharts(nights);
            }
            return this.config?.calendars?.includes(this.metric()) ? this.calendar(nights) : this.bars(nights);
        }
        return this.config?.room_chart === "scatter" ? this.scatterView(nights) : this.binsView(nights);
    }

    /** The card's header. The icon takes a `state` colour unless the configuration switches it off. */
    private head(own: string, aside: TemplateResult | string = "", state?: string): TemplateResult | typeof nothing {
        const config = this.config as SleepCardConfig;
        if (!hasHeader(config)) {
            return nothing;
        }
        const title = titleOf(config, own);
        return html`<div class="look-header">
            ${this.disc(iconOf(config), config.icon_color === false ? undefined : state)}
            <span class="look-title" title=${title}>${title}</span
            >${typeof aside === "string" ? (aside ? html`<span class="aside">${aside}</span>` : nothing) : aside}${this.closeButton()}
        </div>`;
    }

    private disc(icon: string, state?: string): TemplateResult | typeof nothing {
        return icon
            ? html`<div class="look-disc" style=${state ? `--look-state: ${state}` : nothing}><ha-icon icon=${icon}></ha-icon></div>`
            : nothing;
    }

    /** The header over a problem, with only the icon and the title that the configuration itself has, and a dialog's button. */
    private ownHeader(): TemplateResult | typeof nothing {
        const title = titleOf(this.config ?? {}, "");
        const icon = this.config?.icon?.trim() ?? "";
        return title || icon || this.inDialog()
            ? html`<div class="look-header">
                  ${this.disc(icon)} <span class="look-title" title=${title || nothing}>${title}</span> ${this.closeButton()}
              </div>`
            : nothing;
    }

    /** Whether this is the whole card in a line's dialog, which then has the dialog's close button in its header. */
    private inDialog(): boolean {
        return this.hasAttribute("in-dialog");
    }

    private closeButton(): TemplateResult | typeof nothing {
        const label = this.text("common.close");
        return this.inDialog()
            ? html`<button class="close" title=${label} aria-label=${label} @click=${() => this.closest("dialog")?.close()}>
                  <ha-icon icon="mdi:close"></ha-icon>
              </button>`
            : nothing;
    }

    /** The control that chooses what the whole card shows, when there is something to choose. */
    private segments<T extends Metric | Room>(
        options: T[],
        chosen: T,
        pick: (value: T) => void,
        label: (value: T) => string,
    ): TemplateResult | typeof nothing {
        if (options.length < 2) {
            return nothing;
        }
        return segments(
            options.map((value) => ({ value, name: label(value), icon: ICONS[value] })),
            chosen,
            pick,
        );
    }

    private metricSegments(): TemplateResult | typeof nothing {
        return this.segments(
            this.metrics(),
            this.metric(),
            (metric) => (this.picked = { ...this.picked, metric }),
            (metric) => this.text(`metric.${metric}`),
        );
    }

    private roomSegments(): TemplateResult | typeof nothing {
        return this.segments(
            roomsOf(this.config ?? {}),
            this.room(),
            (room) => (this.picked = { ...this.picked, room }),
            (room) => this.text(`room.${room}`),
        );
    }

    /** The nights view's title: the figure's name when there is only one. */
    private nightsTitle(): string {
        const metrics = this.metrics();
        return metrics.length === 1 ? this.text(`metric.${metrics[0]}`) : this.text("view.nights");
    }

    // ---- Last night ----

    private lastNight(nights: Night[]): TemplateResult {
        const stepped = steppedNights(nights);
        const newest = latestNight(nights) as Night;
        const picked = stepped.findIndex((night) => night.date === this.picked.night);
        const at = picked < 0 ? stepped.indexOf(newest) : picked;
        const night = stepped[at] ?? newest;
        const isNewest = night === newest;
        const date = `${this.weekdayLabel(night.date)} ${this.dayLabel(night.date)}`;
        const step = (by: number) => {
            const next = stepped[at + by];
            if (next) {
                this.picked = { ...this.picked, night: next === newest ? undefined : next.date };
            }
        };
        const arrow = (by: number, icon: string, key: string, disabled: boolean) =>
            html`<button class="arrow" ?disabled=${disabled} aria-label=${this.text(key)} title=${this.text(key)} @click=${() => step(by)}>
                <ha-icon icon=${icon}></ha-icon>
            </button>`;
        const aside = this.config?.night_arrows
            ? html`<div class="stepper">
                  ${arrow(-1, "mdi:chevron-left", "last.earlier", at === 0)}
                  <span class="date ${isNewest ? "" : "chosen"}">${date}</span>
                  ${arrow(1, "mdi:chevron-right", "last.later", isNewest)}
              </div>`
            : html`<span class="date">${date}</span>`;
        const large = this.height() >= rowsHeight(LAST_NIGHT.preferred);
        return html`
            ${this.head(this.text(isNewest ? "view.last_night" : "view.night"), aside, night.score ? this.color("score", night.score) : undefined)}
            <div class="night">${this.ring(night)} ${this.session(night)}</div>
            <div class="tiles ${large ? "large" : ""}">${this.tiles(night).map((tile) => this.tile(tile, large))}</div>
        `;
    }

    /** The score as a ring filled by it, in its level's colour. */
    private ring(night: Night): TemplateResult {
        const { size, line } = RING;
        const radius = (size - line) / 2;
        const length = 2 * Math.PI * radius;
        const score = night.score;
        const color = this.color("score", score);
        const label = `${this.text("metric.score")} ${this.number(score, 0)}`;
        return this.tappable(
            "score",
            html`<svg width=${size} height=${size} aria-hidden="true">
                    <circle class="ring-track" cx=${size / 2} cy=${size / 2} r=${radius} stroke-width=${line}></circle>
                    <circle
                        class="ring-fill"
                        cx=${size / 2}
                        cy=${size / 2}
                        r=${radius}
                        stroke-width=${line}
                        stroke-dasharray="${(length * (score ?? 0)) / 100} ${length}"
                        style="stroke: ${color}${score ? "" : "; opacity: 0"}"
                    ></circle>
                </svg>
                <span>${this.number(score, 0)}</span>`,
            "ring",
            label,
        );
    }

    /** The night from 20:00 to noon, with the session as a bar on it and its times in the bar, or beside a short one. */
    private session(night: Night): TemplateResult {
        const { from, to, every } = NIGHT;
        const hours = Array.from({ length: (to - from) / every + 1 }, (_, index) => from + index * every);
        let bar: TemplateResult = html`<span class="no-session">${this.text("last.no_session")}</span>`;
        const place = sessionBar(night, this.zone());
        if (place && night.start && night.end) {
            const { left, width } = place;
            const times = [this.time(night.start), this.time(night.end)];
            const inside = (width / 100) * this.trackWidth >= times.join("").length * SESSION_TEXT.character + SESSION_TEXT.rest;
            const beside = left + width / 2 < 50 ? `left: calc(${left + width}% + 6px)` : `right: calc(${100 - left}% + 6px)`;
            bar = html`<span class="session" style="left: ${left}%; width: ${width}%"
                    >${inside ? times.map((time) => html`<span>${time}</span>`) : nothing}</span
                >${inside || !this.trackWidth ? nothing : html`<span class="session-beside" style=${beside}>${times.join("–")}</span>`}`;
        }
        return html`<div class="timeline">
            <div class="track">${hours.slice(1, -1).map((hour) => html`<i style="left: ${placeOfHour(hour)}%"></i>`)} ${bar}</div>
            <div class="hours">
                ${hours.map((hour) => html`<span style="left: ${placeOfHour(hour)}%">${String(hour % 24).padStart(2, "0")}</span>`)}
            </div>
        </div>`;
    }

    private tiles(night: Night): Tile[] {
        const limits = this.limits();
        const usage = night.usage_minutes;
        const range = (least: number | undefined, most: number | undefined, decimals: number) =>
            least === undefined || most === undefined ? "–" : `${this.number(least, decimals)}–${this.number(most, decimals)}`;
        const withUnit = (value: number | undefined, decimals: number, unit: string) =>
            html`${this.number(value, decimals)}${value === undefined ? nothing : html`<small>${unit}</small>`}`;
        const [h, min] = [this.text("common.hours"), this.text("common.minutes")];
        return [
            {
                sensor: "ahi",
                name: this.text("metric.ahi"),
                value: this.number(night.ahi, 1),
                level: level("ahi", night.ahi, limits),
                points: night.ahi_score,
                most: POINTS.ahi,
            },
            {
                sensor: "usage",
                name: this.text("metric.usage"),
                value:
                    usage === undefined
                        ? "–"
                        : html`${Math.floor(usage / 60)}<small>${h}</small> ${String(usage % 60).padStart(2, "0")}<small>${min}</small>`,
                level: level("usage", metricValue(night, "usage"), limits),
                points: night.usage_score,
                most: POINTS.usage,
            },
            {
                sensor: "leak",
                name: this.text("metric.leak"),
                value: withUnit(night.leak, 1, "L/min"),
                level: level("leak", night.leak, limits),
                points: night.leak_score,
                most: POINTS.leak,
            },
            {
                sensor: "mask_pairs",
                name: this.text("last.mask_pairs_short"),
                long: this.text("last.mask_pairs"),
                value: this.number(night.mask_pairs, 0),
                points: night.mask_score,
                most: POINTS.mask,
            },
            {
                sensor: "temperature",
                name: this.text("room.temperature"),
                value: withUnit(night.temperature, 1, this.temperatureUnit()),
                range: range(night.temperature_min, night.temperature_max, 1),
            },
            {
                sensor: "humidity",
                name: this.text("room.humidity"),
                value: withUnit(night.humidity, 0, "%"),
                range: range(night.humidity_min, night.humidity_max, 0),
            },
        ];
    }

    /** A tile: large, with its points as a line or its range under the value, or low, with its points in the corner. */
    private tile(tile: Tile, large: boolean): TemplateResult {
        const { points, most } = tile;
        const color = tile.level ? LEVEL_COLORS[tile.level] : "var(--secondary-text-color)";
        const over = tile.level === "high" || tile.level === "bad";
        const given = most === undefined ? undefined : `${points ?? "–"}/${most}`;
        const under = given === undefined ? tile.range : `${given} ${this.text("last.points_short")}`;
        return this.tappable(
            tile.sensor,
            html`<span class="tile-head"
                    ><span class="tile-name" title=${tile.long ?? tile.name}>${tile.name}</span
                    >${!large && given ? html`<span>${given}</span>` : nothing}</span
                >
                <span class="tile-value" style=${over ? `color: ${color}` : ""}>${tile.value}</span>
                ${
                    large && most !== undefined
                        ? html`<span class="progress"
                              ><i style="width: ${((points ?? 0) / most) * 100}%; background-color: ${color}"></i
                          ></span>`
                        : nothing
                }
                ${large ? html`<span class="tile-under">${under}</span>` : nothing}`,
            "tile",
        );
    }

    /** Last night in one row. It opens the whole card in a dialog. */
    private line(nights: Night[]): TemplateResult {
        const night = latestNight(nights) as Night;
        const score = night.score;
        const limits = this.limits();
        const tone = (metric: Metric) => {
            const mark = level(metric, metricValue(night, metric), limits);
            return mark === "high" || mark === "bad" ? mark : undefined;
        };
        const usage = this.value("usage", metricValue(night, "usage"));
        return html`<div
            class="look-line look-line-inset tap look-fit-${this.lineFit.rest}"
            role="button"
            tabindex="0"
            aria-haspopup="dialog"
            aria-label="${this.lineTitle()}, ${this.text("metric.score")} ${this.number(score, 0)}, ${usage}"
            @click=${this.openDialog}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    this.openDialog();
                }
            }}
        >
            <span class="look-disc score ${(score ?? 0) > 99 ? "wide" : ""}" style="--look-state: ${this.color("score", score)}"
                ><span
                    >${this.number(score, 0)}${score === undefined ? nothing : html`<small>${this.text("last.points_short")}</small>`}</span
                ></span
            >
            <span class="look-line-main">${usage}</span>
            ${lineRest(
                [
                    {
                        long: `${this.text("metric.ahi")} ${this.number(night.ahi, 1)}`,
                        short: this.number(night.ahi, 1),
                        icon: ICONS.ahi,
                        tone: tone("ahi"),
                    },
                    {
                        long: `${this.text("metric.leak")} ${this.value("leak", night.leak)}`,
                        short: this.number(night.leak, 1),
                        icon: ICONS.leak,
                        tone: tone("leak"),
                    },
                ],
                this.lineFit,
            )}
        </div>`;
    }

    private readonly openDialog = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog");
        const line = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!dialog || !line || dialog.open || !this.config) {
            return;
        }
        const inner = document.createElement("resmed-myair-sleep-card") as ResmedMyairSleepCard;
        // The whole card, without what makes it the line or holds it to a height.
        const full: Partial<SleepCardConfig> = { ...this.config };
        for (const key of ["layout", "rows", "height", "grid_options", "layout_options"] as const) {
            delete full[key];
        }
        inner.setConfig(full as SleepCardConfig);
        inner.hass = this.hass;
        // The nights are here already, so the dialog opens with them.
        inner.nights = this.nights;
        inner.fetchedFor = this.fetchedFor;
        inner.toggleAttribute("in-dialog", true);
        this.inner = inner;
        dialog.replaceChildren(inner);
        dialog.showModal();
        placeDialog(dialog, line);
        void inner.updateComplete.then(() => dialog.open && placeDialog(dialog, line));
        window.addEventListener("resize", this.place);
        window.addEventListener("scroll", this.place, true);
    };

    private readonly place = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog");
        const line = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (dialog?.open && line) {
            placeDialog(dialog, line);
        }
    };

    private stopFollowing(): void {
        window.removeEventListener("resize", this.place);
        window.removeEventListener("scroll", this.place, true);
    }

    private readonly dialogClosed = (): void => {
        this.stopFollowing();
        this.renderRoot.querySelector("dialog")?.replaceChildren();
        this.inner = undefined;
        this.renderRoot.querySelector<HTMLElement>(".look-line")?.focus();
    };

    /** A tap on the backdrop, outside the dialog's box, closes it. */
    private readonly dialogClick = (event: MouseEvent): void => {
        const dialog = event.currentTarget as HTMLDialogElement;
        const box = dialog.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (event.target === dialog && outside) {
            dialog.close();
        }
    };

    // ---- The figures' own sensors ----

    /** The machine's sensor with a translation key, or undefined for one that is disabled or not there. */
    private sensor(key: string): string | undefined {
        return this.deviceEntities().find((id) => this.hass?.entities?.[id]?.translation_key === key && this.hass.states[id]);
    }

    /** A part that stands for a sensor, which a tap opens, or the part alone when there is nothing to open. */
    private tappable(key: string, content: TemplateResult, part: string, label?: string): TemplateResult {
        const entityId = this.sensor(key);
        if (!entityId) {
            return html`<div class=${part} aria-label=${label ?? nothing}>${content}</div>`;
        }
        const open = () => this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
        return html`<div
            class="${part} tap"
            role="button"
            tabindex="0"
            aria-label=${label ?? nothing}
            @click=${open}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    open();
                }
            }}
        >
            ${content}
        </div>`;
    }

    // ---- The nights ----

    /** The nights of the window, each as a bar of the figure, coloured by its level. */
    private bars(nights: Night[]): TemplateResult {
        const metric = this.metric();
        const days = this.window(nights);
        const line = this.roomLine();
        return html`
            ${this.head(this.nightsTitle())} ${this.metricSegments()}
            <div class="chart">
                ${
                    this.plot.width
                        ? barChart(this.barsOf(days, metric), {
                              ...this.barOptions(metric),
                              ...this.plot,
                              legend: html`<div class="look-plate look-legend legend">${this.legendEntries(metric)}</div>`,
                              dates: this.dateLabels(days.map(({ date }) => date)),
                              line:
                                  line === "none"
                                      ? undefined
                                      : {
                                            values: days.map(({ night }) => (used(night) ? night?.[line] : undefined)),
                                            color: ROOM_COLORS[line],
                                            label: (value) => `${this.number(value, 0)}${line === "temperature" ? "°" : "%"}`,
                                        },
                          })
                        : nothing
                }
            </div>
            <div class="look-pills">
                ${LINES.map(
                    (value) =>
                        html`<button
                            class="look-pill ${value === line ? "on" : ""}"
                            aria-pressed=${value === line}
                            @click=${() => (this.picked = { ...this.picked, line: value })}
                        >
                            ${this.text(`room.${value}`)}
                        </button>`,
                )}
            </div>
        `;
    }

    /** What each colour means for a figure, the last one with its unit. A usage of none has no bar, and the calendar names it. */
    private ranges(metric: Metric): [Level, string][] {
        const { ahi_limit, leak_limit, usage_hours } = this.limits();
        const number = (value: number) => this.limit(value);
        const over = (limit: number, most: number, unit: string): [Level, string][] => [
            ["good", `< ${number(limit)}`],
            ["high", `${number(limit)}–${number(most)}`],
            ["bad", `> ${number(most)}${unit}`],
        ];
        switch (metric) {
            case "ahi":
                return over(ahi_limit, badOver("ahi", this.limits()), "");
            case "leak":
                return over(leak_limit, badOver("leak", this.limits()), " L/min");
            case "usage":
                return [
                    ["good", `≥ ${number(usage_hours)} h`],
                    ["high", `< ${number(usage_hours)} h`],
                ];
            case "score":
                return [
                    ["good", "≥ 80"],
                    ["high", "60–79"],
                    ["bad", "< 60"],
                ];
        }
    }

    private legendEntries(metric: Metric): TemplateResult[] {
        return this.ranges(metric).map(([value, label]) => html`<span class=${value}>${label}</span>`);
    }

    private barOptions(metric: Metric) {
        return {
            hovered: this.tip?.date,
            goal: this.goal(metric),
            cut: cutOver(metric, this.limits()),
            number: (value: number) => this.number(value, value % 1 ? 1 : 0),
            unit: this.unit(metric),
        };
    }

    private smallCharts(nights: Night[]): TemplateResult {
        const days = this.window(nights);
        const metrics = this.metrics();
        const count = metrics.length;
        const height = Math.floor((this.plot.height - AXIS - count * SMALL_LABEL - (count - 1) * SMALL_GAP) / count);
        return html`
            ${this.head(this.nightsTitle())}
            <div class="chart">
                ${
                    this.plot.width && height > 0
                        ? metrics.map((metric, index) => {
                              const last = index === count - 1;
                              return html`<div class="small-label">
                                      <span>${this.text(`metric.${metric}`)}</span><span class="legend">${this.legendEntries(metric)}</span>
                                  </div>
                                  ${barChart(this.barsOf(days, metric), {
                                      ...this.barOptions(metric),
                                      width: this.plot.width,
                                      height: height + (last ? AXIS : 0),
                                      dates: last ? this.dateLabels(days.map(({ date }) => date)) : undefined,
                                  })}`;
                          })
                        : nothing
                }
            </div>
        `;
    }

    private calendar(nights: Night[]): TemplateResult {
        const metric = this.metric();
        const limits = this.limits();
        const days = this.window(nights, this.config?.calendar_days ?? DEFAULT_CALENDAR_DAYS);
        const byDate = new Map(days.map((day) => [day.date, day.night]));
        // The newest month first, so it is in view at the top left however far back the calendar reaches.
        const months = [...new Set(days.map(({ date }) => date.slice(0, 7)))].reverse();
        const weekdays = Array.from({ length: 7 }, (_, index) =>
            dateFormat(this.language(), { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + index))),
        );
        const cell = (date: string) => {
            if (!byDate.has(date)) {
                return html`<div class="day outside"></div>`;
            }
            const night = byDate.get(date);
            const unused = !used(night);
            const mark = unused ? undefined : level(metric, metricValue(night, metric), limits);
            const label = [this.dayLabel(date), ...this.nightLines(night, [metric]).map((line) => `${line.name} ${line.value}`)].join(", ");
            return html`<div class="day hit ${unused ? "unused" : (mark ?? "")}" data-date=${date} role="img" aria-label=${label}>
                <span>${Number(date.slice(8))}</span>
            </div>`;
        };
        return html`
            ${this.head(this.nightsTitle(), this.text("calendar.compliance", { value: String(compliance(nights, complianceEnd(nights, this.today()), limits)) }))}
            ${this.metricSegments()}
            <div class="months look-scroll" @scroll=${this.unpoint}>
                ${guard([nights, this.config, this.picked, this.today(), this.hass?.locale, this.hass?.language], () =>
                    months.map((month) => {
                        const first = `${month}-01`;
                        const { blanks, dates } = monthDays(month, days[0]?.date ?? first);
                        return html`<div class="month">
                            <div class="month-name">${this.monthLabel(first)}</div>
                            <div class="grid">${weekdays.map((day) => html`<div class="weekday">${day}</div>`)}</div>
                            <div class="grid">${Array.from({ length: blanks }, () => html`<div></div>`)} ${dates.map(cell)}</div>
                        </div>`;
                    }),
                )}
            </div>
            <div class="legend">${this.legendEntries(metric)}<span class="unused">${this.text("calendar.unused")}</span></div>
        `;
    }

    // ---- Sleep and the room ----

    private scatterView(nights: Night[]): TemplateResult {
        const room = this.room();
        const limits = this.limits();
        const points = roomNights(this.windowNights(nights), room);
        const hidden = this.picked.hidden ?? [];
        const isHidden = (night: Night): boolean => {
            const leak = level("leak", night.leak, limits);
            return leak !== undefined && hidden.includes(leak);
        };
        // An entry hides its nights' dots, and shows them again.
        const legend = html`<div class="look-plate look-legend legend">
            <span>${this.text("metric.leak")}</span>
            ${this.ranges("leak").map(
                ([value, label]) =>
                    html`<button
                        class="${value} ${hidden.includes(value) ? "off" : ""}"
                        aria-pressed=${!hidden.includes(value)}
                        @click=${() =>
                            (this.picked = {
                                ...this.picked,
                                hidden: hidden.includes(value) ? hidden.filter((other) => other !== value) : [...hidden, value],
                            })}
                    >
                        ${label}
                    </button>`,
            )}
        </div>`;
        return html`
            ${this.head(this.text("view.room"), this.text("room.nights", { count: String(points.length) }))} ${this.roomSegments()}
            <div class="chart">
                ${
                    !points.length
                        ? html`<div class="look-plot empty">${nothingToShow(ICONS[room], this.text("room.empty"), { middle: true })}</div>`
                        : this.plot.width
                          ? scatter(
                                points.map((night) => ({
                                    date: night.date,
                                    x: night[room] as number,
                                    y: night.ahi as number,
                                    color: this.color("leak", night.leak),
                                    hidden: isHidden(night),
                                })),
                                {
                                    ...this.plot,
                                    step: roomStep(room),
                                    goal: limits.ahi_limit,
                                    unit: this.text("metric.ahi"),
                                    legend,
                                    number: (value) => this.number(value, value % 1 ? 1 : 0),
                                    xLabel: (value) => `${this.number(value, 0)}${room === "temperature" ? "°" : " %"}`,
                                },
                            )
                          : nothing
                }
            </div>
        `;
    }

    private binRange(bin: Bin): string {
        return `${this.number(bin.from, 0)}–${this.number(bin.to, 0)} ${this.room() === "temperature" ? this.temperatureUnit() : "%"}`;
    }

    private binsView(nights: Night[]): TemplateResult {
        const room = this.room();
        const limits = this.limits();
        const list = bins(this.windowNights(nights), room);
        const most = Math.max(2 * limits.ahi_limit, ...list.map((bin) => bin.average));
        const count = list.reduce((sum, bin) => sum + bin.count, 0);
        return html`
            ${this.head(this.text("view.room"), this.text("room.nights", { count: String(count) }))} ${this.roomSegments()}
            ${
                list.length
                    ? html`<div class="ranges">
                          <div class="bins-head">
                              <span>${this.text(`room.${room}`)}</span><span class="legend">${this.legendEntries("ahi")}</span
                              ><span>${this.text("room.ahi_nights")}</span>
                          </div>
                          <div class="bins look-scroll" @scroll=${this.unpoint}>
                              ${list.map(
                                  (bin) =>
                                      html`<div class="bin hit" data-bin=${bin.from}>
                                          <span class="muted">${this.binRange(bin)}</span>
                                          <span class="meter"
                                              ><i
                                                  style="width: ${(bin.average / most) * 100}%; background-color: ${LEVEL_COLORS[level("ahi", bin.average, limits) ?? "good"]}"
                                              ></i
                                          ></span>
                                          <span class="bin-value"
                                              >${this.number(bin.average, 1)} <span class="muted">· ${bin.count}</span></span
                                          >
                                      </div>`,
                              )}
                          </div>
                      </div>`
                    : nothingToShow(ICONS[room], this.text("room.empty"))
            }
        `;
    }

    // ---- The tooltip ----

    /** A night or a range under the pointer. A touch keeps its tooltip until the next touch elsewhere. */
    private readonly point = (event: PointerEvent): void => {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const hit = (event.target as Element).closest?.<HTMLElement | SVGElement>(".hit");
        if (!card || !hit) {
            if (this.tip && event.type === "pointerdown") {
                this.tip = undefined;
            } else if (event.pointerType !== "touch") {
                this.tip = undefined;
            }
            return;
        }
        const { date, bin } = hit.dataset;
        // A column's tooltip is level with the top of its own chart, anything else's with itself.
        const part = hit.localName === "rect" ? hit.closest(".look-plot")! : hit;
        const box = card.getBoundingClientRect();
        const scale = box.width / card.offsetWidth || 1;
        const place = tooltipPosition(hit.getBoundingClientRect(), box, part.getBoundingClientRect().top, scale);
        const tip: Tip = { date, bin: bin === undefined ? undefined : Number(bin), ...place };
        const height = TIP.edges + TIP.line * (1 + this.tipLines(tip).length);
        tip.top = Math.max(TIP.edge, Math.min(tip.top, card.offsetHeight - height - TIP.edge));
        if (JSON.stringify(tip) !== JSON.stringify(this.tip)) {
            this.tip = tip;
        }
    };

    private readonly unpoint = (event: Event): void => {
        if (!(event instanceof PointerEvent) || event.pointerType !== "touch") {
            this.tip = undefined;
        }
    };

    private readonly touchedElsewhere = (event: PointerEvent): void => {
        if (this.tip && !event.composedPath().includes(this)) {
            this.tip = undefined;
        }
    };

    /** A night's values for the figures asked, or that it wasn't used. */
    private nightLines(night: Night | undefined, metrics: Metric[]): { name: string; value: string; color?: string }[] {
        if (!used(night)) {
            return [{ name: this.text("calendar.unused"), value: "" }];
        }
        return metrics.map((metric) => {
            const value = metricValue(night, metric);
            return { name: this.text(`metric.${metric}`), value: this.value(metric, value), color: this.color(metric, value) };
        });
    }

    /** What the tooltip says under its heading: the figures its view shows, and the room's value where that is drawn too. */
    private tipLines(tip: Tip): { name: string; value: string; color?: string }[] {
        const nights = this.nights ?? [];
        if (tip.bin !== undefined) {
            const bin = bins(this.windowNights(nights), this.room()).find(({ from }) => from === tip.bin);
            return bin
                ? [
                      { name: this.text("room.average_ahi"), value: this.number(bin.average, 1) },
                      { name: this.text("room.range_ahi"), value: `${this.number(bin.least, 1)}–${this.number(bin.most, 1)}` },
                      { name: this.text("room.nights_label"), value: String(bin.count) },
                  ]
                : [];
        }
        const night = nights.find(({ date }) => date === tip.date);
        const roomValue = (room: Room | "none", color?: string) =>
            room === "none" || !used(night) || night?.[room] === undefined
                ? []
                : [{ name: this.text(`room.${room}`), value: this.roomValue(room, night[room]), color }];
        if (this.view() === "room") {
            return [...this.nightLines(night, ["ahi", "leak"]), ...roomValue(this.room())];
        }
        if (asCharts(this.config as SleepCardConfig)) {
            return this.nightLines(night, this.metrics());
        }
        const line = this.config?.calendars?.includes(this.metric()) ? "none" : this.roomLine();
        return [...this.nightLines(night, [this.metric()]), ...(line === "none" ? [] : roomValue(line, ROOM_COLORS[line]))];
    }

    private tooltip(): TemplateResult | typeof nothing {
        const tip = this.tip;
        const lines = tip ? this.tipLines(tip) : [];
        if (!tip || !lines.length) {
            return nothing;
        }
        const bin = tip.bin === undefined ? undefined : { from: tip.bin, to: tip.bin + roomStep(this.room()) };
        const heading = bin ? this.binRange(bin as Bin) : `${this.weekdayLabel(tip.date!)} ${this.dayLabel(tip.date!)}`;
        return html`<div class="look-tip" role="tooltip" style="${tip.flip ? "right" : "left"}: ${tip.x}px; top: ${tip.top}px">
            <div class="tip-heading">${heading}</div>
            ${lines.map(
                (line) =>
                    html`<div class="tip-line">
                        ${line.color ? html`<i style="background: ${line.color}"></i>` : nothing}<span>${line.name}</span>${line.value ? html`<b>${line.value}</b>` : nothing}
                    </div>`,
            )}
        </div>`;
    }

    /** A figure's colour by its level. */
    private color(metric: Metric, value: number | undefined): string {
        const mark = level(metric, value, this.limits());
        return mark ? LEVEL_COLORS[mark] : "var(--secondary-text-color)";
    }

    private barsOf(days: { date: string; night?: Night }[], metric: Metric): Bar[] {
        return days.map(({ date, night }) => {
            // A night without use is stored as zeros.
            const value = used(night) ? metricValue(night, metric) : undefined;
            return { date, value, color: this.color(metric, value) };
        });
    }

    private goal(metric: Metric): { value: number; label: string } | undefined {
        const limits = this.limits();
        switch (metric) {
            case "ahi":
                return { value: limits.ahi_limit, label: this.text("goal.below", { value: this.limit(limits.ahi_limit) }) };
            case "leak":
                return {
                    value: limits.leak_limit,
                    label: this.text("goal.below", { value: `${this.limit(limits.leak_limit)} L/min` }),
                };
            case "usage":
                return {
                    value: limits.usage_hours,
                    label: this.text("goal.at_least", { value: `${this.limit(limits.usage_hours)} h` }),
                };
            default:
                return undefined;
        }
    }

    /** What a metric's scale is in, where its name alone doesn't say it. */
    private unit(metric: Metric): string | undefined {
        return metric === "usage" ? "h" : metric === "leak" ? "L/min" : undefined;
    }

    /** About five dates under the bars, by the bars' index. */
    private dateLabels(dates: string[]): Map<number, string> {
        const step = Math.max(1, Math.ceil(dates.length / Math.max(2, Math.floor(this.plot.width / 70))));
        return new Map(dates.flatMap((date, index) => (index % step === 0 ? [[index, this.dayLabel(date)] as [number, string]] : [])));
    }

    // ---- Measuring ----

    /**
     * What follows the card's size: its padding, the chart's room, and how the segments and the line fit. None changes its
     * height. Measured in the observer and after a render, not in the next frame, so a resized card is never painted half
     * settled.
     */
    private measure(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card?.offsetWidth || !this.config) {
            return;
        }
        this.narrow = card.offsetWidth < NARROW_PX;
        const chart = card.querySelector<HTMLElement>(".chart");
        if (chart && (chart.clientWidth !== this.plot.width || chart.clientHeight !== this.plot.height)) {
            this.plot = { width: chart.clientWidth, height: chart.clientHeight };
        }
        this.trackWidth = card.querySelector<HTMLElement>(".track")?.clientWidth ?? this.trackWidth;
        fitSegments(card);
        if (isLine(this.config) && card.querySelector(".look-line")) {
            const fit = measureLine(card, this.lineFit);
            if (fit.rest !== this.lineFit.rest) {
                this.lineFit = fit;
            }
        }
    }

    // ---- Formats ----

    private zone(): string | undefined {
        return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : undefined;
    }

    private today(): string {
        return dateFormat("en-CA", { timeZone: this.zone(), year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    }

    /** A limit with the decimals it was set with, two at the most. */
    private limit(value: number): string {
        const decimals = [0, 1].find((count) => Number(value.toFixed(count)) === value) ?? 2;
        return this.number(value, decimals);
    }

    /** A time by the profile's clock. "system" follows the browser's own locale, as Home Assistant itself does. */
    private time(iso: string): string {
        const format = this.hass?.locale?.time_format;
        const hourCycle =
            format === "12"
                ? "h12"
                : format === "24"
                  ? "h23"
                  : format === "system"
                    ? dateFormat(undefined, { hour: "numeric" }).resolvedOptions().hourCycle
                    : undefined;
        return dateFormat(this.language(), {
            timeZone: this.zone(),
            hour: "2-digit",
            minute: "2-digit",
            hourCycle,
        }).format(new Date(iso));
    }

    private dayLabel(date: string): string {
        return dateFormat(this.language(), { timeZone: "UTC", day: "numeric", month: "numeric" }).format(new Date(`${date}T00:00:00Z`));
    }

    private weekdayLabel(date: string): string {
        return dateFormat(this.language(), { timeZone: "UTC", weekday: "short" }).format(new Date(`${date}T00:00:00Z`));
    }

    private monthLabel(date: string): string {
        return dateFormat(this.language(), { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${date}T00:00:00Z`));
    }

    private number(value: number | undefined, decimals: number): string {
        if (value === undefined) {
            return "–";
        }
        return numberFormat(numberLocale(this.hass, this.language()), {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
            useGrouping: this.hass?.locale?.number_format !== "none",
        }).format(value);
    }

    private duration(minutes: number): string {
        return this.text("common.duration", { hours: String(Math.floor(minutes / 60)), minutes: String(minutes % 60).padStart(2, "0") });
    }

    private value(metric: Metric, value: number | undefined): string {
        if (value === undefined) {
            return "–";
        }
        switch (metric) {
            case "usage":
                return this.duration(Math.round(value * 60));
            case "leak":
                return `${this.number(value, 1)} L/min`;
            case "score":
                return this.number(value, 0);
            default:
                return this.number(value, 1);
        }
    }

    private roomValue(room: Room, value: number | undefined): string {
        return room === "temperature" ? `${this.number(value, 1)} ${this.temperatureUnit()}` : `${this.number(value, 0)} %`;
    }

    /** The unit of the machine's temperature sensor, which is the room's own sensor's. */
    private temperatureUnit(): string {
        const id = this.deviceEntities().find((entity) => this.hass?.entities?.[entity]?.translation_key === "temperature");
        const unit = id ? this.hass?.states[id]?.attributes.unit_of_measurement : undefined;
        return typeof unit === "string" ? unit : "°C";
    }

    private text(key: string, replacements: Record<string, string> = {}): string {
        let text = translate(this.language(), key);
        for (const [name, value] of Object.entries(replacements)) {
            text = text.replaceAll(`{${name}}`, value);
        }
        return text;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

/** A configuration without the options left empty in YAML, which mean the same as ones left out. The title keeps its say. */
function withoutEmpty(config: SleepCardConfig): SleepCardConfig {
    return Object.fromEntries(Object.entries(config).filter(([, value]) => value !== null)) as unknown as SleepCardConfig;
}

if (!customElements.get("resmed-myair-sleep-card")) {
    console.info(
        `%c  RESMED-MYAIR-SLEEP-CARD \n%c  ${CARD_VERSION}    `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );

    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "resmed-myair-sleep-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/resmed_myair_sleep#sleep-card",
        preview: true,
    });
    customElements.define("resmed-myair-sleep-card", ResmedMyairSleepCard);
}

declare global {
    interface HTMLElementTagNameMap {
        "resmed-myair-sleep-card": ResmedMyairSleepCard;
    }
}
