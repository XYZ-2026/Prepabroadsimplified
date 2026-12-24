/** Small progress ring. Decorative: always pair it with text or a label. */
export default function Ring({ value, size = 20 }: { value: number; size?: number }) {
  return (
    <svg className="ep-ring" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8" pathLength="100" />
      {value > 0 && <circle cx="10" cy="10" r="8" pathLength="100" strokeDasharray={`${value} 100`} transform="rotate(-90 10 10)" />}
    </svg>
  );
}

export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
