/**
 * The card's charts, drawn as SVG at the size they are given. What has a tooltip is a `hit` with its night's date, which the
 * card reads under the pointer.
 */
import { html, nothing, svg } from "lit";
import type { SVGTemplateResult, TemplateResult } from "lit";

import { AXIS } from "./size";

/** The chart's border on both sides. */
const BORDER = 2;
/** A number on a chart, and its gap to its line and to the chart's edge. */
const NUMBER_HEIGHT = 15;
const NUMBER_GAP = 3;
/** A label whose place is nearer than this to an axis's end is anchored to that end instead of centred. */
const LABEL_HALF = 18;
/** The room the scatter's dots leave to the numbers on the left, and to the right edge. */
const NUMBERS = 34;
const EDGE = 10;
/** The room a legend takes from a chart's top, with the gap around it. */
const LEGEND = 24;
/** The most of a chart's height kept clear for its legend. A lower chart has it over what it draws. */
const LEGEND_SHARE = 0.3;

const legendRoom = (plot: number): number => Math.min(LEGEND, plot * LEGEND_SHARE);

/** A label on an axis, kept inside its ends. */
function axisLabel(x: number, width: number, y: number, label: string): SVGTemplateResult {
    const anchor = x < LABEL_HALF ? "start" : x > width - LABEL_HALF ? "end" : "middle";
    return svg`<text class="axis" x=${anchor === "start" ? 0 : anchor === "end" ? width : x} y=${y} text-anchor=${anchor}>${label}</text>`;
}

/** A scale's number under its line. */
const numberAt = (y: number, label: string): TemplateResult =>
    html`<span class="look-plate number" style="top: ${y + NUMBER_GAP}px">${label}</span>`;

/** The goal's label over its line, or under it where the chart's top is too near, right of the scale's widest number. */
function goalLabel(y: number, label: string, widest: number, headroom: number): TemplateResult {
    const over = y - NUMBER_HEIGHT - NUMBER_GAP;
    const top = over < headroom + NUMBER_GAP ? y + NUMBER_GAP : over;
    return html`<span class="look-plate number goal-label" style="top: ${top}px; left: max(60px, calc(${widest}ch + 18px))"
        >${label}</span
    >`;
}

export interface Bar {
    /** The bar's night, for its tooltip. */
    date: string;
    value?: number;
    color: string;
}

interface Line {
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
    hovered?: string;
    /** A value over this is left out of the scale, and its bar is cut at the top where it doesn't fit. */
    cut?: number;
    number(value: number): string;
    /** Written after the scale's top number. */
    unit?: string;
    /** Inside the plot at its top, over the scale. */
    legend?: TemplateResult;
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
    const { goal, dates, line } = options;
    const hovered = bars.findIndex((bar) => bar.date === options.hovered);
    const width = options.width - BORDER;
    const plot = options.height - BORDER - (dates ? AXIS : 0);
    const values = bars.flatMap((bar) => (bar.value === undefined ? [] : [bar.value]));
    const { cut = Infinity } = options;
    const top = roundTop(Math.max(1, ...values.filter((value) => value <= cut), goal ? goal.value * 1.25 : 0));
    const headroom = options.legend ? legendRoom(plot) : 0;
    const y = (value: number): number => headroom + (1 - value / top) * (plot - headroom);
    const slot = width / Math.max(1, bars.length);
    const barWidth = Math.max(1, slot * 0.7);
    const scale = line && lineScale(line);
    const topLabel = [options.number(top), options.unit].filter(Boolean).join(" ");
    return html`<div class="look-plot" style="height: ${plot + BORDER}px">
            <svg width=${width} height=${plot} role="img">
                <line class="grid" x1="0" x2=${width} y1=${y(top / 2)} y2=${y(top / 2)}></line>
                ${headroom ? svg`<line class="grid" x1="0" x2=${width} y1=${headroom} y2=${headroom}></line>` : nothing}
                ${hovered < 0 ? nothing : svg`<rect class="hover" x=${hovered * slot} y="0" width=${slot} height=${plot}></rect>`}
                ${bars.map((bar, index) =>
                    bar.value === undefined
                        ? nothing
                        : svg`<rect x=${index * slot + (slot - barWidth) / 2} y=${Math.min(plot - 1, Math.max(headroom, y(bar.value)))} width=${barWidth}
                              height=${Math.min(plot - headroom, Math.max(1, plot - y(bar.value)))} rx=${Math.min(2, barWidth / 3)} fill=${bar.color}
                              fill-opacity=${line ? 0.5 : 1}></rect>
                              ${bar.value > top ? cutMark(index * slot + slot / 2, headroom, barWidth, bar.color) : nothing}`,
                )}
                ${goal ? svg`<line class="goal" x1="0" x2=${width} y1=${y(goal.value)} y2=${y(goal.value)}></line>` : nothing}
                ${line && scale ? lineOver(line, scale, { plot, headroom }, slot) : nothing}
                ${bars.map((bar, index) => svg`<rect class="hit" data-date=${bar.date} x=${index * slot} y="0" width=${slot} height=${plot}></rect>`)}
            </svg>
            ${numberAt(headroom, topLabel)} ${numberAt(y(top / 2), options.number(top / 2))}
            ${goal ? goalLabel(y(goal.value), goal.label, topLabel.length, headroom) : nothing}
            ${
                line && scale
                    ? html`<span class="look-plate number right" style="top: ${headroom + NUMBER_GAP}px">${line.label(scale.high)}</span
                          ><span class="look-plate number right" style="bottom: ${NUMBER_GAP}px">${line.label(scale.low)}</span>`
                    : nothing
            }
            ${options.legend ?? nothing}
        </div>
        ${
            dates
                ? html`<svg width=${options.width} height=${AXIS}>
                      ${[...dates].map(([index, label]) => axisLabel(index * slot + slot / 2 + 1, options.width, AXIS - 4, label))}
                  </svg>`
                : nothing
        }`;
}

