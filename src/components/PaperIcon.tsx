import type { PresetId } from '../lib/platforms';

const LABELS: Record<PresetId, { width: number; height: number; cells: [number, number, number, number][] }> = {
  'thermal-4x6': { width: 18, height: 26, cells: [[3, 3, 12, 20]] },
  'a4-4up': {
    width: 22,
    height: 30,
    cells: [
      [3, 3, 7, 11],
      [12, 3, 7, 11],
      [3, 16, 7, 11],
      [12, 16, 7, 11],
    ],
  },
  'a4-2up': {
    width: 30,
    height: 22,
    cells: [
      [3, 3, 11, 16],
      [16, 3, 11, 16],
    ],
  },
};

/** A small sheet that shows how the labels are laid out. */
export function PaperIcon({ preset }: { preset: PresetId }) {
  const { width, height, cells } = LABELS[preset];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="mx-1 shrink-0" aria-hidden="true">
      <rect
        x=".75"
        y=".75"
        width={width - 1.5}
        height={height - 1.5}
        rx="2.500"
        className="fill-surface stroke-muted"
        strokeWidth="1.500"
      />
      {cells.map(([x, y, w, h]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="1" className="fill-accent" />
      ))}
    </svg>
  );
}
