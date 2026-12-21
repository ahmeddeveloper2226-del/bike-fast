import { useId } from 'react';

/**
 * Photorealistic layered vector reconstruction of the uploaded Bike Fast logo.
 * Separates the CNC-machined petal brake disc rotor (spinning assembly + stationary
 * overhead studio light sheen) and the chain-linked "BIKE FAST" wordmark.
 */

interface SvgPartProps {
  className?: string;
}

const CX = 150;
const CY = 150;

// Precision 12-petal wavy outer rotor edge mirroring real hydraulic disc rotors & the logo
function buildPetalPath(radiusBase: number, ampPrimary: number, ampSecondary: number): string {
  const steps = 240;
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wave =
      Math.sin(a * 12) * ampPrimary +
      Math.cos(a * 24) * (ampPrimary * 0.14) +
      Math.cos(a * 6) * ampSecondary;
    const r = radiusBase + wave;
    const x = CX + Math.cos(a) * r;
    const y = CY + Math.sin(a) * r;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

const OUTER_PETAL_PATH = buildPetalPath(137, 6.2, 1.5);
const INNER_TRACK_EDGE = buildPetalPath(106.5, 1.2, 0.5);

// Realistic CNC-drilled cooling vents & diagonal heat-dissipation slots
interface RotorVent {
  x: number;
  y: number;
  r: number;
}
interface RotorSlot {
  d: string;
}

const { COOLING_HOLES, COOLING_SLOTS } = (() => {
  const holes: RotorVent[] = [];
  const slots: RotorSlot[] = [];
  const groups = 12;

  for (let g = 0; g < groups; g++) {
    const base = (g / groups) * Math.PI * 2;

    // 4 staggered drilled holes echoing high-end rotors and the Bike Fast mark
    const holePattern = [
      { da: -0.095, r: 121.5, hr: 3.15 },
      { da: -0.025, r: 128.5, hr: 2.65 },
      { da: 0.045, r: 117.5, hr: 3.55 },
      { da: 0.12, r: 124.5, hr: 2.5 },
    ];
    for (const hp of holePattern) {
      const a = base + hp.da;
      holes.push({
        x: CX + Math.cos(a) * hp.r,
        y: CY + Math.sin(a) * hp.r,
        r: hp.hr,
      });
    }

    // Swept angled cooling slot between hole clusters
    const sa = base + 0.21;
    const p1x = CX + Math.cos(sa) * 112.5;
    const p1y = CY + Math.sin(sa) * 112.5;
    const p2x = CX + Math.cos(sa + 0.105) * 129.5;
    const p2y = CY + Math.sin(sa + 0.105) * 129.5;
    slots.push({
      d: `M ${p1x.toFixed(2)} ${p1y.toFixed(2)} L ${p2x.toFixed(2)} ${p2y.toFixed(2)}`,
    });
  }

  return { COOLING_HOLES: holes, COOLING_SLOTS: slots };
})();

// 6 deep sweeping spider cutout windows between curved brushed-steel arms
function buildSpiderCutouts(): string[] {
  const paths: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2;
    const a1 = a0 + 0.34;
    const a2 = a0 + 0.86;
    const a3 = a0 + 0.56;
    const pt = (r: number, a: number) =>
      `${(CX + Math.cos(a) * r).toFixed(2)},${(CY + Math.sin(a) * r).toFixed(2)}`;
    paths.push(
      [
        `M ${pt(54, a0)}`,
        `Q ${pt(80, a0 + 0.32)} ${pt(101, a1 + 0.19)}`,
        `A 101 101 0 0 1 ${pt(99, a2)}`,
        `Q ${pt(75, a3 + 0.18)} ${pt(53, a3)}`,
        `A 53 53 0 0 0 ${pt(54, a0)}`,
        'Z',
      ].join(' ')
    );
  }
  return paths;
}

const SPIDER_CUTOUTS = buildSpiderCutouts();

