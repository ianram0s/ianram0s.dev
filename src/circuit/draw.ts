// Draws the circuit and moves it with the scroll. The visitor's scroll is the approval: a step is only
// built when they get to it.
import {
  type Box,
  type Circuit,
  design,
  lengthAt,
  type Plan,
  type Point,
  pointAt,
  SLOPE,
  type Trace,
} from "./plan";

type Pulse = { trace: Trace; at: number; speed: number; size: number };

const AWAKE = 4600; // Everything rests within 5 seconds without a scroll or a pointer.
const wide = matchMedia("(min-width: 64rem)");

export function startCircuit(section: HTMLElement) {
  const canvas = section.querySelector("canvas");
  const title = section.querySelector("h2");
  const list = section.querySelector("ol");
  const context = canvas?.getContext("2d");
  if (!canvas || !context || !title || !list) return;

  const stage = canvas.parentElement as HTMLElement;
  const items = [...list.children] as HTMLElement[];
  const style = getComputedStyle(section);
  const color = (name: string) => style.getPropertyValue(`--i0-${name}`).trim();
  const ink = {
    surface: color("surface"),
    plan: color("line"),
    line: color("field-line"),
    light: color("text"),
    ember: color("accent"),
  };

  let plan: Plan;
  let circuit: Circuit;
  let backdrop: HTMLCanvasElement;
  let ratio = 1;
  let knots: number[] = [];
  let shown = -1; // The progress on screen, which follows the real one smoothly.
  let lastInput = 0;
  let lastFrame = 0;
  let pulses: Pulse[] = [];
  let pointer: Point | undefined;
  let frame = 0;
  let resting = false;

  const pinned = () => getComputedStyle(stage).position === "sticky";

  function layout() {
    if (!canvas || !context || !title || !list) return;
    const frameBox = stage.getBoundingClientRect();
    const { width, height } = frameBox;
    const box = (element: HTMLElement, margin: number): Box => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const rect = range.getBoundingClientRect();
      return {
        left: rect.left - frameBox.left - margin,
        right: rect.right - frameBox.left + margin,
        top: rect.top - frameBox.top - margin,
        bottom: rect.bottom - frameBox.top + margin,
      };
    };

    if (wide.matches) {
      const rects = items.map((item) => item.getBoundingClientRect());
      plan = {
        width,
        height,
        steps: rects.map(
          (rect): Point => [rect.left - frameBox.left, rect.top - frameBox.top],
        ),
        keepOut: [box(title, 26), ...items.map((item) => box(item, 6))],
        below: Math.max(...rects.map((rect) => rect.height)) + 22,
        spacing: 7,
      };
    } else {
      // On a phone the text sits above and below, and the climb takes the space between them.
      const titleBox = box(title, 22);
      const listBox = box(list, 22);
      const gaps = items.length - 1;
      const space = listBox.top - titleBox.bottom - 52;
      // Tall phones have room to spare, so the levels keep a minimum width and the climb is centered.
      const widest = width - items.length * width * 0.13;
      const rise = Math.max(20, Math.min(space, widest * SLOPE) / gaps);
      const low = (listBox.top + titleBox.bottom + gaps * rise) / 2;
      const level = (width - (gaps * rise) / SLOPE) / items.length;
      plan = {
        width,
        height,
        steps: items.map(
          (_, i): Point => [i * (level + rise / SLOPE), low - i * rise],
        ),
        keepOut: [
          { ...titleBox, left: 0 },
          { ...listBox, left: 0, right: width },
        ],
        below: 14,
        spacing: 6,
      };
    }

    circuit = design(plan);
    const xs = plan.steps.map(([x]) => x);
    knots = [(xs[0] ?? 0) + 40, ...xs.slice(1), width * 1.25];
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pulses = [];

    // What is not built yet stays visible as a faint plan. It never changes, so it is drawn once.
    backdrop = document.createElement("canvas");
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const back = backdrop.getContext("2d");
    if (back) {
      back.scale(ratio, ratio);
      back.strokeStyle = ink.plan;
      back.fillStyle = ink.plan;
      for (const trace of [...circuit.traces, circuit.main]) {
        path(back, trace);
        back.stroke();
        for (const pad of trace.pads) square(back, pad, 5);
      }
      for (const chip of circuit.chips) frameChip(back, chip, ink.plan);
    }
    shown = -1;
  }

  function path(target: CanvasRenderingContext2D, { points }: Trace) {
    target.beginPath();
    points.forEach(([x, y], i) => {
      if (i) target.lineTo(x, y);
      else target.moveTo(x, y);
    });
  }

  function square(
    target: CanvasRenderingContext2D,
    [x, y]: Point,
    size: number,
  ) {
    target.fillRect(x - size / 2, y - size / 2, size, size);
  }

  function frameChip(
    target: CanvasRenderingContext2D,
    { x, y, size }: Circuit["chips"][number],
    stroke: string,
  ) {
    target.beginPath();
    target.roundRect(x - size / 2, y - size / 2, size, size, 4);
    target.fillStyle = ink.surface;
    target.fill();
    target.strokeStyle = stroke;
    target.stroke();
  }

  /** How far to the right the building has reached. */
  function front(progress: number) {
    const place = Math.min(progress, 1) * (knots.length - 1);
    const i = Math.min(Math.floor(place), knots.length - 2);
    const from = knots[i] ?? 0;
    return from + ((knots[i + 1] ?? from) - from) * (place - i);
  }

  function render(progress: number, now: number, energy: number) {
    if (!context || !canvas) return;
    const reach = front(progress);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(backdrop, 0, 0);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.lineWidth = 1;

    circuit.traces.forEach((trace, i) => {
      const built = lengthAt(trace, reach - ((i * 37) % 90));
      if (built <= 0) return;
      const total = trace.lengths.at(-1) ?? 0;
      context.globalAlpha = 0.35 + trace.tone * 0.65;
      context.strokeStyle = ink.line;
      context.fillStyle = ink.line;
      context.setLineDash([built, total + 10]);
      path(context, trace);
      context.stroke();
      const [first, second] = trace.pads;
      if (first && first === trace.points[0]) square(context, first, 5);
      const end = second ?? (first !== trace.points[0] ? first : undefined);
      if (end && built >= total) square(context, end, 5);
      if (built < total) {
        context.globalAlpha = 1;
        context.fillStyle = ink.light;
        square(context, pointAt(trace, built), 3);
      }
    });
    context.setLineDash([]);

    // Signals, drawn as a short tail that gets brighter towards its head.
    context.strokeStyle = ink.light;
    for (const { trace, at, size } of pulses) {
      for (let part = 0; part < 4; part++) {
        context.globalAlpha = energy * (0.18 + part * 0.24);
        context.setLineDash([size / 4, 1e5]);
        context.lineDashOffset = -(at - size + (part * size) / 4);
        path(context, trace);
        context.stroke();
      }
    }
    context.setLineDash([]);
    context.lineDashOffset = 0;
    context.globalAlpha = 1;

    circuit.chips.forEach((chip, n) => {
      if (reach < chip.x) return;
      context.globalAlpha = 1;
      frameChip(context, chip, ink.line);
      const pitch = (chip.size - 10) / chip.bits;
      const beat = Math.floor((now / 190) * (energy > 0 ? 1 : 0));
      for (let i = 0; i < chip.bits * chip.bits; i++) {
        const noise = Math.sin(
          (i + 1) * 12.9898 + n * 78.233 + ((beat + i * 3) >> 3) * 37.7,
        );
        const on = noise > 0.35;
        context.globalAlpha = on ? 0.95 : 0.35;
        context.fillStyle = on ? ink.light : ink.line;
        square(
          context,
          [
            chip.x - chip.size / 2 + 5 + pitch * ((i % chip.bits) + 0.5),
            chip.y -
              chip.size / 2 +
              5 +
              pitch * (Math.floor(i / chip.bits) + 0.5),
          ],
          Math.min(4, pitch - 3),
        );
      }
    });

    // The approved path, with the brand's square dot leading it.
    const { main } = circuit;
    const built = lengthAt(main, reach);
    context.globalAlpha = 1;
    context.strokeStyle = ink.ember;
    context.fillStyle = ink.ember;
    context.lineWidth = 2;
    context.setLineDash([built, 1e5]);
    path(context, main);
    context.stroke();
    context.setLineDash([]);
    square(context, pointAt(main, built), 13);
  }

  function spawn(from?: { trace: Trace; at: number }) {
    const trace =
      from?.trace ??
      circuit.traces[Math.floor(Math.random() * circuit.traces.length)];
    if (!trace) return;
    pulses.push({
      trace,
      at: from?.at ?? 0,
      speed: 260 + Math.random() * 320,
      size: 40 + Math.random() * 70,
    });
  }

  /** The built line closest to the pointer, so moving over the circuit sends signals through it. */
  function touch([x, y]: Point, reach: number) {
    let best: { trace: Trace; at: number; away: number } | undefined;
    for (const trace of circuit.traces) {
      const at = lengthAt(trace, x);
      if (x > reach || at <= 0) continue;
      const away = Math.abs(pointAt(trace, at)[1] - y);
      if (away < 60 && (!best || away < best.away)) best = { trace, at, away };
    }
    if (best) spawn(best);
  }

  function target() {
    const box = section.getBoundingClientRect();
    const distance = box.height - stage.offsetHeight;
    return distance > 0 ? Math.min(1, Math.max(0, -box.top / distance)) : 1;
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = Math.min(now - lastFrame, 50) / 1000;
    lastFrame = now;

    const goal = target();
    if (shown < 0) shown = goal;
    if (Math.abs(goal - shown) > 0.0004) {
      shown += (goal - shown) * Math.min(1, elapsed * 9);
      lastInput = now;
    }
    const energy = Math.min(1, Math.max(0, (lastInput + AWAKE - now) / 1200));
    if (energy === 0 && resting) return;
    resting = energy === 0;

    const reach = front(shown);
    const place = Math.min(
      items.length,
      Math.floor(shown * items.length + 0.06) + 1,
    );
    if (list) list.dataset.step = `${place}`;

    // More steps built, more signals. The full flow starts at the last step.
    const flow = Math.max(0, shown - 0.2) * (shown > 0.8 ? 46 : 14);
    if (energy > 0.9 && pulses.length < 44 && Math.random() < flow * elapsed)
      spawn();
    if (pointer && Math.random() < elapsed * 16) {
      touch(pointer, reach);
      pointer = undefined;
    }
    pulses = pulses.filter((pulse) => {
      pulse.at += pulse.speed * elapsed;
      return (
        pulse.at - pulse.size < lengthAt(pulse.trace, reach - 90) && energy > 0
      );
    });
    render(shown, now, energy);
  }

  function still() {
    if (list) list.dataset.step = `${items.length}`;
    render(1, 0, 0);
  }

  let visible = false;
  function run() {
    cancelAnimationFrame(frame);
    if (!canvas?.offsetParent) return;
    if (!pinned()) still();
    else if (visible) {
      lastFrame = lastInput = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  document.fonts.ready.then(() => {
    new ResizeObserver(() => {
      if (!canvas.offsetParent) return;
      layout();
      run();
    }).observe(stage);
    new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (circuit) run();
    }).observe(section);
  });

  for (const type of ["pointermove", "pointerdown"] as const) {
    stage.addEventListener(type, (event) => {
      const box = stage.getBoundingClientRect();
      pointer = [event.clientX - box.left, event.clientY - box.top];
      lastInput = performance.now();
    });
  }
}
