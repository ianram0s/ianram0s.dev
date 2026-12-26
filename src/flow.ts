// Plays the story in the Doctoriza picture once, when it comes into view: a message arrives, the agent looks for
// a free time, books it and answers. Pointing at the picture or tapping it books the next free time.
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

export function startFlow(figure: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const parts = (name: string) =>
    figure.querySelectorAll<SVGElement>(`[data-part="${name}"]`);
  const free = [...figure.querySelectorAll<SVGElement>("[data-free]")];
  const first = free.findIndex((slot) => slot.classList.contains("booked"));
  let turn = first;

  function prepare(): Animation[] {
    const animations: Animation[] = [];
    const add = (
      element: SVGElement,
      frames: Keyframe[],
      delay: number,
      duration: number,
      easing = EASE,
    ) =>
      animations.push(
        element.animate(frames, { delay, duration, easing, fill: "both" }),
      );
    const arrive = (name: string, delay: number) => {
      for (const element of parts(name)) {
        add(
          element,
          [
            { opacity: 0, transform: "translateY(8px)" },
            { opacity: 1, transform: "none" },
          ],
          delay,
          360,
        );
      }
    };
    const travel = (name: string, delay: number, duration: number) => {
      for (const element of parts(name)) {
        add(
          element,
          [{ strokeDashoffset: 0.3 }, { strokeDashoffset: -1 }],
          delay,
          duration,
          "ease-in-out",
        );
      }
    };
    const think = (delay: number, backwards = false) => {
      const columns = [...parts("thought")];
      if (backwards) columns.reverse();
      columns.forEach((column, i) => {
        // Only the last one keeps its state, so the two waves don't fight over the same dots.
        animations.push(
          column.animate(
            { opacity: [1, 0.15, 1] },
            { delay: delay + i * 45, duration: 420 },
          ),
        );
      });
    };

    arrive("ask", 150);
    travel("ask-line", 550, 620);
    think(1000);
    travel("lookup", 1650, 480);

    // The agent looks at the free times on the way to the one it books.
    const seen = free
      .slice(0, turn + 1)
      .filter((slot) => !slot.classList.contains("taken"))
      .slice(-4);
    seen.forEach((slot, i) => {
      const { stroke } = getComputedStyle(slot);
      const light = getComputedStyle(figure).color;
      if (slot !== free[turn]) {
        animations.push(
          slot.animate(
            { stroke: [stroke, light, stroke] },
            { delay: 2050 + i * 170, duration: 340 },
          ),
        );
      }
    });
    const booked = free[turn];
    if (booked) {
      const { fill } = getComputedStyle(booked);
      const { color } = getComputedStyle(figure);
      const empty = getComputedStyle(booked).getPropertyValue("--i0-line");
      add(
        booked,
        [
          { fill: "transparent", stroke: empty },
          { fill: "transparent", stroke: color, offset: 0.4 },
          { fill, stroke: fill },
        ],
        2050 + (seen.length - 1) * 170,
        420,
      );
    }

    travel("result", 2950, 480);
    think(3250, true);
    travel("answer-line", 3650, 620);
    arrive("answer", 4150);
    for (const animation of animations) animation.pause();
    return animations;
  }

  let story = prepare();
  const play = () => {
    for (const animation of story) animation.play();
  };

  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      play();
    },
    { threshold: 0.55 },
  ).observe(figure);

  function again() {
    if (story.some((animation) => animation.playState !== "finished")) return;
    for (const animation of story) animation.cancel();
    free[turn]?.classList.replace("booked", "taken");
    turn = (turn + 1) % free.length;
    if (turn === 0) for (const slot of free) slot.classList.remove("taken");
    free[turn]?.classList.add("booked");
    story = prepare();
    play();
  }
  figure.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") again();
  });
  figure.addEventListener("click", again);
}
