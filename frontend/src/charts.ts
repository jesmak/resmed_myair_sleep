/** The card's charts, drawn as SVG at the width they are given. A bar chart's nights are hover columns for the card's tooltip, the scatter's dots carry theirs. */
import { html, nothing, svg } from "lit";
import type { SVGTemplateResult, TemplateResult } from "lit";

/** The room the x axis's labels take under a chart, and the chart's border on both sides. */
export const AXIS = 18;
const BORDER = 2;
/** A number on a chart, and its gap to its line and to the chart's edge. */
const NUMBER_HEIGHT = 15;
export const NUMBER_GAP = 3;
/** A label whose place is nearer than this to an axis's end is anchored to that end instead of centred. */
const LABEL_HALF = 18;
/** The room the scatter's dots leave to the numbers on the left, and to the right edge. */
const NUMBERS = 34;
const EDGE = 10;

/** A label on an axis, kept inside its ends. */
function axisLabel(x: number, width: number, y: number, label: string): SVGTemplateResult {
    const anchor = x < LABEL_HALF ? "start" : x > width - LABEL_HALF ? "end" : "middle";
    return svg`<text class="axis" x=${anchor === "start" ? 0 : anchor === "end" ? width : x} y=${y} text-anchor=${anchor}>${label}</text>`;
}

/** A scale's number under its line. */
const numberAt = (y: number, label: string): TemplateResult => html`<span class="number" style="top: ${y + NUMBER_GAP}px">${label}</span>`;

/** The goal's label over its line, or under it where the chart's top is too near, right of the scale's widest number. */
function goalLabel(y: number, label: string, widest: number): TemplateResult {
    const over = y - NUMBER_HEIGHT - NUMBER_GAP;
    const top = over < NUMBER_GAP ? y + NUMBER_GAP : over;
    return html`<span class="number goal-label" style="top: ${top}px; left: max(60px, calc(${widest}ch + 18px))">${label}</span>`;
}

export interface Bar {
    value?: number;
    color: string;
}

export interface Line {
    values: (number | undefined)[];
    color: string;
    /** The line's own scale, labelled on the right. */
    label(value: number): string;
}

export interface BarOptions {
    width: number;
    height: number;
    goal?: { value: number; label: string };
    /** Labels under some of the bars, by their index. */
    dates?: Map<number, string>;
    line?: Line;
    /** The night under the pointer, whose column is lit. */
    hovered?: number;
    number(value: number): string;
    /** Written after the scale's top number. */
    unit?: string;
}

/** The lowest round top for an axis holding `value`: 1, 2 or 5 times a power of ten, times four ticks. */
function roundTop(value: number): number {
    const step = value / 4;
    const power = 10 ** Math.floor(Math.log10(step || 1));
    const nice = [1, 2, 2.5, 5, 10].find((factor) => factor * power >= step) ?? 10;
    return nice * power * 4;
}

