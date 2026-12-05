/**
 * Imperative battlefield effects for the hero map: artillery bursts, tracer
 * fire, impacts, and ejected casings. Each effect is a short-lived element in
 * an overlay layer, animated with the Web Animations API and removed when done.
 */
type Pt = { x: number; y: number };

function spawn(layer: HTMLElement, cls: string, at: Pt, size: number) {
  const el = document.createElement("span");
  el.className = `fx ${cls}`;
  el.style.left = `${at.x}px`;
  el.style.top = `${at.y}px`;
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
  layer.appendChild(el);
  return el;
}

function vanish(el: Element, anim: Animation) {
  anim.onfinish = () => el.remove();
  anim.oncancel = () => el.remove();
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function smokePuff(layer: HTMLElement, at: Pt, size: number, rise = 70, life = 3200) {
  const el = spawn(layer, "fx-smoke", { x: at.x + rand(-10, 10), y: at.y + rand(-6, 6) }, size);
  vanish(
    el,
    el.animate(
      [
        { transform: "scale(0.35)", opacity: 0 },
        { transform: "scale(0.9)", opacity: 0.75, offset: 0.12 },
        { transform: `translate(${rand(-30, 30)}px, ${-rise}px) scale(2.1)`, opacity: 0 }
      ],
      { duration: life * rand(0.8, 1.2), easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" }
    )
  );
}

function debris(layer: HTMLElement, at: Pt, count: number, reach: number) {
  for (let i = 0; i < count; i++) {
    const el = spawn(layer, "fx-debris", at, rand(2, 4.5));
    const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
    const d = rand(reach * 0.4, reach);
    const dx = Math.cos(a) * d;
    const dy = Math.sin(a) * d;
    vanish(
      el,
      el.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: `translate(${dx * 0.7}px, ${dy}px)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${dx}px, ${dy * 0.2 + 24}px)`, opacity: 0 }
        ],
        { duration: rand(650, 950), easing: "cubic-bezier(0.25, 0.5, 0.5, 1)" }
      )
    );
  }
}

