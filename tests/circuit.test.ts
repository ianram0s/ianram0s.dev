import { describe, expect, test } from "bun:test";
import { design, type Plan, pointAt } from "../src/circuit/plan";

const text = (left: number, top: number, right: number, bottom: number) => ({
  left,
  top,
  right,
  bottom,
});

const plans: Record<string, Plan> = {
  desktop: {
    width: 1440,
    height: 900,
    steps: [
      [100, 553],
      [433, 405],
      [766, 256],
      [1100, 108],
    ],
    keepOut: [
      text(74, 82, 582, 318),
      text(94, 568, 308, 690),
      text(427, 420, 637, 515),
      text(760, 270, 980, 367),
      text(1094, 122, 1263, 218),
    ],
    below: 152,
    spacing: 7,
  },
  phone: {
    width: 390,
    height: 844,
    steps: [
      [0, 589],
      [113, 493],
      [226, 397],
      [339, 301],
    ],
    keepOut: [text(0, 79, 353, 247), text(0, 635, 390, 763)],
    below: 14,
    spacing: 6,
  },
};

describe.each(Object.entries(plans))("the circuit on a %s", (_, plan) => {
  const { main, traces, chips } = design(plan);

  test("fills the picture", () => {
    expect(traces.length).toBeGreaterThan(20);
  });

  test("only runs flat or rises at 58 degrees", () => {
    for (const { points } of [main, ...traces]) {
      points.slice(1).forEach(([x, y], i) => {
        const [fromX, fromY] = points[i] as (typeof points)[number];
        const angle = (Math.atan2(fromY - y, x - fromX) * 180) / Math.PI;
        expect([0, 58]).toContain(Math.round(angle * 100) / 100 + 0);
      });
    }
  });

  test("never crosses the text", () => {
    for (const trace of traces) {
      const total = trace.lengths.at(-1) ?? 0;
      for (let at = 0; at <= total; at += 2) {
        const [x, y] = pointAt(trace, at);
        const hit = plan.keepOut.some(
          (box) =>
            x > box.left && x < box.right && y > box.top && y < box.bottom,
        );
        expect(hit).toBe(false);
      }
    }
  });

  test("keeps chips apart from the text", () => {
    for (const { x, y, size } of chips) {
      for (const box of plan.keepOut) {
        const apart =
          x + size / 2 <= box.left ||
          x - size / 2 >= box.right ||
          y + size / 2 <= box.top ||
          y - size / 2 >= box.bottom;
        expect(apart).toBe(true);
      }
    }
  });

  test("is the same on every visit", () => {
    expect(design(plan)).toEqual(design(plan));
  });
});
