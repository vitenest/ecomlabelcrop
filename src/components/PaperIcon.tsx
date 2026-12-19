import type { PresetId } from '../lib/platforms';

const LABELS: Record<PresetId, { width: number; height: number; cells: [number, number, number, number][] }> = {
  'thermal-4x6': { width: 17, height: 25, cells: [[3, 3, 11, 19]] },
  a6: { width: 18, height: 25, cells: [[3, 3, 12, 19]] },
  a5: { width: 20, height: 28, cells: [[3, 3, 14, 22]] },
  'a4-1up': { width: 22, height: 30, cells: [[3, 3, 16, 24]] },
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
export function PaperIcon({ preset, scale = 1 }: { preset: PresetId; scale?: number }) {
  const { width, height, cells } = LABELS[preset];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width * scale}
      height={height * scale}
      className="mx-1 shrink-0"
      aria-hidden="true"
    >
      <rect
        x=".75"
        y=".75"
        width={width - 1.5}
        height={height - 1.5}
        rx="2.500"
        className="fill-white stroke-[#111]"
        strokeWidth={scale > 1 ? 0.6 : 1.5}
      />
      {cells.map(([x, y, w, h]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={w}
          height={h}
          rx=".5"
          className="fill-pop stroke-[#111]"
          strokeWidth={scale > 1 ? 0.4 : 0.75}
        />
      ))}
    </svg>
  );
}
