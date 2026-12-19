/** The mark with the name. On phones the name takes two lines, so it can stay large. */
export function Logo({ large }: { large?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-3">
      <img
        src="/favicon.svg"
        alt=""
        width="56"
        height="56"
        className={large ? '-ml-3 size-16 sm:-ml-[0.9375rem] sm:size-20' : 'size-11 sm:size-14'}
      />
      <span
        className={`display flex flex-col leading-[0.95] sm:flex-row sm:gap-[0.25em] ${large ? 'text-3xl sm:text-5xl' : 'text-lg sm:text-[1.75rem]'}`}
      >
        <span>EcomLabel</span> <span>Crop</span>
      </span>
    </span>
  );
}
