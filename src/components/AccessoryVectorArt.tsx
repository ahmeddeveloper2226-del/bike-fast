/**
 * Studio-lit industrial schematic vector visuals for accessory items
 * beyond the 6-image batch cap, matching the dark blue & brushed grey aesthetic.
 */

export function LedLightVectorArt({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0F1826] via-[#121F31] to-[#0B121D] overflow-hidden ${className}`}>
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 68% 48%, rgba(110,176,184,0.28), transparent 46%), linear-gradient(rgba(147,165,186,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(147,165,186,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 28px 28px, 28px 28px',
        }}
      />
      <svg viewBox="0 0 400 300" className="relative z-10 w-[86%] h-[86%]" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="bf-light-body" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#46586F" />
            <stop offset="45%" stopColor="#1F2C3D" />
            <stop offset="100%" stopColor="#111926" />
          </linearGradient>
          <linearGradient id="bf-beam" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#8CC9D0" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#6EB0B8" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#6EB0B8" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Light beam cone */}
        <polygon points="242,115 390,62 390,208 242,155" fill="url(#bf-beam)" />
        {/* Mount clamp */}
        <rect x="132" y="162" width="44" height="32" rx="6" fill="#182334" stroke="#3B506B" strokeWidth="1.5" />
        <circle cx="154" cy="204" r="24" stroke="#32465E" strokeWidth="6" />
        <circle cx="154" cy="204" r="14" stroke="#6EB0B8" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="3 4" />
        {/* Machined aluminum body */}
        <rect x="86" y="108" width="156" height="54" rx="10" fill="url(#bf-light-body)" stroke="#526780" strokeWidth="1.5" />
        {/* Cooling fins */}
        {[172, 184, 196, 208, 220].map((x) => (
          <line key={x} x1={x} y1="112" x2={x} y2="158" stroke="#0C1420" strokeWidth="3.5" />
        ))}
        {/* Top power button */}
        <rect x="118" y="103" width="22" height="5" rx="2.5" fill="#6EB0B8" />
        {/* Lens bezel */}
        <rect x="234" y="104" width="14" height="62" rx="4" fill="#2A394D" stroke="#7A90A8" strokeWidth="1.2" />
        <ellipse cx="248" cy="135" rx="4" ry="24" fill="#A5E0E6" fillOpacity="0.85" />
        {/* Subtle caliper lines */}
        <line x1="86" y1="78" x2="248" y2="78" stroke="#6EB0B8" strokeOpacity="0.32" strokeWidth="1" />
        <line x1="86" y1="72" x2="86" y2="84" stroke="#6EB0B8" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="248" y1="72" x2="248" y2="84" stroke="#6EB0B8" strokeOpacity="0.45" strokeWidth="1" />
        <text x="167" y="71" textAnchor="middle" fill="#93A5BA" fontSize="11" fontFamily="Barlow Condensed, sans-serif" letterSpacing="1.5">
          1200 LM · IPX6
        </text>
      </svg>
    </div>
  );
}

export function ArmorLockVectorArt({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0F1826] via-[#121F31] to-[#0B121D] overflow-hidden ${className}`}>
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, rgba(110,176,184,0.22), transparent 52%), linear-gradient(rgba(147,165,186,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(147,165,186,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 28px 28px, 28px 28px',
        }}
      />
      <svg viewBox="0 0 400 300" className="relative z-10 w-[86%] h-[86%]" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="bf-lock-bar" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60738A" />
            <stop offset="50%" stopColor="#2B3A4E" />
            <stop offset="100%" stopColor="#141F2E" />
          </linearGradient>
        </defs>
        {/* Hardened steel folding bars */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 136 + i * 24;
          const yOffset = i % 2 === 0 ? 0 : 8;
          return (
            <g key={i}>
              <rect
                x={x}
                y={74 + yOffset}
                width="20"
                height="148"
                rx="9"
                fill="url(#bf-lock-bar)"
                stroke="#4D627C"
                strokeWidth="1.2"
              />
              {/* Rivets */}
              <circle cx={x + 10} cy={88 + yOffset} r="4" fill="#0B131F" stroke="#85A1B8" strokeWidth="1.2" />
              <circle cx={x + 10} cy={208 + yOffset} r="4" fill="#0B131F" stroke="#85A1B8" strokeWidth="1.2" />
            </g>
          );
        })}
        {/* Lock cylinder head */}
        <rect x="128" y="54" width="60" height="32" rx="8" fill="#1A2637" stroke="#6EB0B8" strokeWidth="1.5" strokeOpacity="0.65" />
        <circle cx="158" cy="70" r="8" fill="#0B131F" stroke="#93A5BA" strokeWidth="1.2" />
        <line x1="158" y1="65" x2="158" y2="75" stroke="#6EB0B8" strokeWidth="2" />
        {/* Dimension cue */}
        <line x1="128" y1="246" x2="278" y2="246" stroke="#6EB0B8" strokeOpacity="0.32" strokeWidth="1" />
        <line x1="128" y1="240" x2="128" y2="252" stroke="#6EB0B8" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="278" y1="240" x2="278" y2="252" stroke="#6EB0B8" strokeOpacity="0.45" strokeWidth="1" />
        <text x="203" y="264" textAnchor="middle" fill="#93A5BA" fontSize="11" fontFamily="Barlow Condensed, sans-serif" letterSpacing="1.5">
          5.5 MM HARDENED STEEL
        </text>
      </svg>
    </div>
  );
}
