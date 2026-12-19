const BARS = [0, 5, 8, 14, 18, 21, 27, 31, 36, 39, 45, 49, 52, 58, 62, 67, 70, 76];

interface BarsProps {
  x: number;
  y: number;
  scale: number;
  height: number;
  className?: string;
}

export function Bars({ x, y, scale, height, className = 'fill-[#111]' }: BarsProps) {
  return BARS.map((at, i) => (
    <rect
      key={at}
      x={x + at * scale}
      y={y}
      width={(i % 3 === 0 ? 3 : 1.6) * scale}
      height={height}
      className={className}
    />
  ));
}

/** A barcode as wide as its place. */
export function Barcode({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 157 10" preserveAspectRatio="none" className={className} aria-hidden="true">
      <Bars x={0} y={0} scale={1} height={10} />
      <Bars x={81} y={0} scale={0.97} height={10} />
    </svg>
  );
}
