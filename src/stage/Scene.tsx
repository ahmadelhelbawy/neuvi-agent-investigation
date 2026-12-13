import type { CSSProperties, ReactNode } from "react";
import type { PoseId, SceneKind } from "../story/types";

/**
 * Synthetic camera footage, drawn as SVG. People are privacy silhouettes with
 * no faces: the agent reasons about behaviour, never identity.
 *
 * Figures are built from nested joints rotated with CSS transforms, so moving
 * between two poses is a smooth, natural swing rather than a cut.
 */

const GROUND = 172;
const THIGH = 27;
const SHIN = 27;
const TORSO = 42;
const UPPER_ARM = 21;
const FOREARM = 20;

type Carry = "bottle" | "carton" | "weapon" | "basket" | null;

interface FigureSpec {
  key: string;
  x: number;
  facing?: 1 | -1;
  /** Torso lean toward the facing direction, in degrees. */
  lean?: number;
  /** [shoulder, elbow] in degrees from straight down, forward positive. */
  armF: [number, number];
  armB: [number, number];
  /** [hip, knee] in degrees. A negative knee bends the shin backward. */
  legF: [number, number];
  legB: [number, number];
  carry?: Carry;
  jacket: string;
  legs?: string;
  walking?: boolean;
}

interface PoseSpec {
  figures: FigureSpec[];
  /** Detection box: x, y, width, height. */
  box?: [number, number, number, number];
  floorBasket?: { x: number; carton?: boolean };
}

const STAND_F: [number, number] = [5, 0];
const STAND_B: [number, number] = [-7, 3];
const STEP_F: [number, number] = [24, -8];
const STEP_B: [number, number] = [-20, -20];

const BLUE = "#7FA6D9";
const OLIVE = "#9DBB7C";
const SAND = "#D9B27A";
const DARK = "#6A7790";
const STAFF = "#57B5AB";

const cashier = (armF: [number, number], armB: [number, number]): FigureSpec => ({
  key: "cashier",
  x: 266,
  facing: -1,
  lean: 0,
  armF,
  armB,
  legF: [2, 0],
  legB: [-2, 0],
  jacket: STAFF,
});

const POSES: Record<Exclude<PoseId, "ambient">, PoseSpec> = {
  reach: {
    figures: [
      { key: "a", x: 222, lean: 6, armF: [118, 12], armB: [8, 12], legF: STAND_F, legB: STAND_B, carry: "bottle", jacket: BLUE },
    ],
  },
  conceal: {
    figures: [
      { key: "a", x: 206, lean: 10, armF: [38, 112], armB: [-12, 26], legF: STAND_F, legB: STAND_B, jacket: BLUE },
    ],
    box: [174, 44, 64, 136],
  },
  leave: {
    figures: [
      { key: "a", x: 96, facing: -1, lean: 6, armF: [-22, 18], armB: [24, 18], legF: STEP_F, legB: STEP_B, jacket: BLUE },
    ],
  },
  "fridge-take": {
    figures: [
      { key: "a", x: 196, lean: 5, armF: [100, 8], armB: [6, 10], legF: STAND_F, legB: STAND_B, carry: "carton", jacket: OLIVE },
    ],
    floorBasket: { x: 150 },
  },
  "fridge-bend": {
    figures: [
      { key: "a", x: 184, facing: -1, lean: 58, armF: [14, 8], armB: [30, 6], legF: [62, -98], legB: [46, -92], jacket: OLIVE },
    ],
    floorBasket: { x: 150 },
    box: [126, 78, 86, 102],
  },
  "fridge-basket": {
    figures: [
      { key: "a", x: 104, facing: -1, lean: 4, armF: [-6, 6], armB: [18, 14], legF: STEP_F, legB: STEP_B, carry: "basket", jacket: OLIVE },
    ],
  },
  "display-reach": {
    figures: [
      { key: "a", x: 168, lean: 8, armF: [100, 6], armB: [6, 10], legF: STAND_F, legB: STAND_B, jacket: SAND },
    ],
  },
  "display-hidden": {
    figures: [
      { key: "a", x: 214, lean: 10, armF: [70, 60], armB: [6, 10], legF: STAND_F, legB: STAND_B, jacket: SAND },
    ],
    box: [182, 44, 68, 138],
  },
  "display-hidden-2": {
    figures: [
      { key: "a", x: 220, lean: 16, armF: [40, 100], armB: [0, 20], legF: STAND_F, legB: STAND_B, jacket: SAND },
    ],
  },
  "display-leave": {
    figures: [
      { key: "a", x: 92, facing: -1, lean: 6, armF: [-20, 16], armB: [22, 16], legF: STEP_F, legB: STEP_B, jacket: SAND },
    ],
  },
  "counter-approach": {
    figures: [
      cashier([18, 50], [8, 40]),
      { key: "a", x: 74, lean: 5, armF: [-16, 14], armB: [20, 14], legF: STEP_F, legB: STEP_B, jacket: DARK, legs: "#4A5668" },
    ],
  },
  "counter-threat": {
    figures: [
      cashier([60, 70], [40, 60]),
      { key: "a", x: 122, lean: 4, armF: [86, 4], armB: [4, 12], legF: [12, -4], legB: [-12, 0], carry: "weapon", jacket: DARK, legs: "#4A5668" },
    ],
    box: [128, 60, 58, 38],
  },
  "counter-hold": {
    figures: [
      cashier([152, 24], [142, 30]),
      { key: "a", x: 126, lean: 6, armF: [88, 2], armB: [4, 12], legF: [12, -4], legB: [-12, 0], carry: "weapon", jacket: DARK, legs: "#4A5668" },
    ],
    box: [132, 60, 58, 38],
  },
};

