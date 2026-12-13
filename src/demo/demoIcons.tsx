import type { DemoStageId, SceneIllustrationKind } from "./demoTypes";

interface StageIconProps {
  stage: DemoStageId;
  color: string;
  className?: string;
}

/**
 * Bespoke architectural dual-tone SVG emblems designed for executive legibility.
 * Crisp 2px geometry + subtle layered fill — never tiny generic icon packs.
 */
export function StageGlyph({ stage, color, className = "h-8 w-8" }: StageIconProps) {
  switch (stage) {
    case "camera":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="12" width="22" height="16" rx="4" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" />
          <path d="M27 16.5L35 12.5V27.5L27 23.5V16.5Z" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="15" cy="20" r="4" stroke={color} strokeWidth="2" />
          <circle cx="15" cy="20" r="1.5" fill={color} />
          <circle cx="10" cy="15.5" r="1.2" fill={color} />
        </svg>
      );
    case "detection":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M7 14V9C7 7.9 7.9 7 9 7H14" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M33 14V9C33 7.9 32.1 7 31 7H26" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7 26V31C7 32.1 7.9 33 9 33H14" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M33 26V31C33 32.1 32.1 33 31 33H26" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="20" cy="15.5" r="3.5" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2" />
          <path d="M13.5 28C13.5 24.4 16.4 22 20 22C23.6 22 26.5 24.4 26.5 28" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "agent":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 5L33 12.5V27.5L20 35L7 27.5V12.5L20 5Z" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="20" cy="20" r="6" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="2" />
          <circle cx="20" cy="20" r="2.2" fill={color} />
          <path d="M20 9V14M20 26V31M10.5 14.5L14.8 17M25.2 23L29.5 25.5M29.5 14.5L25.2 17M14.8 23L10.5 25.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case "evidence":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="8" width="20" height="16" rx="3" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="1.8" />
          <rect x="14" y="15" width="20" height="17" rx="3" fill="var(--surface-panel)" stroke={color} strokeWidth="2" />
          <rect x="14" y="15" width="20" height="17" rx="3" fill={color} fillOpacity="0.16" />
          <path d="M19 24.5L22.5 27.8L29.5 20.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "decision":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 6L34 20L20 34L6 20L20 6Z" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M14.5 20H25.5M21.5 15.5L26 20L21.5 24.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "team_alert":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 7C14.8 7 11 11 11 16.2V23L8 27H32L29 23V16.2C29 11 25.2 7 20 7Z" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M16.5 27C16.8 29.2 18.2 31 20 31C21.8 31 23.2 29.2 23.5 27" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <circle cx="29" cy="11" r="3.2" fill={color} />
        </svg>
      );
    case "human_review":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="17" cy="14" r="5" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" />
          <path d="M8 31C8 25.8 12 22.5 17 22.5C22 22.5 26 25.8 26 31" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <circle cx="29" cy="24" r="6" fill="var(--surface-panel)" stroke={color} strokeWidth="2" />
          <path d="M29 21V24.5M29 27.2H29.01" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "filtered":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 6L32 10.5V19.5C32 26.8 26.8 32.3 20 34.5C13.2 32.3 8 26.8 8 19.5V10.5L20 6Z" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M14.5 20.5L18.2 24.2L26 16.4" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "escalation":
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M20 7L34 31H6L20 7Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M20 16V22.5" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="20" cy="26.8" r="1.5" fill={color} />
        </svg>
      );
  }
}

/**
 * Clean, story-rich visual scene frames for the Evidence Review strip.
 * Reads immediately to non-technical audiences without using real store footage or faces.
 */
