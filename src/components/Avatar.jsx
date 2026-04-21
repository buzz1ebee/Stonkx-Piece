import { CREW } from '../data.js';

export function Av({ stonk, size = 40, owned = 0 }) {
  const cr = CREW[stonk.crew] || CREW.Other;
  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg,${cr.bg},${cr.bg}cc)`,
        border: `2px solid ${cr.acc}33`,
      }}
    >
      <span className="avatar-inner" style={{ fontSize: size * 0.265 }}>{stonk.id.slice(0, 2)}</span>
      {owned > 0 && <span className="av-owned">×{owned}</span>}
    </div>
  );
}

export function CrewBadge({ crew }) {
  const cr = CREW[crew] || CREW.Other;
  return (
    <span
      className="crew-badge"
      style={{ color: cr.acc, borderColor: `${cr.acc}33`, background: `${cr.bg}88` }}
    >
      {cr.label}
    </span>
  );
}