/** A cut bar's mark at the plot's top: an arrow over a break of two slanted lines. */
function cutMark(x: number, y: number, width: number, color: string): SVGTemplateResult {
    const half = width / 2 + 3;
    return svg`<path class="break" d="M${x - half},${y + 13}l${2 * half},-5M${x - half},${y + 18}l${2 * half},-5"></path>
        <path d="M${x - 4},${y + 5}l4,-4l4,4" fill="none" stroke=${color} stroke-width="1.5"></path>`;
}

export interface Box {
    left: number;
    top: number;
    width: number;
}

/** A tooltip's gap to what it describes. */
const TIP_GAP = 6;

/**
 * Where the tooltip of a part goes in the card, in the card's own pixels when it is drawn at `scale`: beside the part, on
 * its right in the card's left half and, as `x` from the card's right edge, on its left in the right half, from `top` down.
 */
export function tooltipPosition(part: Box, card: Box, top: number, scale: number): { x: number; top: number; flip: boolean } {
    const middle = (part.left + part.width / 2 - card.left) / scale;
    const width = card.width / scale;
    const flip = middle > width / 2;
    const gap = part.width / scale / 2 + TIP_GAP;
    return { x: flip ? width - middle + gap : middle + gap, top: (top - card.top) / scale, flip };
}

/** A line's own scale, from a step under its least value to a step over its most. */
function lineScale(line: Line): { low: number; high: number } | undefined {
    const present = line.values.flatMap((value) => (value === undefined ? [] : [value]));
    return present.length ? { low: Math.floor(Math.min(...present)) - 1, high: Math.ceil(Math.max(...present)) + 1 } : undefined;
}

function lineOver(
    line: Line,
    { low, high }: { low: number; high: number },
    { plot, headroom }: { plot: number; headroom: number },
    slot: number,
): SVGTemplateResult {
    const y = (value: number): number => headroom + (1 - (value - low) / (high - low)) * (plot - headroom);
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
    /** The dot's night, for its tooltip. */
    date: string;
    x: number;
    y: number;
    color: string;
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
    legend: TemplateResult;
    number(value: number): string;
    xLabel(value: number): string;
}

export function scatter(points: Point[], options: ScatterOptions): TemplateResult {
    const { step } = options;
    const width = options.width - BORDER;
    const plot = options.height - BORDER - AXIS;
    const headroom = legendRoom(plot);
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
    return html`<div class="look-plot" style="height: ${plot + BORDER}px">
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
                            svg`<circle cx=${x(point.x)} cy=${y(point.y)} r="4.5" fill=${point.color} fill-opacity="0.85"
                                class="hit" data-date=${point.date}></circle>`,
                    )}
            </svg>
            ${options.legend}
        </div>
        <svg width=${options.width} height=${AXIS}>
            ${ticks.map((tick) => axisLabel(x(tick) + 1, options.width, AXIS - 4, options.xLabel(tick)))}
        </svg>`;
}
