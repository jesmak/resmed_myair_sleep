import { html, render } from "lit";
import { describe, expect, it } from "vitest";

import { barChart, scatter, tooltipPosition } from "../src/charts";

describe("tooltipPosition", () => {
    const card = { left: 100, top: 50, width: 400 };

    it("puts the tooltip on the right of a column in the card's left half", () => {
        expect(tooltipPosition({ left: 150, top: 120, width: 4 }, card, 130, 1)).toEqual({ x: 60, top: 80, flip: false });
    });

    it("puts it on the left of a column in the right half, measured from the card's right edge", () => {
        expect(tooltipPosition({ left: 450, top: 120, width: 4 }, card, 130, 1)).toEqual({ x: 56, top: 80, flip: true });
    });

    it("keeps a column on the middle line on the right", () => {
        expect(tooltipPosition({ left: 298, top: 120, width: 4 }, card, 130, 1).flip).toBe(false);
    });

    it("gives the card's own pixels when the card is drawn scaled", () => {
        const drawn = { left: 100, top: 50, width: 200 };
        expect(tooltipPosition({ left: 125, top: 85, width: 2 }, drawn, 90, 0.5)).toEqual({ x: 60, top: 80, flip: false });
        expect(tooltipPosition({ left: 275, top: 85, width: 2 }, drawn, 90, 0.5)).toEqual({ x: 56, top: 80, flip: true });
    });
});

describe("the charts' labels", () => {
    const number = (value: number) => String(value);
    const draw = (template: unknown) => {
        const root = document.createElement("div");
        render(template, root);
        return root;
    };
    const goalTop = (height: number) =>
        parseFloat(
            draw(
                barChart([{ date: "2026-09-01", value: 2, color: "green" }], {
                    width: 300,
                    height,
                    goal: { value: 5, label: "below 5" },
                    number,
                }),
            ).querySelector<HTMLElement>(".goal-label")!.style.top,
        );

    it("anchors a date near an end of the axis to that end, and centres the rest", () => {
        const bars = Array.from({ length: 30 }, (_, index) => ({ date: String(index), value: 1, color: "green" }));
        const dates = new Map([
            [0, "1.9."],
            [15, "16.9."],
            [29, "30.9."],
        ]);
        const anchors = [...draw(barChart(bars, { width: 300, height: 170, dates, number })).querySelectorAll("text.axis")].map((label) =>
            label.getAttribute("text-anchor"),
        );
        expect(anchors).toEqual(["start", "middle", "end"]);
    });

    it("puts the goal's label over its line, and under it where the chart's top is too near", () => {
        // The scale's top is 8, so the line is at 3/8 of the plot: 63 px of 168, and 14.25 px of 38.
        expect(goalTop(170)).toBe(63 - 18);
        expect(goalTop(40)).toBe(14.25 + 3);
    });

    it("draws nights without a value as no bars, and a line without values as no line or scale", () => {
        const chart = draw(
            barChart(
                [
                    { date: "a", color: "green" },
                    { date: "b", color: "green" },
                ],
                {
                    width: 300,
                    height: 170,
                    line: { values: [undefined, undefined], color: "purple", label: number },
                    number,
                },
            ),
        );
        expect(chart.querySelectorAll("rect:not(.hit)")).toHaveLength(0);
        expect(chart.querySelectorAll("path, .number.right")).toHaveLength(0);
        expect(chart.querySelectorAll("rect.hit")).toHaveLength(2);
    });

    it("keeps the scatter's dots under its legend's room, and leaves out every other number in a low chart", () => {
        const points = [
            { date: "a", x: 20, y: 8, color: "green" },
            { date: "b", x: 21, y: 0, color: "green" },
        ];
        const options = { width: 300, step: 1, unit: "AHI", legend: html``, number, xLabel: number };
        const high = draw(scatter(points, { ...options, height: 220 }));
        // The highest dot is at the scale's top, the lowest on the plot's floor of 200 px.
        expect([...high.querySelectorAll("circle")].map((dot) => dot.getAttribute("cy"))).toEqual(["24", "200"]);
        expect(high.querySelectorAll(".number")).toHaveLength(4);
        expect(draw(scatter(points, { ...options, height: 80 })).querySelectorAll(".number")).toHaveLength(2);
    });

    it("leaves a night over the cut out of the scale and marks its bar, and draws one that fits whole", () => {
        const bars = (value: number) => [
            { date: "a", value: 4, color: "green" },
            { date: "b", value, color: "red" },
        ];
        const options = { width: 300, height: 170, goal: { value: 5, label: "below 5" }, cut: 50, number };
        const far = draw(barChart(bars(72), options));
        expect(far.querySelector(".number")!.textContent).toBe("8");
        expect(far.querySelectorAll(".break")).toHaveLength(1);
        const high = draw(barChart(bars(48), options));
        expect(high.querySelector(".number")!.textContent).toBe("80");
        expect(high.querySelectorAll(".break")).toHaveLength(0);
    });

    it("ends the bars, a cut one too, under the legend", () => {
        const chart = draw(
            barChart([{ date: "a", value: 99, color: "red" }], { width: 300, height: 170, cut: 50, number, legend: html`<i></i>` }),
        );
        expect(chart.querySelector("rect:not(.hit)")!.getAttribute("y")).toBe("24");
    });
});
