type Child = Node | string | number | null | undefined | false;
type Props = Record<string, unknown> & { class?: string; style?: string };

/** Tiny element factory: h('div', { class: 'x', onclick: fn }, child1, child2). */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props | null = null,
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue;
      if (key.startsWith('on') && typeof value === 'function') {
        el.addEventListener(key.slice(2), value as EventListener);
      } else if (key === 'class') {
        el.className = String(value);
      } else if (key in el && key !== 'style') {
        (el as unknown as Record<string, unknown>)[key] = value;
      } else {
        el.setAttribute(key, value === true ? '' : String(value));
      }
    }
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : String(child));
  }
  return el;
}

let cleanups: (() => void)[] = [];

/** Registers a function to run when the current screen is replaced. */
export function onLeave(fn: () => void) {
  cleanups.push(fn);
}

/** Replaces the whole app content with a new screen. */
export function show(screen: HTMLElement) {
  for (const fn of cleanups) fn();
  cleanups = [];
  const app = document.getElementById('app')!;
  app.replaceChildren(screen);
  app.scrollTop = 0;
  window.scrollTo(0, 0);
}

/** Countdown that calls `onTick` with remaining seconds and `onEnd` once at zero. Stops on screen change. */
export function countdown(seconds: number, onTick: (remaining: number, fraction: number) => void, onEnd: () => void) {
  const endAt = performance.now() + seconds * 1000;
  let lastShown = -1;
  let done = false;
  const tick = () => {
    if (done) return;
    const remainingMs = Math.max(0, endAt - performance.now());
    const shown = Math.ceil(remainingMs / 1000);
    if (shown !== lastShown) {
      lastShown = shown;
      onTick(shown, remainingMs / (seconds * 1000));
    }
    if (remainingMs <= 0) {
      stop();
      onEnd();
    }
  };
  const id = window.setInterval(tick, 100);
  const stop = () => {
    done = true;
    clearInterval(id);
  };
  onLeave(stop);
  tick();
  return {
    stop,
    fraction: () => Math.max(0, endAt - performance.now()) / (seconds * 1000),
  };
}

export function timerBadge() {
  const el = h('div', { class: 'timer' });
  return {
    el,
    update(remaining: number, fraction: number) {
      el.textContent = String(remaining);
      el.style.setProperty('--frac', String(fraction));
      el.classList.toggle('urgent', remaining <= 10);
    },
  };
}