// Secondary slim lightening slots inside the curved spoke arms
const ARM_SLOTS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.61;
  const p1 = `${(CX + Math.cos(a - 0.08) * 63).toFixed(2)},${(CY + Math.sin(a - 0.08) * 63).toFixed(2)}`;
  const p2 = `${(CX + Math.cos(a + 0.09) * 84).toFixed(2)},${(CY + Math.sin(a + 0.09) * 84).toFixed(2)}`;
  return `M ${p1} Q ${(CX + Math.cos(a) * 76).toFixed(2)},${(CY + Math.sin(a) * 76).toFixed(2)} ${p2}`;
});

// 6 Torx T25 floating carrier bolts
const CARRIER_BOLTS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.12;
  return {
    x: CX + Math.cos(a) * 38.5,
    y: CY + Math.sin(a) * 38.5,
    angle: (a * 180) / Math.PI,
  };
});

// 6 Floating carrier rivets joining outer stainless track to inner dark anodized carrier
const CARRIER_RIVETS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.45;
  return {
    x: CX + Math.cos(a) * 102.5,
    y: CY + Math.sin(a) * 102.5,
  };
});

// Concentric lathe-turned brushed stainless lines on the braking track
const BRUSH_RINGS = [110, 113.5, 116.8, 120.2, 123.8, 127.2, 130.5, 133.5];

/**
 * Spinning metallic rotor assembly (rotates cleanly around exact center CX, CY).
 * Pair with `BrakeRotorLightSheen` as a non-rotating sibling overlay so overhead
 * studio reflections stay physically stationary while the disc spins underneath.
 */
