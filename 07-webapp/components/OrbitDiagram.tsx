const ORBIT_TICKS = Array.from({ length: 48 }, (_, index) => {
  const angle = (index / 48) * Math.PI * 2;
  return {
    x1: 600 + 430 * Math.cos(angle),
    y1: 210 + 150 * Math.sin(angle),
    x2: 600 + 442 * Math.cos(angle),
    y2: 210 + 158 * Math.sin(angle),
  };
});

/**
 * Gambar teknik orbit: tiga elips konsentris, tick setiap 7,5°, dan mark pusat.
 * Dipakai sebagai latar hero dashboard dan landing agar identitas visual sama.
 */
export function OrbitDiagram({ className = "hero-orbit" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g>
        <ellipse className="ring" cx="600" cy="210" rx="430" ry="150" />
        <ellipse className="ring" cx="600" cy="210" rx="300" ry="105" />
        <ellipse
          className="ring"
          cx="600"
          cy="210"
          rx="170"
          ry="60"
          strokeDasharray="2 6"
        />
        {ORBIT_TICKS.map((tick, index) => (
          <line
            key={index}
            className="tick"
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            strokeWidth="1"
          />
        ))}
        <line className="tick" x1="600" y1="34" x2="600" y2="386" strokeWidth="1" />
        <line className="tick" x1="120" y1="210" x2="1080" y2="210" strokeWidth="1" />
        <circle className="node" cx="600" cy="60" r="3" />
        <circle className="node" cx="600" cy="360" r="3" />
        <circle className="node" cx="170" cy="210" r="3" />
        <circle className="node" cx="1030" cy="210" r="3" />
        <rect className="mark" x="594" y="204" width="12" height="12" />
      </g>
    </svg>
  );
}