/** The bars on their ground, with the scales' numbers over them and the dates under them. */
export function barChart(bars: Bar[], options: BarOptions): TemplateResult {
    const { goal, dates, line, hovered } = options;
    const width = options.width - BORDER;
    const plot = options.height - BORDER - (dates ? AXIS : 0);
    const values = bars.flatMap((bar) => (bar.value === undefined ? [] : [bar.value]));
    const top = roundTop(Math.max(1, ...values, goal ? goal.value * 1.25 : 0));
    const y = (value: number): number => (1 - value / top) * plot;
    const slot = width / Math.max(1, bars.length);
    const barWidth = Math.max(1, slot * 0.7);
    const scale = line && lineScale(line);
    const topLabel = [options.number(top), options.unit].filter(Boolean).join(" ");
    return html`<div class="plot" style="height: ${plot + BORDER}px">
            <svg width=${width} height=${plot} role="img">
                <line class="grid" x1="0" x2=${width} y1=${y(top / 2)} y2=${y(top / 2)}></line>
                ${
                    hovered === undefined || hovered >= bars.length
                        ? nothing
                        : svg`<rect class="hover" x=${hovered * slot} y="0" width=${slot} height=${plot}></rect>`
                }
                ${bars.map((bar, index) =>
                    bar.value === undefined
                        ? nothing
                        : svg`<rect x=${index * slot + (slot - barWidth) / 2} y=${Math.min(plot - 1, y(bar.value))} width=${barWidth}
                              height=${Math.max(1, plot - y(bar.value))} rx=${Math.min(2, barWidth / 3)} fill=${bar.color}
                              fill-opacity=${line ? 0.5 : 1}></rect>`,
                )}
                ${goal ? svg`<line class="goal" x1="0" x2=${width} y1=${y(goal.value)} y2=${y(goal.value)}></line>` : nothing}
                ${line && scale ? lineOver(line, scale, plot, slot) : nothing}
                ${bars.map((_, index) => svg`<rect class="hit" data-index=${index} x=${index * slot} y="0" width=${slot} height=${plot}></rect>`)}
            </svg>
            ${numberAt(0, topLabel)} ${numberAt(y(top / 2), options.number(top / 2))}
            ${goal ? goalLabel(y(goal.value), goal.label, topLabel.length) : nothing}
            ${
                line && scale
                    ? html`<span class="number right" style="top: ${NUMBER_GAP}px">${line.label(scale.high)}</span
                          ><span class="number right" style="bottom: ${NUMBER_GAP}px">${line.label(scale.low)}</span>`
                    : nothing
            }
        </div>
        ${
            dates
                ? html`<svg width=${options.width} height=${AXIS}>
                      ${[...dates].map(([index, label]) => axisLabel(index * slot + slot / 2 + 1, options.width, AXIS - 4, label))}
                  </svg>`
                : nothing
        }`;
}

export interface Box {
    left: number;
    top: number;
    width: number;
}

/**
 * Where a hovered column's tooltip goes in the card, in the card's own pixels when it is drawn at `scale`: half a column
 * beside the column, on its right in the card's left half and, as `x` from the card's right edge, on its left in the
 * right half, level with the chart's top.
 */
export function tooltipPosition(column: Box, card: Box, chartTop: number, scale: number): { x: number; top: number; flip: boolean } {
    const middle = (column.left + column.width / 2 - card.left) / scale;
    const width = card.width / scale;
    const flip = middle > width / 2;
    const gap = column.width / scale;
    return { x: flip ? width - middle + gap : middle + gap, top: (chartTop - card.top) / scale, flip };
}

/** A line's own scale, from a step under its least value to a step over its most. */
function lineScale(line: Line): { low: number; high: number } | undefined {
    const present = line.values.flatMap((value) => (value === undefined ? [] : [value]));
    return present.length ? { low: Math.floor(Math.min(...present)) - 1, high: Math.ceil(Math.max(...present)) + 1 } : undefined;
}

function lineOver(line: Line, { low, high }: { low: number; high: number }, plot: number, slot: number): SVGTemplateResult {
    const y = (value: number): number => (1 - (value - low) / (high - low)) * plot;
    const x = (index: number): number => index * slot + slot / 2;
    let path = "";
    let drawing = false;
    line.values.forEach((value, index) => {
        if (value === undefined) {
            drawing = false;
            return;
        }
        path += `${drawing ? "L" : "M"}${x(index).toFixed(1)},${y(value).toFixed(1)}`;
        drawing = true;
    });
    // Drawn over a halo of the card's background, so it stands apart from the bars under it.
    return svg`<path class="halo" d=${path}></path>
        <path d=${path} fill="none" stroke=${line.color} stroke-width="2.5" stroke-linejoin="round"></path>
        ${line.values.map((value, index) =>
            value === undefined ? nothing : svg`<circle class="dot" cx=${x(index)} cy=${y(value)} r="2.6" fill=${line.color}></circle>`,
        )}`;
}

export interface Point {
    x: number;
    y: number;
    color: string;
    tooltip: string;
    /** Left undrawn, while the axes still make room for it. */
    hidden?: boolean;
}

export interface ScatterOptions {
    width: number;
    height: number;
    /** The x axis's labels fall on multiples of this. */
    step: number;
    goal?: number;
    /** Written after the y scale's top number. */
    unit: string;
    /** The room the legend takes from the chart's top. */
    headroom: number;
    legend: TemplateResult;
    number(value: number): string;
    xLabel(value: number): string;
}