function rad(deg: number) {
  return (deg * Math.PI) / 180;
}

function legHeight([hip, knee]: [number, number]) {
  return THIGH * Math.cos(rad(hip)) + SHIN * Math.cos(rad(hip + knee));
}

function rotate(deg: number): CSSProperties {
  return { transform: `rotate(${deg}deg)` };
}

function Limb({
  at,
  angle,
  length,
  width,
  color,
  className,
  children,
}: {
  at: [number, number];
  angle: number;
  length: number;
  width: number;
  color: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`} className={className}>
      <g className="joint" style={rotate(-angle)}>
        <line x1={0} y1={0} x2={0} y2={length} stroke={color} strokeWidth={width} strokeLinecap="round" />
        {children}
      </g>
    </g>
  );
}

function Carried({ carry }: { carry: Carry }) {
  if (carry === "bottle") {
    return (
      <g>
        <rect x={-3.5} y={FOREARM - 2} width={7} height={15} rx={2.5} fill="#D9A441" />
        <rect x={-1.8} y={FOREARM + 12} width={3.6} height={5} rx={1} fill="#F1D08A" />
      </g>
    );
  }
  if (carry === "carton") {
    return <rect x={-5} y={FOREARM - 1} width={10} height={14} rx={1.5} fill="#E9EEF2" stroke="#7FB4D6" strokeWidth={1.4} />;
  }
  if (carry === "weapon") {
    return (
      <g>
        <rect x={-3} y={FOREARM - 1} width={6} height={17} rx={1.5} fill="#0B0F13" stroke="#F2F4F6" strokeWidth={0.9} />
        <rect x={-9} y={FOREARM - 1} width={8} height={5.5} rx={1.2} fill="#0B0F13" stroke="#F2F4F6" strokeWidth={0.9} />
      </g>
    );
  }
  return null;
}

function Basket({ x, y, carton }: { x: number; y: number; carton?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {carton ? <rect x={-4} y={-9} width={10} height={13} rx={1.5} fill="#E9EEF2" stroke="#7FB4D6" strokeWidth={1.4} /> : null}
      <path d="M-15 0h30l-4 17h-22z" fill="#C4504A" />
      <path d="M-13 5h26M-12 10h24" stroke="#8E3531" strokeWidth={1.2} />
      <path d="M-11 0c0-12 22-12 22 0" fill="none" stroke="#8E3531" strokeWidth={2} />
    </g>
  );
}

function Figure({ spec, walking }: { spec: FigureSpec; walking?: boolean }) {
  const facing = spec.facing ?? 1;
  const lean = spec.lean ?? 0;
  const hipY = GROUND - Math.max(legHeight(spec.legF), legHeight(spec.legB));
  const legColor = spec.legs ?? "#55637A";
  const backTone = 0.72;

  const leg = (pose: [number, number], className: string, opacity: number) => (
    <Limb at={[0, 0]} angle={pose[0]} length={THIGH} width={10} color={legColor} className={className}>
      <g opacity={opacity}>
        <Limb at={[0, THIGH]} angle={pose[1]} length={SHIN} width={9} color={legColor}>
          <path d={`M-4 ${SHIN - 1}h12a3 3 0 0 1 0 6h-12z`} fill="#1B232C" />
        </Limb>
      </g>
    </Limb>
  );

  const arm = (pose: [number, number], className: string, carry: Carry) => (
    <Limb at={[0, -TORSO + 4]} angle={pose[0] + lean} length={UPPER_ARM} width={8.5} color={spec.jacket} className={className}>
      <Limb at={[0, UPPER_ARM]} angle={pose[1]} length={FOREARM} width={7.5} color={spec.jacket}>
        <circle cx={0} cy={FOREARM + 2} r={4.2} fill="#D6DCE2" />
        <Carried carry={carry} />
      </Limb>
    </Limb>
  );

  return (
    <g
      className={walking ? "figure is-walking" : "figure"}
      style={{ transform: `translate(${spec.x}px, ${hipY}px) scaleX(${facing})` }}
    >
      <ellipse cx={2} cy={GROUND - hipY + 4} rx={24} ry={4.5} fill="#000" opacity={0.35} />
      <g opacity={backTone}>{leg(spec.legB, "leg-b", 1)}</g>
      <g className="joint" style={rotate(lean)}>
        <g opacity={backTone}>{arm(spec.armB, "arm-b", null)}</g>
        <line x1={0} y1={-2} x2={0} y2={-TORSO + 6} stroke={spec.jacket} strokeWidth={21} strokeLinecap="round" />
        <circle cx={1.5} cy={-TORSO - 13} r={10} fill="#D6DCE2" />
      </g>
      {leg(spec.legF, "leg-f", 1)}
      <g className="joint" style={rotate(lean)}>
        {arm(spec.armF, "arm-f", spec.carry === "basket" ? null : (spec.carry ?? null))}
      </g>
      {spec.carry === "basket" ? <Basket x={9} y={8} carton /> : null}
    </g>
  );
}

/** Deterministic pseudo-random number, so the shelves look the same on every run. */
function seeded(index: number) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const PRODUCT_TONES = ["#5C7FA3", "#A98B5B", "#7E9A82", "#A0655C", "#8C8FA8", "#5F9AA0", "#B3A46A"];

function ShelfRow({ x, y, width, seed, height = 20 }: { x: number; y: number; width: number; seed: number; height?: number }) {
  const items: ReactNode[] = [];
  let cursor = x + 3;
  let index = 0;
  while (cursor < x + width - 8) {
    const w = 10 + Math.round(seeded(seed + index) * 12);
    const h = height - 5 - Math.round(seeded(seed + index + 50) * 7);
    const tone = PRODUCT_TONES[Math.floor(seeded(seed + index + 90) * PRODUCT_TONES.length)] ?? "#5C7FA3";
    items.push(<rect key={index} x={cursor} y={y - h} width={w} height={h} rx={1.2} fill={tone} />);
    cursor += w + 3;
    index += 1;
  }
  return (
    <g>
      {items}
      <rect x={x} y={y} width={width} height={3} fill="#3B4958" />
    </g>
  );
}

function BackShelves({ from, to, seed, opacity = 0.3 }: { from: number; to: number; seed: number; opacity?: number }) {
  return (
    <g>
      <rect x={from} y={34} width={to - from} height={118} fill="#121A22" />
      <g opacity={opacity}>
        {[62, 90, 118, 146].map((y, row) => (
          <ShelfRow key={y} x={from} y={y} width={to - from} seed={seed + row * 31} />
        ))}
      </g>
    </g>
  );
}

function Room({ children }: { children?: ReactNode }) {
  return (
    <g>
      <rect width={320} height={200} fill="#1A242E" />
      <rect width={320} height={16} fill="#222E3A" />
      <rect x={40} y={6} width={90} height={4} rx={2} fill="#DCE6EE" opacity={0.55} />
      <rect x={190} y={6} width={90} height={4} rx={2} fill="#DCE6EE" opacity={0.55} />
      {children}
      <path d="M0 152h320v48H0z" fill="#27333F" />
      <path d="M0 152h320" stroke="#3A4856" strokeWidth={1.5} />
      <path d="M60 152l-40 48M160 152v48M260 152l40 48" stroke="#2E3B48" strokeWidth={1} />
    </g>
  );
}

function NearShelf({ seed }: { seed: number }) {
  return (
    <g>
      <rect x={262} y={26} width={58} height={150} fill="#0E151C" />
      {[58, 90, 122, 154].map((y, row) => (
        <ShelfRow key={y} x={262} y={y} width={58} seed={seed + row * 17} height={24} />
      ))}
      <rect x={258} y={26} width={5} height={150} fill="#3B4958" />
    </g>
  );
}

function Backdrop({ kind }: { kind: SceneKind }) {
  if (kind === "counter") {
    return (
      <Room>
        <BackShelves from={176} to={320} seed={400} opacity={0.26} />
        <rect x={20} y={46} width={84} height={106} fill="#101820" />
        <rect x={24} y={50} width={36} height={102} fill="#1C2A36" />
        <rect x={64} y={50} width={36} height={102} fill="#1C2A36" />
        <rect x={34} y={24} width={56} height={14} rx={3} fill="#1F6F54" />
        <text x={62} y={34.5} textAnchor="middle" fontSize={9} fontWeight={700} fill="#D7F5E7" letterSpacing={1}>
          EXIT
        </text>
      </Room>
    );
  }
  if (kind === "fridge") {
    return (
      <Room>
        <BackShelves from={0} to={236} seed={210} opacity={0.26} />
        <rect x={236} y={26} width={84} height={150} fill="#0A1820" />
        <rect x={244} y={32} width={76} height={140} fill="#123040" />
        {[64, 98, 132, 166].map((y, row) => (
          <g key={y}>
            {[0, 1, 2, 3, 4].map((col) => (
              <rect
                key={col}
                x={250 + col * 14}
                y={y - 22}
                width={10}
                height={21}
                rx={1.5}
                fill={row % 2 === 0 ? "#E4EDF3" : "#9CCBE2"}
                opacity={0.9}
              />
            ))}
            <rect x={244} y={y} width={76} height={2.5} fill="#2F6F8A" />
          </g>
        ))}
        <rect x={240} y={26} width={5} height={150} fill="#6FB6D6" opacity={0.8} />
      </Room>
    );
  }
  return (
    <Room>
      <BackShelves from={0} to={262} seed={kind === "display" ? 120 : 20} />
      <NearShelf seed={kind === "display" ? 160 : 60} />
      {kind === "aisle" ? (
        <g>
          <rect x={10} y={20} width={44} height={14} rx={3} fill="#1F6F54" />
          <text x={32} y={30.5} textAnchor="middle" fontSize={9} fontWeight={700} fill="#D7F5E7" letterSpacing={1}>
            EXIT
          </text>
        </g>
      ) : null}
    </Room>
  );
}

function Foreground({ kind }: { kind: SceneKind }) {
  if (kind === "display") {
    return (
      <g>
        <rect x={186} y={60} width={62} height={120} rx={3} fill="#32414F" />
        <rect x={186} y={60} width={62} height={26} rx={3} fill="#D9A441" />
        <text x={217} y={78} textAnchor="middle" fontSize={12} fontWeight={800} fill="#2A2110">
          2 for 1
        </text>
        {[112, 140, 168].map((y, row) => (
          <ShelfRow key={y} x={190} y={y} width={54} seed={700 + row * 13} height={22} />
        ))}
      </g>
    );
  }
  if (kind === "counter") {
    return (
      <g>
        <rect x={212} y={108} width={30} height={20} rx={2} fill="#10171E" />
        <rect x={216} y={98} width={22} height={12} rx={2} fill="#3D7C92" />
        <rect x={180} y={126} width={140} height={52} fill="#33414F" />
        <rect x={176} y={124} width={144} height={6} rx={1} fill="#56687A" />
        <rect x={190} y={140} width={120} height={30} fill="#2A3642" />
      </g>
    );
  }
  return null;
}

const WALKERS: Record<SceneKind, { jacket: string; delay: string; duration: string; reverse?: boolean }> = {
  aisle: { jacket: "#8C8FA8", delay: "-3s", duration: "17s" },
  fridge: { jacket: "#A0655C", delay: "-9s", duration: "21s", reverse: true },
  display: { jacket: "#5F9AA0", delay: "-6s", duration: "19s" },
  counter: { jacket: "#B3A46A", delay: "-12s", duration: "23s", reverse: true },
};

function Walker({ kind }: { kind: SceneKind }) {
  const walker = WALKERS[kind];
  return (
    <g
      className={walker.reverse ? "walker walker--reverse" : "walker"}
      style={{ animationDelay: walker.delay, animationDuration: walker.duration }}
    >
      <Figure
        walking
        spec={{
          key: "walker",
          x: 0,
          facing: walker.reverse ? -1 : 1,
          lean: 4,
          armF: [0, 14],
          armB: [0, 14],
          legF: [0, 0],
          legB: [0, 0],
          jacket: walker.jacket,
        }}
      />
    </g>
  );
}

const BOX_TONE = { shoplifting: "#F2B84B", "armed-robbery": "#FF5A5F" } as const;

interface SceneProps {
  kind: SceneKind;
  pose: PoseId;
  /** Draw the detection box for this pose, if it has one. */
  detection?: { label: string; product: keyof typeof BOX_TONE } | null;
  /** Still frames skip ambient movement. */
  still?: boolean;
}

export function Scene({ kind, pose, detection, still }: SceneProps) {
  const spec = pose === "ambient" ? null : POSES[pose];
  const box = detection && spec?.box ? spec.box : null;
  const tone = detection ? BOX_TONE[detection.product] : "#F2B84B";

  return (
    <svg className="scene" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Backdrop kind={kind} />
      {spec?.floorBasket ? <Basket x={spec.floorBasket.x} y={GROUND - 15} carton={spec.floorBasket.carton} /> : null}
      {kind === "counter" && !spec ? <Figure spec={cashier([18, 50], [8, 40])} /> : null}
      {kind === "counter" ? (
        <>
          {spec?.figures.filter((figure) => figure.key === "cashier").map((figure) => <Figure key={figure.key} spec={figure} />)}
          <Foreground kind={kind} />
          {spec?.figures.filter((figure) => figure.key !== "cashier").map((figure) => <Figure key={figure.key} spec={figure} />)}
        </>
      ) : (
        <>
          {spec?.figures.map((figure) => <Figure key={figure.key} spec={figure} />)}
          <Foreground kind={kind} />
        </>
      )}
      {!spec && !still ? <Walker kind={kind} /> : null}
      {box ? (
        <g className="detection-box" style={{ color: tone }}>
          <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={3} fill="none" stroke="currentColor" strokeWidth={2.2} />
          {still ? null : (
            <>
          <rect x={box[0] - 1.1} y={box[1] - 17} width={detection!.label.length * 6.1 + 14} height={17} rx={3} fill="currentColor" />
          <text x={box[0] + 6} y={box[1] - 5} fontSize={10.5} fontWeight={700} fill="#14100A">
            {detection!.label}
          </text>
            </>
          )}
        </g>
      ) : null}
      <rect width={320} height={200} fill="url(#scene-vignette)" />
    </svg>
  );
}

/** Shared SVG definitions. Rendered once at the top of the stage. */
export function SceneDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <radialGradient id="scene-vignette" cx="50%" cy="46%" r="75%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.38" />
        </radialGradient>
      </defs>
    </svg>
  );
}
