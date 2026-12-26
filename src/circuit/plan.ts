// Works out where every line of the circuit goes. No drawing here, so the rules can be tested:
// lines only run flat or rise to the right at the brand's 58 degrees, and never cross the text.

export type Point = readonly [x: number, y: number];
export type Box = { left: number; top: number; right: number; bottom: number };

export type Trace = {
  points: Point[];
  /** Distance from the start to each point. */
  lengths: number[];
  /** 0 is the furthest line, 1 the closest. */
  tone: number;
  /** A square at each end that stops inside the picture. */
  pads: Point[];
};

export type Chip = { x: number; y: number; size: number; bits: number };
export type Circuit = { main: Trace; traces: Trace[]; chips: Chip[] };

export type Plan = {
  width: number;
  height: number;
  /** Where each step's level begins, from the lowest on the left to the highest on the right. */
  steps: Point[];
  /** Text the lines must keep away from. */
  keepOut: Box[];
  /** Free space under the main line, where each step's text goes. */
  below: number;
  spacing: number;
};

export const SLOPE = Math.tan((58 * Math.PI) / 180);
// Parallel lines stay parallel through a bend when each copy moves this much sideways.
const LEAN = Math.tan((29 * Math.PI) / 180);
const BLEED = 40;

/** The climb, moved `offset` up (or down when negative). `jog` hops to another offset on one level. */
function climb(
  { steps, width }: Plan,
  offset: number,
  jog?: { level: number; at: number; to: number },
): Point[] {
  const points: Point[] = [];
  let d = offset;
  steps.forEach(([x, y], level) => {
    const next = steps[level + 1];
    const start = level === 0 ? -BLEED : x - d * LEAN;
    const end = (shift: number) =>
      next
        ? next[0] - (y - next[1]) / SLOPE - shift * LEAN
        : width + BLEED + Math.abs(shift);
    points.push([start, y - d]);
    if (jog?.level === level) {
      const from = start + (end(d) - start) * jog.at;
      const rise = jog.to - d;
      if (rise > 0 && from + rise / SLOPE < end(jog.to)) {
        points.push([from, y - d], [from + rise / SLOPE, y - jog.to]);
        d = jog.to;
      }
    }
    points.push([end(d), y - d]);
  });
  return points;
}

/** The part of a path between two x positions. Paths always move right. */
function cut(points: Point[], from: number, to: number): Point[] {
  const result: Point[] = [];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1] as Point;
    const [bx, by] = points[i] as Point;
    if (bx <= from || ax >= to || bx <= ax) continue;
    const at = (x: number): Point => [
      x,
      ay + ((by - ay) * (x - ax)) / (bx - ax),
    ];
    if (!result.length) result.push(at(Math.max(ax, from)));
    result.push(at(Math.min(bx, to)));
  }
  return result;
}

const inside = ([x, y]: Point, box: Box) =>
  x > box.left && x < box.right && y > box.top && y < box.bottom;

/** The longest stretch of a path, in x, that touches no text and stays in the picture. */
function clearStretch(points: Point[], plan: Plan): [number, number] {
  const frame = { left: 0, top: 0, right: plan.width, bottom: plan.height };
  let best: [number, number] = [0, 0];
  let length = 0;
  let start: number | undefined;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1] as Point;
    const [bx, by] = points[i] as Point;
    const count = Math.max(1, Math.ceil((bx - ax) / 3));
    for (let n = 0; n <= count; n++) {
      const point: Point = [
        ax + ((bx - ax) * n) / count,
        ay + ((by - ay) * n) / count,
      ];
      const blocked = plan.keepOut.some((box) => inside(point, box));
      // Outside the frame is fine: it only means the line leaves the picture.
      if (blocked) start = undefined;
      else {
        start ??= point[0];
        const visible =
          Math.min(point[0], frame.right) - Math.max(start, frame.left);
        if (visible > 0 && visible >= length) {
          best = [start, point[0]];
          length = visible;
        }
      }
    }
  }
  return best;
}

function measure(points: Point[]): number[] {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1] as Point;
    const [bx, by] = points[i] as Point;
    lengths.push((lengths[i - 1] ?? 0) + Math.hypot(bx - ax, by - ay));
  }
  return lengths;
}

function trace(points: Point[], tone: number, { width }: Plan): Trace {
  const ends = [points[0], points.at(-1)] as Point[];
  return {
    points,
    lengths: measure(points),
    tone,
    pads: ends.filter(([x]) => x > 2 && x < width - 2),
  };
}

/** The same numbers every time, so the drawing never changes between visits. */
function dice(seed: number) {
  let state = seed;
  return (min = 0, max = 1) => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min);
  };
}

