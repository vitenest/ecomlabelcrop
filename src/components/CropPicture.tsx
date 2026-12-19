const BARS = [0, 5, 8, 14, 18, 21, 27, 31, 36, 39, 45, 49, 52, 58, 62, 67, 70, 76];

function Barcode({ x, y, scale, height }: { x: number; y: number; scale: number; height: number }) {
  return BARS.map((at, i) => (
    <rect
      key={at}
      x={x + at * scale}
      y={y}
      width={(i % 3 === 0 ? 3 : 1.6) * scale}
      height={height}
      className="fill-ink"
    />
  ));
}

/** Shows what the tool does: an A4 page with an invoice becomes one full-size label. */
export function CropPicture({ className }: { className?: string }) {
  const text = 'fill-ink/15';
  return (
    <svg viewBox="0 0 340 250" className={className} aria-hidden="true">
      {/* A4 page: label on top, invoice below */}
      <g>
        <rect x="8" y="14" width="150" height="212" rx="5" className="fill-surface stroke-line" strokeWidth="1.500" />
        <rect x="42" y="26" width="82" height="92" rx="2" className="fill-accent-soft" />
        <Barcode x={50} y={35} scale={0.84} height={18} />
        <rect x="50" y="62" width="44" height="4" rx="2" className={text} />
        <rect x="50" y="71" width="62" height="4" rx="2" className={text} />
        <rect x="50" y="80" width="52" height="4" rx="2" className={text} />
        <Barcode x={50} y={94} scale={0.84} height={14} />
        <path d="M18 130h130" className="stroke-ink/30" strokeWidth="1.500" strokeDasharray="4 4" />
        {[142, 152, 162, 172, 182, 192, 202].map((y, i) => (
          <g key={y} className={text}>
            <rect x="22" y={y} width={i % 2 ? 66 : 78} height="4" rx="2" />
            <rect x="118" y={y} width="18" height="4" rx="2" />
          </g>
        ))}
        {/* crop corners */}
        <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path className="stroke-accent" d="M37 33V21h12M117 21h12v12M49 123H37v-12" />
          <path className="stroke-amber-400" d="M129 111v12h-12" />
        </g>
      </g>

      <path
        d="M170 120h22m-8-8 8 8-8 8"
        fill="none"
        className="stroke-accent"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* The finished label */}
      <g>
        <rect x="206" y="32" width="126" height="178" rx="8" className="fill-ink/10" transform="translate(0 5)" />
        <rect x="206" y="32" width="126" height="178" rx="8" className="fill-surface stroke-line" strokeWidth="1.500" />
        <Barcode x={219} y={47} scale={1.25} height={34} />
        <rect x="219" y="95" width="62" height="6" rx="3" className="fill-ink/60" />
        <rect x="219" y="109" width="96" height="5" rx="2.500" className={text} />
        <rect x="219" y="121" width="84" height="5" rx="2.500" className={text} />
        <rect x="219" y="133" width="48" height="5" rx="2.500" className={text} />
        <path d="M206 150h126" className="stroke-line" strokeWidth="1.500" />
        <Barcode x={219} y={163} scale={1.25} height={30} />
      </g>
    </svg>
  );
}
