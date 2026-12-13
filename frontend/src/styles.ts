/** The card's styles: the shared looks it uses, then its own parts in the order the views draw them. */
import { css } from "lit";

import { fadeStyles } from "./fade";
import { lookDialog, lookHeader, lookLine, lookPills, lookPlot, lookScroll, lookTip } from "./look";
import { AXIS, BIN, BINS_HEAD, PART_GAP, SMALL_GAP, SMALL_LABEL } from "./size";

export const cardStyles = [
    lookHeader,
    lookScroll,
    lookPills,
    lookLine,
    lookPlot,
    lookTip,
    lookDialog,
    fadeStyles,
    css`
        :host {
            display: block;
            --sleep-good: var(--sleep-good-color, var(--success-color, #43a047));
            --sleep-high: var(--sleep-high-color, var(--warning-color, #ffa600));
            --sleep-bad: var(--sleep-bad-color, var(--error-color, #db4437));
            --sleep-session: var(--sleep-score-color, var(--primary-color, #03a9f4));
            --sleep-temperature: var(--sleep-temperature-color, #9c6ade);
            --sleep-humidity: var(--sleep-humidity-color, var(--info-color, #039be5));
            --plot-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            --plot-ground: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            --plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            --sleep-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
            --sleep-slide: 0.6s ease-out;
        }
        ha-card {
            display: flex;
            flex-direction: column;
            gap: ${PART_GAP}px;
            box-sizing: border-box;
            position: relative;
            padding: 16px;
            overflow: hidden;
            transition: none;
        }
        ha-card.narrow {
            padding: 12px;
        }
        ha-card.narrow > * {
            --look-pad: 12px;
        }
        ha-card.line {
            padding: 0;
            gap: 0;
        }
        ha-card > * {
            flex: none;
        }
        .message {
            font-size: 13px;
            color: var(--secondary-text-color);
        }
        ha-card.line > .message {
            padding: 16px 12px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .muted {
            color: var(--secondary-text-color);
        }
        .tap {
            cursor: pointer;
        }
        .tap:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* The header's right: the night's date, between arrows when asked for, or a small text. */
        .aside {
            flex: none;
            font-size: 12px;
            color: var(--secondary-text-color);
            white-space: nowrap;
        }
        .date {
            flex: none;
            font-size: 13px;
            color: var(--secondary-text-color);
            white-space: nowrap;
        }
        .date.chosen {
            color: var(--primary-color);
        }
        .stepper {
            flex: none;
            display: flex;
            align-items: center;
            margin-inline-end: -6px;
        }
        /* Centred on its capitals rather than its line box, so it is level with the chevrons. */
        .stepper .date {
            min-width: 64px;
            text-align: center;
            text-box: trim-both cap alphabetic;
        }
        .arrow {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            padding: 0;
            border: none;
            border-radius: 50%;
            background: none;
            color: var(--secondary-text-color);
            cursor: pointer;
            --mdc-icon-size: 20px;
        }
        .arrow:disabled {
            opacity: 0.3;
            cursor: default;
        }

        /* The control that chooses what the whole card shows. */
        .segments {
            display: flex;
            height: 28px;
            box-sizing: border-box;
            border: 1px solid var(--divider-color);
            border-radius: 14px;
            overflow: hidden;
        }
        .segment {
            flex: 1 1 0;
            min-width: 0;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            padding: 0 4px;
            border: none;
            background: none;
            font: inherit;
            font-size: 12px;
            line-height: 16px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            cursor: pointer;
            --mdc-icon-size: 16px;
        }
        .segment ha-icon {
            display: flex;
        }
        .segment.on {
            color: var(--primary-color);
            font-weight: 500;
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
        }
        /* Out of the flow, but still laid out, so its width can be measured. */
        .segments.icons .segment-name {
            position: absolute;
            visibility: hidden;
        }
        .arrow:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }
        /* Inside the control, which clips. An outer ring would lose its sides. */
        .segment:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
            border-radius: 14px;
        }

        /* Last night: the score's ring beside the night, whose track is level with the ring's centre. */
        .night {
            display: flex;
            align-items: flex-start;
            gap: 12px;
        }
        .ring {
            flex: none;
            position: relative;
            width: 46px;
            height: 46px;
            border-radius: 50%;
        }
        .ring svg {
            display: block;
            transform: rotate(-90deg);
        }
        .ring circle {
            fill: none;
        }
        .ring-track {
            stroke: var(--sleep-track);
        }
        .ring-fill {
            stroke-linecap: round;
            transition:
                stroke-dasharray var(--sleep-slide),
                stroke var(--sleep-slide);
        }
        .ring > span {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            font-weight: 600;
        }
        .timeline {
            flex: 1 1 auto;
            min-width: 0;
            margin-top: 9px;
        }
        .track {
            position: relative;
            height: 28px;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            border-radius: 7px;
            background: var(--plot-ground);
            overflow: hidden;
        }
        .track i {
            position: absolute;
            inset: 0 auto;
            width: 1px;
            background: var(--plot-grid);
        }
        .session {
            position: absolute;
            inset: 3px auto;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 5px;
            border: 1px solid var(--sleep-session);
            border-radius: 4px;
            background: color-mix(in srgb, var(--sleep-session) 35%, transparent);
            overflow: hidden;
        }
        .session,
        .session-beside,
        .no-session {
            font-size: 11px;
            white-space: nowrap;
        }
        .session-beside,
        .no-session {
            position: absolute;
            line-height: 26px;
        }
        .no-session {
            inset: 0;
            text-align: center;
            color: var(--secondary-text-color);
        }
        .hours {
            position: relative;
            height: ${AXIS}px;
            font-size: 10.5px;
            line-height: ${AXIS}px;
            color: var(--secondary-text-color);
        }
        .hours span {
            position: absolute;
            transform: translateX(-50%);
        }
        .hours span:first-child {
            transform: none;
        }
        .hours span:last-child {
            transform: translateX(-100%);
        }
        .tiles {
            flex: 1 1 0;
            min-height: 0;
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            grid-auto-rows: minmax(0, 1fr);
            gap: 8px;
            container-type: inline-size;
        }
        /* The hours' line ends in 4 px of its own air, and a low card needs it. */
        .tiles:not(.large) {
            margin-top: -6px;
        }
        .tile {
            min-width: 0;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 3px 7px;
            border-radius: 12px;
            background: var(--plot-ground);
            white-space: nowrap;
        }
        .tile-head {
            display: flex;
            justify-content: space-between;
            gap: 4px;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .tile-name {
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .tile-head > span + span,
        .tile-under {
            font-size: 11px;
        }
        /* Smaller on a narrow card, where the longest usage and leak would run over the tile. */
        .tile-value {
            font-size: min(20px, 6.2cqi);
            line-height: 24px;
            font-weight: 500;
        }
        .tile-value small {
            margin-inline-start: 2px;
            font-size: 11px;
            font-weight: 400;
            color: var(--secondary-text-color);
        }
        .tile-under {
            line-height: 14px;
            color: var(--secondary-text-color);
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .progress,
        .meter {
            display: block;
            border-radius: 99px;
            background: var(--sleep-track);
            overflow: hidden;
        }
        .progress {
            height: 4px;
            margin: 3px 0 2px;
        }
        .progress i,
        .meter i {
            display: block;
            height: 100%;
            border-radius: 99px;
            transition:
                width var(--sleep-slide),
                background-color var(--sleep-slide);
        }

        /* Last night in one row. */
        .look-line.tap:focus-visible {
            outline-offset: -2px;
            border-radius: calc(var(--ha-card-border-radius, 12px) - 1px);
        }
        .look-disc.score {
            color: var(--look-state);
            font-size: 14px;
            font-weight: 600;
            line-height: 32px;
        }
        .look-disc.wide {
            font-size: 12px;
        }
        .look-disc.score small {
            font-size: 10px;
            font-weight: 500;
            margin-inline-start: 1px;
            color: var(--primary-text-color);
        }
        .look-rest-long .high,
        .look-rest-item.high ha-icon {
            color: var(--sleep-high);
        }
        .look-rest-long .bad,
        .look-rest-item.bad ha-icon {
            color: var(--sleep-bad);
        }
        .look-dialog {
            padding: 0;
            overflow: auto;
        }
        /* The whole card in the dialog draws no frame of its own, as the dialog is its card. Set on the card, not on the
           dialog, whose own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        /* The charts. The chart takes what the other parts leave, and is drawn to fit. */
        .chart {
            flex: 1 1 0;
            min-height: 0;
            overflow: hidden;
        }
        svg {
            display: block;
            overflow: visible;
            font-family: inherit;
        }
        svg text {
            font-size: 10.5px;
            fill: var(--secondary-text-color);
        }
        svg .grid {
            stroke: var(--plot-grid);
        }
        svg .goal {
            stroke: var(--sleep-high);
            stroke-width: 1.2;
        }
        svg .hover {
            fill: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        svg rect.hit {
            fill: transparent;
        }
        svg .halo {
            fill: none;
            stroke: var(--card-background-color);
            stroke-width: 6px;
            stroke-linejoin: round;
            stroke-opacity: 0.85;
        }
        svg .dot {
            stroke: var(--card-background-color);
            stroke-width: 1.2px;
        }
        /* A cut bar's two gaps, in the card's colour. */
        svg .break {
            fill: none;
            stroke: var(--card-background-color);
            stroke-width: 2.5px;
        }
        .dots {
            position: absolute;
            inset: 0;
        }
        .number {
            left: 3px;
            font-variant-numeric: tabular-nums;
        }
        .number.right {
            left: auto;
            right: 3px;
        }
        .number.goal-label {
            color: var(--sleep-high);
        }
        .small-label {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            font-size: 12px;
            line-height: ${SMALL_LABEL}px;
            color: var(--secondary-text-color);
        }
        .look-plot + .small-label {
            margin-top: ${SMALL_GAP}px;
        }

        /* A legend: what each colour means. In a plot it is the shared plate at its top right. */
        .legend {
            display: flex;
            gap: 8px;
            font-size: 11px;
            line-height: 16px;
            color: var(--secondary-text-color);
            white-space: nowrap;
        }
        .legend.look-legend {
            top: 3px;
            right: 3px;
            line-height: 18px;
            pointer-events: auto;
        }
        .legend button {
            all: unset;
            cursor: pointer;
        }
        .legend button:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
            border-radius: 4px;
        }
        .legend button.off {
            opacity: 0.45;
            text-decoration: line-through;
        }
        .legend > [class]::before {
            content: "";
            display: inline-block;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-inline-end: 4px;
        }
        .legend .good::before {
            background: var(--sleep-good);
        }
        .legend .high::before {
            background: var(--sleep-high);
        }
        .legend .bad::before {
            background: var(--sleep-bad);
        }
        .legend .unused::before {
            background: color-mix(in srgb, var(--sleep-bad) 25%, transparent);
        }

        /* The calendar. */
        .months {
            flex: 1 1 0;
            min-height: 0;
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(136px, 1fr));
            align-content: start;
            gap: 8px;
        }
        .month {
            padding: 6px;
            border-radius: 7px;
            background: var(--plot-ground);
        }
        .month-name {
            margin-bottom: 4px;
            font-size: 12px;
            line-height: 16px;
            text-align: center;
            color: var(--secondary-text-color);
        }
        .month .grid {
            display: grid;
            grid-template-columns: repeat(7, minmax(0, 1fr));
            gap: 2px;
        }
        .weekday {
            font-size: 11px;
            line-height: 16px;
            text-align: center;
            color: var(--secondary-text-color);
        }
        .day {
            aspect-ratio: 1;
            display: grid;
            place-items: center;
            border-radius: 4px;
            font-size: 11px;
        }
        .day span {
            text-box: trim-both cap alphabetic;
        }
        .day.good {
            background: color-mix(in srgb, var(--sleep-good) 55%, transparent);
        }
        .day.high {
            background: color-mix(in srgb, var(--sleep-high) 60%, transparent);
        }
        .day.bad {
            background: color-mix(in srgb, var(--sleep-bad) 65%, transparent);
        }
        .day.unused {
            background: color-mix(in srgb, var(--sleep-bad) 12%, transparent);
        }

        /* The room's ranges. Their rows share what the card's last row leaves over. */
        .ranges {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
        }
        .bins-head {
            flex: none;
            display: flex;
            justify-content: space-between;
            gap: 8px;
            font-size: 11px;
            line-height: ${BINS_HEAD}px;
            white-space: nowrap;
            color: var(--secondary-text-color);
        }
        /* As wide as the ranges under it, so the legend starts where the meters do. */
        .bins-head > :first-child {
            flex: none;
            width: 78px;
        }
        .bins-head .legend {
            flex: 1 1 0;
            min-width: 0;
            overflow: hidden;
            gap: 6px;
            line-height: ${BINS_HEAD}px;
        }
        .bins {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
        }
        .bin {
            flex: 1 0 ${BIN}px;
            max-height: ${BIN + 16}px;
            display: grid;
            grid-template-columns: 78px minmax(0, 1fr) 64px;
            gap: 8px;
            align-items: center;
            font-size: 13px;
        }
        .meter {
            height: 8px;
        }
        .bin-value {
            font-weight: 600;
            text-align: end;
            white-space: nowrap;
        }
        .bin-value .muted {
            font-weight: 400;
        }

        /* The tooltip: a line for each value, with its colour. */
        .tip-heading {
            font-weight: 600;
        }
        .tip-line {
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .tip-line i {
            width: 8px;
            height: 8px;
            border-radius: 50%;
        }
        .tip-line b {
            margin-inline-start: auto;
            padding-inline-start: 10px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
        }

        @media (hover: hover) {
            .arrow:not(:disabled):hover,
            .ring.tap:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .arrow:not(:disabled):hover,
            .segment:not(.on):hover,
            .legend button:hover {
                color: var(--primary-text-color);
            }
            .tile.tap:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .ring-fill,
            .progress i,
            .meter i {
                transition: none;
            }
        }
    `,
];