export function EvidenceSceneGraphic({ kind }: { kind: SceneIllustrationKind }) {
  const neutral = "var(--border-strong)";
  const info = "var(--status-info)";
  const ok = "var(--status-verified)";
  const warn = "var(--status-warning)";
  const urgent = "var(--status-critical)";

  return (
    <svg
      viewBox="0 0 180 78"
      className="h-[74px] w-full rounded-lg"
      style={{ backgroundColor: "var(--surface-subtle)" }}
      aria-hidden="true"
    >
      {/* Subtle CCTV corner brackets */}
      <path d="M8 15V8H15M172 15V8H165M8 63V70H15M172 63V70H165" stroke={neutral} strokeWidth="1.2" opacity="0.6" />

      {kind === "aisle_pickup" && (
        <>
          <rect x="16" y="14" width="34" height="50" rx="2" fill={neutral} fillOpacity="0.16" stroke={neutral} strokeWidth="1.2" />
          <rect x="22" y="24" width="20" height="8" rx="1.5" fill={info} fillOpacity="0.35" stroke={info} strokeWidth="1.2" />
          <circle cx="88" cy="26" r="7" fill={info} fillOpacity="0.22" stroke={info} strokeWidth="1.6" />
          <path d="M77 58V43C77 38 82 35 88 35C94 35 99 38 99 43V58" fill={info} fillOpacity="0.16" stroke={info} strokeWidth="1.6" />
          <path d="M77 42L46 30" stroke={info} strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 2" />
          <rect x="130" y="14" width="34" height="50" rx="2" fill={neutral} fillOpacity="0.14" stroke={neutral} strokeWidth="1.2" />
        </>
      )}

      {kind === "aisle_conceal" && (
        <>
          <rect x="16" y="14" width="30" height="50" rx="2" fill={neutral} fillOpacity="0.14" stroke={neutral} strokeWidth="1.2" />
          <rect x="64" y="14" width="52" height="52" rx="4" fill="none" stroke={warn} strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="90" cy="27" r="7" fill={warn} fillOpacity="0.22" stroke={warn} strokeWidth="1.6" />
          <path d="M79 58V44C79 39 84 36 90 36C96 36 101 39 101 44V58" fill={warn} fillOpacity="0.18" stroke={warn} strokeWidth="1.6" />
          <rect x="84" y="43" width="12" height="9" rx="2" fill={warn} fillOpacity="0.45" stroke={warn} strokeWidth="1.4" />
          <rect x="134" y="14" width="30" height="50" rx="2" fill={neutral} fillOpacity="0.14" stroke={neutral} strokeWidth="1.2" />
        </>
      )}

      {kind === "aisle_exit" && (
        <>
          <line x1="138" y1="12" x2="138" y2="66" stroke={warn} strokeWidth="2" strokeDasharray="4 3" />
          <text x="144" y="24" fill={warn} fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700">EXIT</text>
          <circle cx="56" cy="30" r="7" fill={info} fillOpacity="0.22" stroke={info} strokeWidth="1.6" />
          <path d="M46 58V46C46 41 50 38 56 38C62 38 66 41 66 46V58" fill={info} fillOpacity="0.16" stroke={info} strokeWidth="1.6" />
          <path d="M74 42H124" stroke={info} strokeWidth="2" strokeLinecap="round" />
          <path d="M118 37L125 42L118 47" stroke={info} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === "benign_inspect" && (
        <>
          <rect x="18" y="14" width="32" height="50" rx="2" fill={neutral} fillOpacity="0.16" stroke={neutral} strokeWidth="1.2" />
          <circle cx="90" cy="27" r="7" fill={info} fillOpacity="0.2" stroke={info} strokeWidth="1.6" />
          <path d="M79 58V44C79 39 84 36 90 36C96 36 101 39 101 44V58" fill={info} fillOpacity="0.14" stroke={info} strokeWidth="1.6" />
          <rect x="61" y="34" width="12" height="10" rx="2" fill={ok} fillOpacity="0.3" stroke={ok} strokeWidth="1.4" />
        </>
      )}

      {kind === "benign_phone" && (
        <>
          <rect x="64" y="15" width="52" height="50" rx="4" fill="none" stroke={warn} strokeWidth="1.3" strokeDasharray="3 3" />
          <circle cx="90" cy="27" r="7" fill={neutral} fillOpacity="0.22" stroke={info} strokeWidth="1.5" />
          <path d="M79 58V44C79 39 84 36 90 36C96 36 101 39 101 44V58" fill={info} fillOpacity="0.12" stroke={info} strokeWidth="1.5" />
          <rect x="94" y="42" width="7" height="11" rx="1.5" fill={ok} fillOpacity="0.4" stroke={ok} strokeWidth="1.4" />
          <text x="122" y="47" fill={ok} fontSize="8" fontFamily="Space Mono, monospace">PHONE</text>
        </>
      )}

      {kind === "benign_return" && (
        <>
          <rect x="18" y="14" width="34" height="50" rx="2" fill={ok} fillOpacity="0.12" stroke={ok} strokeWidth="1.4" />
          <rect x="25" y="25" width="18" height="9" rx="1.5" fill={ok} fillOpacity="0.4" stroke={ok} strokeWidth="1.4" />
          <path d="M76 31L50 30" stroke={ok} strokeWidth="2" strokeLinecap="round" />
          <path d="M55 26L49 30L55 34" stroke={ok} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="96" cy="28" r="7" fill={ok} fillOpacity="0.2" stroke={ok} strokeWidth="1.6" />
          <path d="M85 58V44C85 39 90 36 96 36C102 36 107 39 107 44V58" fill={ok} fillOpacity="0.14" stroke={ok} strokeWidth="1.6" />
          <circle cx="144" cy="39" r="11" fill={ok} fillOpacity="0.18" stroke={ok} strokeWidth="1.8" />
          <path d="M139 39.5L142.5 43L150 35.5" stroke={ok} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {kind === "occluded_shelf" && (
        <>
          <rect x="18" y="14" width="144" height="50" rx="3" fill={neutral} fillOpacity="0.1" stroke={neutral} strokeWidth="1.2" />
          <rect x="44" y="14" width="54" height="50" fill={warn} fillOpacity="0.18" stroke={warn} strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="53" y="42" fill={warn} fontSize="8.5" fontFamily="Space Mono, monospace" fontWeight="700">BLOCKED</text>
          <circle cx="116" cy="29" r="6" fill={neutral} fillOpacity="0.25" stroke={neutral} strokeWidth="1.4" />
        </>
      )}

      {kind === "missing_frame" && (
        <>
          <rect x="34" y="16" width="112" height="46" rx="4" fill={warn} fillOpacity="0.1" stroke={warn} strokeWidth="1.4" strokeDasharray="4 3" />
          <circle cx="90" cy="34" r="8" fill="none" stroke={warn} strokeWidth="1.8" />
          <path d="M90 30V35M90 38.2H90.01" stroke={warn} strokeWidth="2" strokeLinecap="round" />
          <text x="52" y="54" fill={warn} fontSize="8" fontFamily="Space Mono, monospace">INSUFFICIENT VIEW</text>
        </>
      )}

      {kind === "counter_threat" && (
        <>
          <rect x="20" y="44" width="140" height="18" rx="3" fill={neutral} fillOpacity="0.18" stroke={neutral} strokeWidth="1.3" />
          <rect x="112" y="30" width="28" height="14" rx="2" fill={neutral} fillOpacity="0.24" stroke={neutral} strokeWidth="1.2" />
          <rect x="44" y="14" width="60" height="44" rx="4" fill={urgent} fillOpacity="0.12" stroke={urgent} strokeWidth="1.8" />
          <circle cx="64" cy="27" r="6.5" fill={urgent} fillOpacity="0.26" stroke={urgent} strokeWidth="1.6" />
          <path d="M72 34L95 34" stroke={urgent} strokeWidth="2.4" strokeLinecap="round" />
          <text x="114" y="24" fill={urgent} fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700">PRIORITY</text>
        </>
      )}

      {kind === "counter_alarm" && (
        <>
          <circle cx="90" cy="39" r="22" fill={urgent} fillOpacity="0.14" stroke={urgent} strokeWidth="1.8" />
          <circle cx="90" cy="39" r="14" fill={urgent} fillOpacity="0.22" stroke={urgent} strokeWidth="1.8" />
          <path d="M90 31V41M90 45.2H90.01" stroke={urgent} strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {kind === "provider_timeout" && (
        <>
          <rect x="30" y="18" width="120" height="42" rx="4" fill={warn} fillOpacity="0.12" stroke={warn} strokeWidth="1.4" strokeDasharray="4 3" />
          <circle cx="62" cy="39" r="10" fill="none" stroke={warn} strokeWidth="1.8" />
          <path d="M62 34V39L66 42" stroke={warn} strokeWidth="1.8" strokeLinecap="round" />
          <text x="80" y="37" fill={warn} fontSize="8.5" fontFamily="Space Mono, monospace" fontWeight="700">AI TIMEOUT</text>
          <text x="80" y="48" fill={neutral} fontSize="7.5" fontFamily="Space Mono, monospace">FAIL-OPEN SAFE</text>
        </>
      )}

      {kind === "offline_verified" && (
        <>
          <rect x="24" y="16" width="132" height="46" rx="4" fill={ok} fillOpacity="0.1" stroke={ok} strokeWidth="1.4" />
          <circle cx="52" cy="39" r="10" fill={ok} fillOpacity="0.2" stroke={ok} strokeWidth="1.8" />
          <path d="M47.5 39.5L50.8 42.8L57 36.2" stroke={ok} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="70" y="37" fill={ok} fontSize="8.5" fontFamily="Space Mono, monospace" fontWeight="700">ALERT DELIVERED</text>
          <text x="70" y="48" fill={neutral} fontSize="7.5" fontFamily="Space Mono, monospace">LOCAL INTEGRITY OK</text>
        </>
      )}
    </svg>
  );
}
