import type { CSSProperties } from "react";

/** How far the robot travels, in the drawing's own units. */
const TRAVEL = 540;

const PANELS = [0, 1, 2, 3, 4];
const PANEL_WIDTH = 142;
const PANEL_GAP = 6;
const PANELS_X = 28;
const PANELS_Y = 176;
const PANEL_HEIGHT = 112;
const ARRAY_WIDTH = PANELS.length * PANEL_WIDTH + (PANELS.length - 1) * PANEL_GAP;

/**
 * One cleaning pass, which a still photo can't show: a remote-controlled cleaner
 * crossing a row of dusty panels, leaving them clean behind it. Purely illustrative,
 * so it is hidden from assistive tech and the page says everything in words.
 */
export function RobotIllustration({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 780 350"
      className={className}
      style={{ "--robot-distance": `${TRAVEL}px` } as CSSProperties}
    >
      <defs>
        <linearGradient id="panel-clean" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563a8" />
          <stop offset="0.55" stopColor="#123a70" />
          <stop offset="1" stopColor="#0b2a55" />
        </linearGradient>
        <clipPath id="array-clip">
          <rect x={PANELS_X} y={PANELS_Y} width={ARRAY_WIDTH} height={PANEL_HEIGHT} />
        </clipPath>
      </defs>

      {/* Dusty panels. */}
      {PANELS.map((index) => {
        const x = PANELS_X + index * (PANEL_WIDTH + PANEL_GAP);
        return (
          <g key={index}>
            <rect x={x - 2} y={PANELS_Y - 2} width={PANEL_WIDTH + 4} height={PANEL_HEIGHT + 4} fill="#cfd6ca" />
            <rect x={x} y={PANELS_Y} width={PANEL_WIDTH} height={PANEL_HEIGHT} fill="#8c8a6d" />
          </g>
        );
      })}

      {/* The clean area it has uncovered so far, growing with the robot. */}
      <g clipPath="url(#array-clip)">
        <rect className="robot-clean" x={PANELS_X} y={PANELS_Y} width={TRAVEL + 40} height={PANEL_HEIGHT} fill="url(#panel-clean)" />
      </g>

      {/* Cell lines over both states. */}
      {PANELS.map((index) => {
        const x = PANELS_X + index * (PANEL_WIDTH + PANEL_GAP);
        return (
          <g key={`grid-${index}`} stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1">
            {[1, 2, 3, 4, 5].map((line) => (
              <line key={line} x1={x + (PANEL_WIDTH / 6) * line} y1={PANELS_Y} x2={x + (PANEL_WIDTH / 6) * line} y2={PANELS_Y + PANEL_HEIGHT} />
            ))}
            {[1, 2, 3].map((line) => (
              <line key={line} x1={x} y1={PANELS_Y + (PANEL_HEIGHT / 4) * line} x2={x + PANEL_WIDTH} y2={PANELS_Y + (PANEL_HEIGHT / 4) * line} />
            ))}
          </g>
        );
      })}

      {/* Mounting structure. */}
      <g fill="#6a766a">
        <rect x="120" y="290" width="10" height="44" />
        <rect x="390" y="290" width="10" height="44" />
        <rect x="660" y="290" width="10" height="44" />
      </g>

      {/* The robot. */}
      <g className="robot-body">
        {/* Rotating brush at the front. */}
        <g transform="translate(116 150)">
          <g className="robot-brush">
            <circle r="24" fill="#2f8a2b" />
            {[0, 30, 60, 90, 120, 150].map((angle) => (
              <line key={angle} x1="-29" x2="29" stroke="#4aab3d" strokeWidth="4" strokeLinecap="round" transform={`rotate(${angle})`} />
            ))}
            <circle r="7" fill="#0d120e" />
          </g>
        </g>
        {/* Body and tracks. */}
        <rect x="22" y="106" width="92" height="56" rx="10" fill="#f4f7f1" stroke="#0d120e" strokeWidth="3" />
        <rect x="34" y="118" width="40" height="18" rx="4" fill="#0d120e" />
        <circle cx="44" cy="127" r="3.5" fill="#4aab3d" />
        <circle cx="62" cy="127" r="3.5" fill="#f28a1e" />
        <rect x="16" y="160" width="104" height="16" rx="8" fill="#0d120e" />
        <circle cx="32" cy="168" r="5" fill="#586458" />
        <circle cx="68" cy="168" r="5" fill="#586458" />
        <circle cx="104" cy="168" r="5" fill="#586458" />
        {/* Aerial, with the signal arriving at it. */}
        <line x1="92" y1="106" x2="92" y2="78" stroke="#0d120e" strokeWidth="3" />
        <circle cx="92" cy="76" r="4" fill="#f28a1e" />
        <circle className="robot-signal" cx="92" cy="76" r="16" fill="none" stroke="#f28a1e" strokeWidth="2" />
      </g>

      {/* The remote control that drives it. */}
      <g transform="translate(36 36)">
        <rect x="0" y="0" width="64" height="44" rx="9" fill="#0d120e" />
        <rect x="9" y="9" width="30" height="13" rx="2" fill="#4aab3d" />
        <circle cx="50" cy="16" r="5" fill="#f28a1e" />
        <circle cx="16" cy="32" r="3.5" fill="#f4f7f1" />
        <circle cx="29" cy="32" r="3.5" fill="#f4f7f1" />
        <line x1="54" y1="0" x2="54" y2="-20" stroke="#0d120e" strokeWidth="3" strokeLinecap="round" />
        <circle className="robot-signal" cx="54" cy="-22" r="13" fill="none" stroke="#4aab3d" strokeWidth="2" />
      </g>
    </svg>
  );
}