export function scatter(points: Point[], options: ScatterOptions): TemplateResult {
    const { step, headroom } = options;
    const width = options.width - BORDER;
    const plot = options.height - BORDER - AXIS;
    const xs = points.map((point) => point.x);
    const low = Math.floor(Math.min(...xs) - step / 2);
    const high = Math.ceil(Math.max(...xs) + step / 2);
    const top = roundTop(Math.max(options.goal ? options.goal * 1.6 : 0, ...points.map((point) => point.y)));
    const x = (value: number): number => NUMBERS + ((value - low) / (high - low)) * (width - NUMBERS - EDGE);
    const y = (value: number): number => headroom + (1 - value / top) * (plot - headroom);
    const ticks: number[] = [];
    for (let tick = Math.ceil(low / step) * step; tick <= high; tick += step) {
        ticks.push(tick);
    }
    // Every other number is left out where they would touch.
    const quarters = y(0) - y(top / 4) < NUMBER_HEIGHT + NUMBER_GAP ? [1, 2] : [1, 2, 3, 4];
    const lines = quarters.map((quarter) => (top / quarters.length) * quarter);
    return html`<div class="plot" style="height: ${plot + BORDER}px">
            <svg width=${width} height=${plot} role="img">
                ${lines
                    .filter((tick) => y(tick) > 0)
                    .map((tick) => svg`<line class="grid" x1="0" x2=${width} y1=${y(tick)} y2=${y(tick)}></line>`)}
                ${ticks.map((tick) => svg`<line class="grid" x1=${x(tick)} x2=${x(tick)} y1="0" y2=${plot}></line>`)}
                ${
                    options.goal === undefined
                        ? nothing
                        : svg`<line class="goal" x1="0" x2=${width} y1=${y(options.goal)} y2=${y(options.goal)}></line>`
                }
            </svg>
            ${lines.map((tick) => numberAt(y(tick), tick === top ? `${options.number(tick)} ${options.unit}` : options.number(tick)))}
            <svg class="dots" width=${width} height=${plot}>
                ${points
                    .filter((point) => !point.hidden)
                    .map(
                        (point) =>
                            svg`<circle cx=${x(point.x)} cy=${y(point.y)} r="4.5" fill=${point.color} fill-opacity="0.85"><title>${point.tooltip}</title></circle>`,
                    )}
            </svg>
            ${options.legend}
        </div>
        <svg width=${options.width} height=${AXIS}>
            ${ticks.map((tick) => axisLabel(x(tick) + 1, options.width, AXIS - 4, options.xLabel(tick)))}
        </svg>`;
}

export interface TimelineOptions {
    width: number;
    /** The session's start and end as hours from the evening's midnight, so 23:30 is 23.5 and 07:15 the next morning 31.25. */
    start?: number;
    end?: number;
    startLabel: string;
    endLabel: string;
    hourLabel(hour: number): string;
}

/** The night from 20:00 to noon as a track, with the session as a bar on it. */
export function timeline(options: TimelineOptions): SVGTemplateResult {
    const { width } = options;
    const from = 20;
    const to = 36;
    const x = (hour: number): number => ((Math.min(to, Math.max(from, hour)) - from) / (to - from)) * width;
    const hours = [20, 24, 28, 32, 36];
    const bar =
        options.start === undefined || options.end === undefined
            ? nothing
            : svg`<rect class="session" x=${x(options.start)} y="4.5" width=${Math.max(2, x(options.end) - x(options.start))} height="19" rx="3"></rect>
                <text class="session-label" x=${x(options.start) + 6} y="18">${options.startLabel}</text>
                <text class="session-label" x=${x(options.end) - 6} y="18" text-anchor="end">${options.endLabel}</text>`;
    return svg`<svg width=${width} height="46" role="img">
        <rect class="night" x="0.5" y="0.5" width=${width - 1} height="27" rx="4.5"></rect>
        ${hours.slice(1, -1).map((hour) => svg`<line class="grid" x1=${x(hour)} x2=${x(hour)} y1="1" y2="27"></line>`)}
        ${hours.map((hour) => axisLabel(x(hour), width, 42, options.hourLabel(hour % 24)))}
        ${bar}
    </svg>`;
}
