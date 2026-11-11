/** Analogue clock face with numerals 1–12, minute marks and two hands. */
export function Clock({ time, className = "" }: { time: string; className?: string }) {
  const [h, m] = time.split(":").map(Number) as [number, number];
  const minA = m * 6;
  const hourA = ((h % 12) + m / 60) * 30;
  const pt = (deg: number, r: number) => [50 + r * Math.sin((deg * Math.PI) / 180), 50 - r * Math.cos((deg * Math.PI) / 180)] as const;
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={`Horloge : ${time}`} className={`aspect-square w-auto ${className}`}>
      <circle cx="50" cy="50" r="47" className="fill-card stroke-foreground" strokeWidth="2.5" />
      {Array.from({ length: 60 }, (_, k) => {
        const [x1, y1] = pt(k * 6, k % 5 ? 43 : 40);
        const [x2, y2] = pt(k * 6, 45);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-muted-foreground" strokeWidth={k % 5 ? 0.6 : 1.6} />;
      })}
      {Array.from({ length: 12 }, (_, k) => {
        const [x, y] = pt((k + 1) * 30, 33);
        return <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-foreground" fontSize="9" fontWeight="700">{k + 1}</text>;
      })}
      <line x1="50" y1="50" x2={pt(hourA, 18)[0]} y2={pt(hourA, 18)[1]} className="stroke-foreground" strokeWidth="4" strokeLinecap="round" />
      <line x1="50" y1="50" x2={pt(minA, 27)[0]} y2={pt(minA, 27)[1]} className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="2.5" className="fill-foreground" />
    </svg>
  );
}
