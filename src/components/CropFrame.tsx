import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import type { Box } from '../lib/detect';

const CORNERS = {
  nw: '-left-2 -top-2 cursor-nwse-resize',
  ne: '-right-2 -top-2 cursor-nesw-resize',
  sw: '-bottom-2 -left-2 cursor-nesw-resize',
  se: '-bottom-2 -right-2 cursor-nwse-resize',
};
const MIN = 0.05;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function move(box: Box, dx: number, dy: number): Box {
  return { ...box, x: clamp(box.x + dx, 0, 1 - box.width), y: clamp(box.y + dy, 0, 1 - box.height) };
}

function resize(box: Box, corner: string, dx: number, dy: number): Box {
  let left = box.x;
  let top = box.y;
  let right = box.x + box.width;
  let bottom = box.y + box.height;
  if (corner.includes('w')) left = clamp(left + dx, 0, right - MIN);
  else right = clamp(right + dx, left + MIN, 1);
  if (corner.includes('n')) top = clamp(top + dy, 0, bottom - MIN);
  else bottom = clamp(bottom + dy, top + MIN, 1);
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** The blue frame over the page. With onChange it can be dragged and resized. */
export function CropFrame({ box, onChange }: { box: Box; onChange?: (box: Box) => void }) {
  const drag = useRef<{ x: number; y: number; box: Box; corner?: string; width: number; height: number } | null>(null);

  function start(event: PointerEvent<HTMLDivElement>) {
    const area = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!area) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      box,
      corner: (event.target as HTMLElement).dataset.corner,
      width: area.width,
      height: area.height,
    };
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const from = drag.current;
    if (!from) return;
    const dx = (event.clientX - from.x) / from.width;
    const dy = (event.clientY - from.y) / from.height;
    onChange?.(from.corner ? resize(from.box, from.corner, dx, dy) : move(from.box, dx, dy));
  }

  function key(event: KeyboardEvent) {
    const step = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }[event.key];
    if (!step) return;
    event.preventDefault();
    onChange?.(event.shiftKey ? resize(box, 'se', step[0], step[1]) : move(box, step[0], step[1]));
  }

  const stop = () => {
    drag.current = null;
  };

  const style = {
    left: `${box.x * 100}%`,
    top: `${box.y * 100}%`,
    width: `${box.width * 100}%`,
    height: `${box.height * 100}%`,
  };
  const look = 'absolute border-2 border-blue-600 bg-blue-600/10';
  if (!onChange) return <div style={style} className={`${look} pointer-events-none`} />;

  return (
    <div
      style={style}
      className={`${look} cursor-move touch-none`}
      role="group"
      tabIndex={0}
      aria-label="Crop area. Arrow keys move it, Shift and arrow keys resize it."
      onPointerDown={start}
      onPointerMove={follow}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={key}
    >
      {Object.entries(CORNERS).map(([corner, place]) => (
        <span
          key={corner}
          data-corner={corner}
          className={`absolute size-4 rounded-full border-2 border-blue-600 bg-white before:absolute before:-inset-3 ${place}`}
        />
      ))}
    </div>
  );
}