/** A shell landing: flash, shockwave, flung earth, smoke, and a scorch mark that fades. */
export function artillery(layer: HTMLElement, at: Pt, shake?: HTMLElement | null) {
  const scorch = spawn(layer, "fx-scorch", at, rand(80, 120));
  vanish(
    scorch,
    scorch.animate(
      [
        { opacity: 0, transform: "scale(0.6)" },
        { opacity: 1, transform: "scale(1)", offset: 0.03 },
        { opacity: 1, offset: 0.7 },
        { opacity: 0 }
      ],
      { duration: 16000, easing: "ease-out" }
    )
  );

  const flash = spawn(layer, "fx-flash", at, 90);
  vanish(
    flash,
    flash.animate(
      [
        { transform: "scale(0.15)", opacity: 1 },
        { transform: "scale(1.5)", opacity: 0 }
      ],
      { duration: 420, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" }
    )
  );

  const ring = spawn(layer, "fx-ring", at, 40);
  vanish(
    ring,
    ring.animate(
      [
        { transform: "scale(0.3)", opacity: 0.9 },
        { transform: "scale(5.5)", opacity: 0 }
      ],
      { duration: 950, easing: "cubic-bezier(0.1, 0.6, 0.3, 1)" }
    )
  );

  debris(layer, at, 9, 80);
  for (let i = 0; i < 4; i++) setTimeout(() => smokePuff(layer, at, rand(46, 78)), i * 120);

  shake?.animate(
    [
      { translate: "0 0" },
      { translate: "3px -2px" },
      { translate: "-3px 2px" },
      { translate: "2px 1px" },
      { translate: "0 0" }
    ],
    { duration: 320, easing: "ease-out" }
  );
}

/** A short burst of tracer rounds from one point toward another. */
export function tracers(layer: HTMLElement, from: Pt, to: Pt, rounds = 3) {
  for (let i = 0; i < rounds; i++) {
    setTimeout(() => {
      const jx = rand(-14, 14);
      const jy = rand(-14, 14);
      const tx = to.x + jx;
      const ty = to.y + jy;
      const dx = tx - from.x;
      const dy = ty - from.y;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const len = Math.min(110, dist * 0.4);

      const muzzle = spawn(layer, "fx-muzzle", from, 22);
      vanish(muzzle, muzzle.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.6)" }], { duration: 120 }));

      const el = document.createElement("span");
      el.className = "fx fx-tracer";
      el.style.left = `${from.x}px`;
      el.style.top = `${from.y}px`;
      el.style.width = `${len}px`;
      layer.appendChild(el);
      const travel = dist - len;
      const duration = Math.max(160, dist / 2.2);
      const anim = el.animate(
        [
          { transform: `rotate(${angle}rad) translateX(0)`, opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: `rotate(${angle}rad) translateX(${travel}px)`, opacity: 1 }
        ],
        { duration, easing: "linear" }
      );
      anim.onfinish = () => {
        el.remove();
        spark(layer, { x: tx, y: ty });
      };
      anim.oncancel = () => el.remove();
    }, i * rand(80, 120));
  }
}

/** Sparks and a dust kick where a round lands. */
export function spark(layer: HTMLElement, at: Pt) {
  for (let i = 0; i < 5; i++) {
    const el = document.createElement("span");
    el.className = "fx fx-spark";
    el.style.left = `${at.x}px`;
    el.style.top = `${at.y}px`;
    layer.appendChild(el);
    const a = rand(0, Math.PI * 2);
    vanish(
      el,
      el.animate(
        [
          { transform: `rotate(${a}rad) translateX(0) scaleX(1)`, opacity: 1 },
          { transform: `rotate(${a}rad) translateX(${rand(10, 22)}px) scaleX(0.3)`, opacity: 0 }
        ],
        { duration: rand(180, 280), easing: "ease-out" }
      )
    );
  }
  smokePuff(layer, at, rand(14, 22), 18, 900);
}

/** An armour-piercing or high-explosive shell landing: a short flash, dust and grit. */
export function shellHit(layer: HTMLElement, at: Pt, size = 46) {
  const flash = spawn(layer, "fx-flash", at, size);
  vanish(
    flash,
    flash.animate(
      [
        { transform: "scale(0.2)", opacity: 1 },
        { transform: "scale(1.2)", opacity: 0 }
      ],
      { duration: 300, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" }
    )
  );
  debris(layer, at, 5, 34);
  smokePuff(layer, at, rand(22, 34), 30, 1600);
  smokePuff(layer, at, rand(18, 28), 24, 1400);
}

/** A burst of rifle and machine-gun fire: short, quick tracers. */
export function smallArms(layer: HTMLElement, from: Pt, to: Pt, rounds = 3) {
  for (let i = 0; i < rounds; i++) {
    setTimeout(() => {
      const tx = to.x + rand(-8, 8);
      const ty = to.y + rand(-8, 8);
      const dx = tx - from.x;
      const dy = ty - from.y;
      const dist = Math.hypot(dx, dy);
      const len = Math.min(22, dist * 0.35);
      const el = document.createElement("span");
      el.className = "fx fx-tracer fx-tracer-sm";
      el.style.left = `${from.x}px`;
      el.style.top = `${from.y}px`;
      el.style.width = `${len}px`;
      layer.appendChild(el);
      const a = Math.atan2(dy, dx);
      vanish(
        el,
        el.animate(
          [
            { transform: `rotate(${a}rad) translateX(0)`, opacity: 1 },
            { transform: `rotate(${a}rad) translateX(${dist - len}px)`, opacity: 0.9 }
          ],
          { duration: Math.max(90, dist / 3.2), easing: "linear" }
        )
      );
    }, i * rand(70, 110));
  }
}
