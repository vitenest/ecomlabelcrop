const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function scrollToElement(element: Element | null) {
  element?.scrollIntoView({ behavior: isCalm() ? 'auto' : 'smooth' });
}

const GLIDE = 800;
/** How long the element is held in place after the glide, while late ads above it still change the page. */
const HOLD = 3000;
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab'];

/** Calls back once when the visitor scrolls or starts to use the element. Returns a function that stops listening. */
function onTakeover(element: Element, callback: () => void): () => void {
  const listening = new AbortController();
  const options = { passive: true, signal: listening.signal };
  const takeOver = () => {
    listening.abort();
    callback();
  };
  window.addEventListener('wheel', takeOver, options);
  window.addEventListener('touchmove', takeOver, options);
  window.addEventListener('keydown', (event) => SCROLL_KEYS.includes(event.key) && takeOver(), options);
  // The scroll bar belongs to the root element.
  window.addEventListener(
    'pointerdown',
    ({ target }) => (target === document.documentElement || element.contains(target as Node)) && takeOver(),
    options,
  );
  return () => listening.abort();
}

/**
 * The rule for automatic scrolling: it starts when "ready" resolves, and always ends at the element. The browser's own
 * smooth scroll aims at where the element was at the start, so it stops short when an ad above grows on the way. This one
 * looks where the element is in every frame. A visitor who scrolls before the start, or after the arrival, is left alone.
 * Returns a function that cancels it.
 */
export function glideTo(element: HTMLElement, ready: Promise<unknown>): () => void {
  let frame = 0;
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
    cancelAnimationFrame(frame);
    stopListening();
  };
  let stopListening = onTakeover(element, cancel);

  const run = () => {
    if (cancelled) return;
    stopListening();
    const from = window.scrollY;
    const start = performance.now();
    const glide = isCalm() ? 0 : GLIDE;
    const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    let arrived = false;
    const step = (now: number) => {
      const passed = Math.max(0, now - start);
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const target = Math.max(0, Math.min(end, window.scrollY + element.getBoundingClientRect().top - margin));
      const part = glide ? Math.min(1, passed / glide) : 1;
      const eased = part < 0.5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2;
      const top = from + (target - from) * eased;
      if (Math.abs(top - window.scrollY) >= 1) window.scrollTo({ top, behavior: 'instant' });
      if (part === 1 && !arrived) {
        arrived = true;
        stopListening = onTakeover(element, cancel);
      }
      if (passed < glide + HOLD) frame = requestAnimationFrame(step);
      else stopListening();
    };
    frame = requestAnimationFrame(step);
  };
  void ready.then(run);
  return cancel;
}