export function design(plan: Plan): Circuit {
  const { steps, width, height, spacing, below } = plan;
  const roll = dice(10);
  const traces: Trace[] = [];
  const chips: Chip[] = [];
  const last = steps.length - 1;
  const top = steps[last]?.[1] ?? 0;
  const bottom = steps[0]?.[1] ?? height;

  const groups: { first: number; count: number }[] = [];
  const group = (first: number, count: number, gap: number, tone: number) => {
    const offsets = Array.from(
      { length: count },
      (_, i) => first + i * spacing,
    );
    const paths = offsets.map((offset, i) => {
      // The lowest line of a group comes in from the gap under it.
      const enters = i === 0 && gap > spacing * 2;
      return enters
        ? climb(plan, offset - gap * 0.5, {
            level: Math.floor(roll(0, last + 0.99)),
            at: roll(0.25, 0.7),
            to: offset,
          })
        : climb(plan, offset);
    });
    const stretches = paths.map((path) => clearStretch(path, plan));
    const from = Math.max(...stretches.map(([start]) => start));
    const to = Math.min(...stretches.map(([, end]) => end));
    const startsInside = from > 0;
    const endsEarly = roll() < 0.3;
    const stop = endsEarly ? Math.min(to, width * roll(0.72, 0.96)) : to;

    paths.forEach((path, i) => {
      // Ends line up along the same 58 degrees as everything else.
      const slant = (i * spacing) / SLOPE;
      const points = cut(
        path,
        startsInside ? from + 14 + slant : from,
        stop < width ? stop - 14 - (count * spacing) / SLOPE + slant : stop,
      );
      if (
        points.length > 1 &&
        (points.at(-1)?.[0] ?? 0) - (points[0]?.[0] ?? 0) > 60
      ) {
        traces.push(trace(points, tone * roll(0.75, 1), plan));
      }
    });

    if (count > 2) groups.push({ first, count });
  };

  // Above the main line, close and dense.
  for (
    let offset = spacing * 2, gap = 0;
    offset < (steps[1]?.[1] ?? bottom);
  ) {
    const count = Math.floor(roll(2, 6.99));
    group(offset, count, gap, 1);
    gap = roll(2.6, 4.6) * spacing;
    offset += (count - 1) * spacing + gap;
  }
  // Under the text, further away.
  for (let offset = -below; offset > top - height - width * 0.2; ) {
    const count = Math.floor(roll(2, 5.99));
    const gap = roll(3, 6.5) * spacing;
    offset -= (count - 1) * spacing;
    group(offset, count, gap, 0.62);
    offset -= gap;
  }

  // Some groups pass through a chip, where nothing else gets in the way.
  for (const { first, count } of groups) {
    const size = (count - 1) * spacing + 18;
    for (let attempt = 0; attempt < 8; attempt++) {
      const [x, y] = steps[Math.floor(roll(0, last + 0.99))] as Point;
      const chip = {
        x: x + roll(0, width / steps.length),
        y: y - first - ((count - 1) * spacing) / 2,
        size,
        bits: Math.max(2, Math.floor((size - 10) / 8)),
      };
      if (fits(chip, count, plan, traces, chips)) {
        chips.push(chip);
        break;
      }
    }
  }

  return { main: trace(climb(plan, 0), 1, plan), traces, chips };
}

/** A chip needs its whole group to run flat through it, with no text, edge, line end or other chip near. */
function fits(
  { x, y, size }: Chip,
  count: number,
  { width, height, keepOut }: Plan,
  traces: Trace[],
  chips: Chip[],
): boolean {
  const half = size / 2;
  const [left, right, top, bottom] = [x - half, x + half, y - half, y + half];
  if (left < 16 || right > width - 16 || top < 12 || bottom > height - 12)
    return false;
  if (
    keepOut.some(
      (box) =>
        right > box.left &&
        left < box.right &&
        bottom > box.top &&
        top < box.bottom,
    )
  )
    return false;
  if (chips.some((other) => Math.hypot(other.x - x, other.y - y) < width / 6))
    return false;

  let through = 0;
  for (const { points } of traces) {
    const near = cut(points, left - 24, right + 24);
    const heights = near.map(([, lineY]) => lineY);
    if (Math.max(...heights) < top - 5 || Math.min(...heights) > bottom + 5)
      continue;
    const whole = (near.at(-1)?.[0] ?? 0) - (near[0]?.[0] ?? 0) > size + 47;
    if (!whole || new Set(heights).size > 1) return false;
    through++;
  }
  return through === count;
}

/** Distance along a trace where it reaches `x`. */
export function lengthAt({ points, lengths }: Trace, x: number): number {
  for (let i = 1; i < points.length; i++) {
    const [ax] = points[i - 1] as Point;
    const [bx] = points[i] as Point;
    if (x < bx) {
      const part = Math.max(0, (x - ax) / (bx - ax));
      const from = lengths[i - 1] ?? 0;
      return from + ((lengths[i] ?? 0) - from) * part;
    }
  }
  return lengths.at(-1) ?? 0;
}

export function pointAt({ points, lengths }: Trace, distance: number): Point {
  for (let i = 1; i < points.length; i++) {
    const from = lengths[i - 1] ?? 0;
    const to = lengths[i] ?? 0;
    if (distance <= to) {
      const part = to > from ? (distance - from) / (to - from) : 0;
      const [ax, ay] = points[i - 1] as Point;
      const [bx, by] = points[i] as Point;
      return [ax + (bx - ax) * part, ay + (by - ay) * part];
    }
  }
  return points.at(-1) as Point;
}
