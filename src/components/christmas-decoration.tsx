export function ChristmasHat() {
  return (
    <svg className="christmas-hat" viewBox="0 0 100 85" aria-hidden="true">
      <path className="christmas-red" d="M14 64C24 35 42 4 65 12c15 5 20 24 19 39L69 52c-1-12-5-19-11-20L47 65Z" />
      <path className="christmas-fur" d="M11 59q29-9 48 0l-1 15q-25-7-48 0Z" />
      <circle className="christmas-fur" cx="82" cy="54" r="12" />
    </svg>
  );
}

function PineGarland() {
  return (
    <svg viewBox="0 0 240 76" className="christmas-garland-piece" aria-hidden="true">
      <defs>
        <g id="pine-sprig">
          <path d="M0 0 36 7M5 1 14-7M10 2 21-5M16 3 28-3M22 4 35 0M6 2 9 11M12 3 17 14M19 4 25 16M26 5 33 15" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </defs>
      <path className="christmas-pine" d="M-8 9Q120 47 248 9" fill="none" stroke="currentColor" strokeWidth="7" />
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i} className={i % 2 ? "christmas-pine-light" : "christmas-pine"} transform={`translate(${i * 20 - 12} ${14 + Math.sin(i / 12 * Math.PI) * 14}) rotate(${i < 6 ? 12 : -14})`}>
          <use href="#pine-sprig" />
          <use href="#pine-sprig" transform="scale(1 -1)" />
        </g>
      ))}
      <g className="christmas-ornament">
        <path className="christmas-gold" d="M54 28v16m129-15v13" stroke="currentColor" strokeWidth="1.4" />
        <circle className="christmas-gold" cx="54" cy="49" r="8" />
        <circle className="christmas-red" cx="183" cy="48" r="9" />
        <path className="christmas-fur" d="M49 44q-4 3-2 6m131-7q-4 3-2 6" fill="none" stroke="currentColor" strokeWidth="2" />
        <path className="christmas-red" d="M110 37h15v19l-8 10h-15q-6-4 0-9l8-4Z" />
        <path className="christmas-fur" d="M107 35h21v7h-21Z" />
        <path className="christmas-gold" d="m119 25-13-8q-6 11 6 11l7-3 12-8q7 11-5 11Z" />
      </g>
    </svg>
  );
}

export function ChristmasDecoration() {
  return (
    <>
      <div className="christmas-garland" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <PineGarland key={i} />)}
      </div>
      <div className="christmas-snow" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 2.7}s`, animationDuration: `${16 + i % 5 * 3}s` }}>❄</span>
        ))}
      </div>
    </>
  );
}