export function BrakeRotorSvg({ className }: SvgPartProps) {
  const uid = useId().replace(/:/g, '');
  const steelBaseId = `bf-steel-base-${uid}`;
  const steelRimId = `bf-steel-rim-${uid}`;
  const trackShadeId = `bf-track-shade-${uid}`;
  const carrierId = `bf-carrier-${uid}`;
  const boltHeadId = `bf-bolt-${uid}`;
  const maskId = `bf-rotor-mask-${uid}`;
  const edgeShadowId = `bf-edge-bevel-${uid}`;

  return (
    <svg
      viewBox="0 0 300 300"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* Anisotropic brushed stainless steel gradient */}
        <linearGradient id={steelBaseId} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#DDE5EC" />
          <stop offset="18%" stopColor="#9AA6B2" />
          <stop offset="34%" stopColor="#C9D3DC" />
          <stop offset="52%" stopColor="#5D6874" />
          <stop offset="68%" stopColor="#B8C4CE" />
          <stop offset="84%" stopColor="#46505B" />
          <stop offset="100%" stopColor="#8996A2" />
        </linearGradient>

        {/* Fine edge bevel highlight */}
        <linearGradient id={steelRimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0F5F9" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#6D7A86" stopOpacity="0.65" />
          <stop offset="70%" stopColor="#B9C6D1" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#1E252D" stopOpacity="0.95" />
        </linearGradient>

        {/* Subtle circular braking track patina */}
        <radialGradient id={trackShadeId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#262E37" />
          <stop offset="68%" stopColor="#5E6873" />
          <stop offset="74%" stopColor="#9CA8B4" />
          <stop offset="88%" stopColor="#B5C0CB" />
          <stop offset="96%" stopColor="#7C8794" />
          <stop offset="100%" stopColor="#3B434C" />
        </radialGradient>

        {/* Anodized dark slate-blue inner center carrier */}
        <radialGradient id={carrierId} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#4E5C6E" />
          <stop offset="48%" stopColor="#26313E" />
          <stop offset="85%" stopColor="#141C25" />
          <stop offset="100%" stopColor="#0C1219" />
        </radialGradient>

        {/* Machined Torx bolt button head */}
        <radialGradient id={boltHeadId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F4F8FB" />
          <stop offset="45%" stopColor="#A6B2BD" />
          <stop offset="82%" stopColor="#4D5762" />
          <stop offset="100%" stopColor="#232930" />
        </radialGradient>

        {/* Drop shadow creating 2.3mm laser-cut steel thickness */}
        <filter id={edgeShadowId} x="-8%" y="-8%" width="116%" height="116%">
          <feDropShadow dx="1.5" dy="2.5" stdDeviation="2.5" floodColor="#02050A" floodOpacity="0.88" />
        </filter>

        {/* Cutout mask for holes, slots, spider arms, bolts, and axle */}
        <mask id={maskId}>
          <rect x="0" y="0" width="300" height="300" fill="white" />
          {SPIDER_CUTOUTS.map((d, i) => (
            <path key={`sp-${i}`} d={d} fill="black" />
          ))}
          {ARM_SLOTS.map((d, i) => (
            <path key={`as-${i}`} d={d} stroke="black" strokeWidth="3.4" strokeLinecap="round" />
          ))}
          {COOLING_HOLES.map((h, i) => (
            <circle key={`ch-${i}`} cx={h.x} cy={h.y} r={h.r} fill="black" />
          ))}
          {COOLING_SLOTS.map((s, i) => (
            <path key={`cs-${i}`} d={s.d} stroke="black" strokeWidth="3.2" strokeLinecap="round" />
          ))}
          {/* Center axle bore */}
          <circle cx={CX} cy={CY} r={24.5} fill="black" />
        </mask>
      </defs>

      {/* Deep rear thickness wall (gives real 3D machined steel depth when rotating) */}
      <g transform="translate(2.2, 2.8)" opacity="0.9">
        <g mask={`url(#${maskId})`}>
          <path d={OUTER_PETAL_PATH} fill="#182028" />
        </g>
      </g>

      {/* Secondary edge bevel layer */}
      <g transform="translate(1.1, 1.4)" opacity="0.85">
        <g mask={`url(#${maskId})`}>
          <path d={OUTER_PETAL_PATH} fill="#36404A" />
        </g>
      </g>

      {/* Main machined brushed stainless steel rotor face */}
      <g mask={`url(#${maskId})`} filter={`url(#${edgeShadowId})`}>
        <path d={OUTER_PETAL_PATH} fill={`url(#${steelBaseId})`} />
        <path d={OUTER_PETAL_PATH} fill={`url(#${trackShadeId})`} fillOpacity="0.42" />

        {/* Concentric lathe-turned machining striations on the braking track */}
        {BRUSH_RINGS.map((r, i) => (
          <circle
            key={r}
            cx={CX}
            cy={CY}
            r={r}
            stroke={i % 2 === 0 ? '#E8EFF5' : '#1E2630'}
            strokeOpacity={i % 2 === 0 ? 0.24 : 0.22}
            strokeWidth={i % 3 === 0 ? 1.15 : 0.7}
          />
        ))}

        {/* Dark anodized chamfered inner ring separating braking track & arms */}
        <path
          d={INNER_TRACK_EDGE}
          stroke="#19212A"
          strokeOpacity="0.72"
          strokeWidth="3.2"
          fill="none"
        />

        {/* Subtle anodized inner carrier ring fill */}
        <circle cx={CX} cy={CY} r={54.5} fill={`url(#${carrierId})`} />
        <circle
          cx={CX}
          cy={CY}
          r={53.8}
          stroke="#8FA3B5"
          strokeOpacity="0.34"
          strokeWidth="1.2"
        />
        <circle
          cx={CX}
          cy={CY}
          r={29}
          stroke="#0A1017"
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />
      </g>

      {/* Outer laser-cut chamfer rim highlight */}
      <path
        d={OUTER_PETAL_PATH}
        stroke={`url(#${steelRimId})`}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />

      {/* Crisp internal bevel outlines around spider cutouts */}
      {SPIDER_CUTOUTS.map((d, i) => (
        <path
          key={`bo-${i}`}
          d={d}
          stroke="#D7E2EB"
          strokeOpacity="0.28"
          strokeWidth="0.95"
        />
      ))}

      {/* Subtle chamfer ring around drilled cooling holes */}
      {COOLING_HOLES.map((h, i) => (
        <circle
          key={`cr-${i}`}
          cx={h.x}
          cy={h.y}
          r={h.r + 0.55}
          stroke="#E4EDF4"
          strokeOpacity="0.22"
          strokeWidth="0.7"
        />
      ))}

      {/* Floating carrier rivets joining outer steel track to inner carrier */}
      {CARRIER_RIVETS.map((rv, i) => (
        <g key={`rv-${i}`}>
          <circle cx={rv.x} cy={rv.y} r={5.4} fill="#141C24" stroke="#6E7C8B" strokeWidth="1" />
          <circle cx={rv.x} cy={rv.y} r={3.6} fill={`url(#${boltHeadId})`} />
          <circle cx={rv.x} cy={rv.y} r={1.5} fill="#172029" />
        </g>
      ))}

      {/* Machined center hub lip */}
      <circle
        cx={CX}
        cy={CY}
        r={25.2}
        stroke="#C5D2DD"
        strokeOpacity="0.58"
        strokeWidth="1.4"
      />

      {/* Precision laser-etched spec ring text (spins realistically with the disc!) */}
      <circle
        cx={CX}
        cy={CY}
        r={48.5}
        stroke="#7FA4B0"
        strokeOpacity="0.26"
        strokeWidth="0.7"
        strokeDasharray="2.5 3.5"
      />

      {/* 6 Realistic Machined Torx T25 Steel Bolts */}
      {CARRIER_BOLTS.map((b, i) => (
        <g key={`bolt-${i}`} transform={`translate(${b.x}, ${b.y}) rotate(${b.angle})`}>
          {/* Countersunk dark well */}
          <circle r={7.2} fill="#090E14" opacity="0.88" />
          {/* Steel flange ring */}
          <circle r={6.1} fill={`url(#${boltHeadId})`} stroke="#DCE6EE" strokeWidth="0.45" strokeOpacity="0.7" />
          {/* Hex/Torx recessed star socket */}
          <polygon
            points="0,-3.2 1.1,-1.8 2.8,-1.6 2,0 2.8,1.6 1.1,1.8 0,3.2 -1.1,1.8 -2.8,1.6 -2,0 -2.8,-1.6 -1.1,-1.8"
            fill="#141B24"
            stroke="#596673"
            strokeWidth="0.35"
          />
        </g>
      ))}
    </svg>
  );
}

/**
 * Stationary studio light reflection overlay placed over the spinning rotor.
 * Because this conic highlight does NOT spin, the rotating stainless steel blades
 * pass dynamically through the overhead showroom light for realistic metal luster.
 */
export function BrakeRotorLightSheen({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 rounded-full mix-blend-screen ${className}`}
      style={{
        background:
          'conic-gradient(from 215deg at 50% 50%, rgba(255,255,255,0) 0deg, rgba(196,229,235,0.22) 26deg, rgba(255,255,255,0.34) 44deg, rgba(255,255,255,0) 80deg, rgba(255,255,255,0) 175deg, rgba(154,208,216,0.16) 208deg, rgba(255,255,255,0.22) 226deg, rgba(255,255,255,0) 265deg, rgba(255,255,255,0) 360deg)',
        WebkitMaskImage:
          'radial-gradient(circle, transparent 17%, black 19%, black 92%, transparent 94%)',
        maskImage:
          'radial-gradient(circle, transparent 17%, black 19%, black 92%, transparent 94%)',
      }}
      aria-hidden="true"
    />
  );
}

/**
 * Stacked italicized metallic "BIKE / FAST" wordmark matching the uploaded logo,
 * complete with sculpted chain-link plates and rivets on the B and F.
 */
export function BikeFastWordmarkSvg({ className }: SvgPartProps) {
  const uid = useId().replace(/:/g, '');
  const topGradId = `bf-type-top-${uid}`;
  const bottomGradId = `bf-type-bottom-${uid}`;
  const chainGradId = `bf-chain-metal-${uid}`;
  const wordShadowId = `bf-word-shadow-${uid}`;
  const chainShadowId = `bf-chain-shadow-${uid}`;

  return (
    <svg
      viewBox="0 0 470 218"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Bike Fast"
    >
      <defs>
        <linearGradient id={topGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94D2D8" />
          <stop offset="36%" stopColor="#69AAB2" />
          <stop offset="78%" stopColor="#4F8992" />
          <stop offset="100%" stopColor="#3B6D76" />
        </linearGradient>
        <linearGradient id={bottomGradId} x1="0%" y1="0%" x2="95%" y2="100%">
          <stop offset="0%" stopColor="#8CCAD0" />
          <stop offset="44%" stopColor="#609FA8" />
          <stop offset="100%" stopColor="#396871" />
        </linearGradient>
        <linearGradient id={chainGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A9DEE3" />
          <stop offset="50%" stopColor="#67A4AC" />
          <stop offset="100%" stopColor="#355F67" />
        </linearGradient>
        <filter id={wordShadowId} x="-15%" y="-15%" width="135%" height="140%">
          <feDropShadow dx="-8" dy="8" stdDeviation="7" floodColor="#04080E" floodOpacity="0.88" />
        </filter>
        <filter id={chainShadowId} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="1" dy="2.5" stdDeviation="2.2" floodColor="#060E14" floodOpacity="0.82" />
        </filter>
      </defs>

      <g filter={`url(#${wordShadowId})`}>
        {/* Top Word: BIKE */}
        <g transform="translate(88, 12) skewX(-16)">
          <path
            d="M0 0 H52 C68 0 78 8 78 21 C78 31 71 38 61 41 C73 44 80 52 80 64 C80 79 67 89 48 89 H0 V0 Z M26 33 H44 C50 33 53 30 53 25 C53 21 50 18 44 18 H26 V33 Z M26 70 H45 C52 70 55 67 55 61 C55 55 51 52 44 52 H26 V70 Z"
            fill={`url(#${topGradId})`}
          />
          <path d="M90 0 H118 L118 89 H90 Z" fill={`url(#${topGradId})`} />
          <path
            d="M132 0 H160 V36 L195 0 H229 L188 41 L232 89 H197 L166 54 L160 60 V89 H132 V0 Z"
            fill={`url(#${topGradId})`}
          />
          <path
            d="M240 0 H319 V21 H268 V34 H311 V54 H268 V68 H321 V89 H240 V0 Z"
            fill={`url(#${topGradId})`}
          />

          {/* Metallic chain-link relief sculpted onto the B */}
          <g filter={`url(#${chainShadowId})`} transform="translate(-4, 2)">
            <path
              d="M13 10 C7 12 4 19 6 25 C8 30 14 34 21 35 L42 38 C49 39 55 35 57 29 C59 23 55 16 48 14 L25 9 C21 8 17 8 13 10 Z"
              fill={`url(#${chainGradId})`}
              stroke="#BFE9ED"
              strokeWidth="0.9"
              strokeOpacity="0.65"
            />
            <circle cx="19" cy="22" r="5.5" fill="#1C3940" stroke="#9DD3D8" strokeWidth="1.2" />
            <circle cx="44" cy="27" r="5.5" fill="#1C3940" stroke="#9DD3D8" strokeWidth="1.2" />
            <path
              d="M10 47 C4 51 2 58 5 64 C8 70 14 73 21 71 L46 62 C53 60 57 53 55 46 C53 40 47 37 40 39 L16 45 C14 45 12 46 10 47 Z"
              fill={`url(#${chainGradId})`}
              stroke="#BFE9ED"
              strokeWidth="0.9"
              strokeOpacity="0.65"
            />
            <circle cx="17" cy="59" r="5.5" fill="#1C3940" stroke="#9DD3D8" strokeWidth="1.2" />
            <circle cx="43" cy="50" r="5.5" fill="#1C3940" stroke="#9DD3D8" strokeWidth="1.2" />
            <circle cx="19" cy="41" r="4.8" fill="#467C85" stroke="#B4E3E8" strokeWidth="1.1" />
            <circle cx="19" cy="41" r="2.2" fill="#1A333A" />
          </g>
        </g>

        {/* Bottom Word: FAST */}
        <g transform="translate(38, 112) skewX(-16)">
          <path
            d="M0 0 H76 V22 H28 V36 H68 V57 H28 V90 H0 V0 Z"
            fill={`url(#${bottomGradId})`}
          />
          <path
            d="M112 0 H144 L182 90 H151 L143 70 H107 L99 90 H71 L112 0 Z M136 50 L125 22 L114 50 H136 Z"
            fill={`url(#${bottomGradId})`}
          />
          <path
            d="M189 62 H217 C218 69 224 72 234 72 C243 72 248 69 248 64 C248 58 242 56 226 53 C202 49 191 41 191 26 C191 9 206 -1 232 -1 C257 -1 273 9 275 27 H248 C246 21 240 18 231 18 C223 18 218 21 218 25 C218 30 223 32 239 35 C265 39 277 47 277 62 C277 81 260 92 232 92 C205 92 190 81 189 62 Z"
            fill={`url(#${bottomGradId})`}
          />
          <path
            d="M286 0 H376 V22 H345 V90 H317 V22 H286 V0 Z"
            fill={`url(#${bottomGradId})`}
          />

          {/* Metallic chain-link relief sculpted onto the F */}
          <g filter={`url(#${chainShadowId})`} transform="translate(-3, 2)">
            <path
              d="M6 12 C6 5 12 0 20 0 H59 C67 0 73 5 73 12 C73 19 67 24 59 24 H20 C12 24 6 19 6 12 Z"
              fill={`url(#${chainGradId})`}
              stroke="#BFE9ED"
              strokeWidth="0.9"
              strokeOpacity="0.65"
            />
            <circle cx="20" cy="12" r="5.5" fill="#1C3940" stroke="#9DD3D8" strokeWidth="1.2" />
            <circle cx="59" cy="12" r="5.5" fill="#1C3940" stroke="#9DD3D8" strokeWidth="1.2" />
            <path
              d="M6 46 C6 39 12 34 20 34 H51 C59 34 65 39 65 46 C65 53 59 58 51 58 H20 C12 58 6 53 6 46 Z"
              fill={`url(#${chainGradId})`}
              stroke="#BFE9ED"
              strokeWidth="0.9"
              strokeOpacity="0.65"
            />
            <circle cx="20" cy="46" r="5.5" fill="#1C3940" stroke="#9DD3D8" strokeWidth="1.2" />
            <circle cx="51" cy="46" r="5.5" fill="#1C3940" stroke="#9DD3D8" strokeWidth="1.2" />
            <circle cx="15" cy="76" r="4.8" fill="#467C85" stroke="#B4E3E8" strokeWidth="1.1" />
            <circle cx="15" cy="76" r="2.2" fill="#1A333A" />
          </g>
        </g>

        <path d="M92 60 L446 28 L446 31 L92 63 Z" fill="#C9F1F5" fillOpacity="0.22" />
        <path d="M36 164 L416 130 L416 133 L36 167 Z" fill="#C9F1F5" fillOpacity="0.18" />
      </g>
    </svg>
  );
}

/**
 * Compact header/brand emblem matching the exact assembled Bike Fast logo lockup.
 */
export function BikeFastCompactMark({ className = 'h-9 w-auto' }: SvgPartProps) {
  return (
    <div className={`relative inline-flex items-center select-none ${className}`}>
      <div className="relative h-[126%] aspect-square shrink-0 -mr-[18%]">
        <BrakeRotorSvg className="w-full h-full" />
        <BrakeRotorLightSheen />
      </div>
      <BikeFastWordmarkSvg className="relative z-10 h-[92%] w-auto shrink-0" />
    </div>
  );
}
