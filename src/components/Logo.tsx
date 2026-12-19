/** The mark with the name. On phones the name takes two lines, so it stays readable. */
export function Logo({ large }: { large?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5">
      <img
        src="/favicon.svg"
        alt=""
        width="40"
        height="40"
        className={large ? 'size-11 sm:size-12' : 'size-9 sm:size-10'}
      />
      <span
        className={`display flex flex-col leading-[0.95] sm:flex-row sm:gap-[0.25em] ${large ? 'text-xl sm:text-2xl' : 'text-base sm:text-xl'}`}
      >
        <span>EcomLabel</span> <span>Crop</span>
      </span>
    </span>
  );
}
