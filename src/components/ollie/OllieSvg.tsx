"use client";
/**
 * Ollie the Outlier, drawn as layered SVG so cosmetics can be combined freely.
 * Layer order (back to front): scene, tail, far legs, backpack, body + pattern,
 * outfit, near legs, accessory, head, eye + expression, glasses, hat.
 * Based on the original Ollie artwork: lime body, curled tail, big turret eye.
 */
import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { SKINS, type Skin } from "@/lib/progression/cosmetics";
import type { OllieLook } from "@/lib/store/types";
import { LAUNCH_CAMPUS } from "@/config/campuses";

/** Campus cosmetics use the launch campus's colors for now; per-campus colors come with more schools. */
const CAMPUS_COLORS = LAUNCH_CAMPUS.colors;

export type OllieMood = "idle" | "cheer" | "wow" | "think" | "still";
export type Expression = "expr-happy" | "expr-excited" | "expr-sleepy" | "expr-cool" | "expr-silly" | "expr-surprised";

const TAIL = "M 74 120 C 48 112, 30 92, 32 70 C 34 46, 56 34, 74 40 C 92 46, 96 66, 84 76 C 74 84, 60 78, 62 68 C 63 62, 70 60, 73 63";
const BODY = "M 64 128 C 60 104, 80 86, 104 84 C 122 82, 134 88, 140 96 C 144 112, 138 128, 124 133 C 104 138, 80 138, 64 128 Z";
const HEAD = "M 118 96 C 118 72, 140 62, 160 68 C 178 74, 190 90, 188 104 C 186 118, 168 126, 148 124 C 130 122, 118 112, 118 96 Z";
const EYE = { cx: 146, cy: 94, r: 17 };

function Leg({ x, fill, stroke }: { x: number; fill: string; stroke: string }) {
  return (
    <g stroke={stroke} strokeWidth={2.5} fill={fill}>
      <rect x={x - 5.5} y={118} width={11} height={32} rx={5} />
      <rect x={x - 8} y={145} width={19} height={7} rx={3.5} />
    </g>
  );
}

function Scene({ id }: { id: string }) {
  switch (id) {
    case "scene-forest":
      return (
        <g>
          <rect width="200" height="170" fill="#0E3A28" />
          {[18, 52, 168, 190].map((x, i) => <path key={x} d={`M ${x} ${150 - i * 4} l -16 0 l 16 -${60 + (i % 2) * 18} l 16 ${60 + (i % 2) * 18} z`} fill={i % 2 ? "#1C5C3E" : "#174F35"} />)}
          <rect y="150" width="200" height="20" fill="#0A2C1E" />
        </g>
      );
    case "scene-city":
      return (
        <g>
          <rect width="200" height="170" fill="#1C2340" />
          {[[0, 70, 30], [30, 50, 26], [56, 82, 22], [150, 60, 28], [178, 40, 22]].map(([x, y, w]) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height={150 - y} fill="#2A3358" />
              {Array.from({ length: 4 }, (_, k) => <rect key={k} x={x + 5 + (k % 2) * 10} y={y + 8 + Math.floor(k / 2) * 16} width="5" height="7" fill="#FFD66B" opacity={0.8} />)}
            </g>
          ))}
          <rect y="150" width="200" height="20" fill="#11162B" />
        </g>
      );
    case "scene-cosmos":
      return (
        <g>
          <rect width="200" height="170" fill="#170F3A" />
          {[[20, 20], [60, 40], [100, 14], [180, 30], [170, 70], [30, 90], [10, 140], [190, 120]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.4 : 2.2} fill="#FAF9F0" />)}
          <circle cx="176" cy="30" r="14" fill="#FF881C" />
          <ellipse cx="176" cy="30" rx="22" ry="5" fill="none" stroke="#FFD0A0" strokeWidth="2" />
          <rect y="150" width="200" height="20" fill="#2A1E5E" />
        </g>
      );
    case "scene-explorer":
      return (
        <g>
          <rect width="200" height="170" fill="#E9DFC4" />
          <path d="M 10 30 C 50 60, 40 110, 90 120 S 170 90, 190 140" fill="none" stroke="#B5552B" strokeWidth="2.5" strokeDasharray="6 6" />
          <path d="M 182 132 l 12 12 m 0 -12 l -12 12" stroke="#B5552B" strokeWidth="3" />
          <circle cx="30" cy="40" r="12" fill="none" stroke="#8A7A55" strokeWidth="1.5" />
          <path d="M 30 26 v 28 M 16 40 h 28" stroke="#8A7A55" strokeWidth="1.2" />
          <rect y="150" width="200" height="20" fill="#D8CBA8" />
        </g>
      );
    case "scene-sunset":
      return (
        <g>
          <defs>
            <linearGradient id="sunset-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF6F61" /><stop offset="1" stopColor="#FFC15E" /></linearGradient>
          </defs>
          <rect width="200" height="170" fill="url(#sunset-sky)" />
          <circle cx="60" cy="120" r="34" fill="#FFE08A" />
          <path d="M 0 135 C 50 115, 120 140, 200 118 V 170 H 0 Z" fill="#8C3B4A" />
        </g>
      );
    case "scene-lake":
      return (
        <g>
          <rect width="200" height="170" fill="#BFE6F5" />
          <path d="M 0 110 L 40 60 L 80 110 L 120 50 L 170 110 Z" fill="#6C8FA8" />
          <rect y="110" width="200" height="60" fill="#7CC3E0" />
          <path d="M 0 110 L 40 150 L 80 110 L 120 160 L 170 110 Z" fill="#6C8FA8" opacity="0.35" />
          <rect y="150" width="200" height="20" fill="#5FA8C7" />
        </g>
      );
    case "scene-campus": // generic Collegiate Gothic quad, no real building or mark
      return (
        <g>
          <rect width="200" height="170" fill="#FBE7B5" />
          <circle cx="30" cy="28" r="12" fill="#FFF4D6" />
          <g fill="#B9AE9C" stroke="#6E6457" strokeWidth="1.5">
            <path d="M 14 140 V 58 L 26 40 L 38 58 V 140 Z" />
            <path d="M 0 140 V 84 H 70 V 140 Z" />
          </g>
          <g fill="#6E6457">
            {[10, 26, 42, 58].map((x) => <path key={x} d={`M ${x} 120 V 102 Q ${x + 4} 94 ${x + 8} 102 V 120 Z`} />)}
            <path d="M 22 72 V 62 Q 26 56 30 62 V 72 Z" />
          </g>
          <path d="M 0 140 C 60 128, 140 146, 200 132 V 170 H 0 Z" fill="#4C9A5B" />
          <rect y="156" width="200" height="14" fill="#3B7F48" />
          <path d="M 150 40 h 30 v 14 h -30 z" fill={CAMPUS_COLORS.primary} />
          <path d="M 150 40 v 40" stroke="#6E6457" strokeWidth="2" />
          <path d="M 150 47 h 30" stroke={CAMPUS_COLORS.secondary} strokeWidth="3" />
        </g>
      );
    default: // meadow
      return (
        <g>
          <rect width="200" height="170" fill="#124B35" />
          <circle cx="178" cy="26" r="10" fill="#C6FF37" opacity="0.25" />
          <path d="M 0 140 C 60 120, 140 150, 200 128 V 170 H 0 Z" fill="#0F3F2C" />
          {[24, 40, 170, 186].map((x) => <path key={x} d={`M ${x} 152 l 3 -10 l 3 10 m -3 0 l 5 -8`} stroke="#2F8A5A" strokeWidth="2" fill="none" />)}
        </g>
      );
  }
}

function Pattern({ id, color }: { id: string; color: string }) {
  switch (id) {
    case "pattern-stripes":
      return <g fill={color}>{[84, 100, 116].map((x) => <path key={x} d={`M ${x} 82 l 10 0 l -4 24 z`} />)}</g>;
    case "pattern-spots":
      return <g fill={color} opacity="0.85">{[[86, 98, 5], [102, 92, 4], [112, 108, 6], [94, 116, 4], [126, 100, 4], [76, 112, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>;
    case "pattern-stars":
      return <g fill={color}>{[[84, 100], [104, 94], [118, 112], [96, 118], [130, 100]].map(([x, y], i) => <path key={i} d={`M ${x} ${y - 5} l 1.6 3.4 3.6 .4 -2.7 2.4 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.7 -2.4 3.6 -.4 z`} />)}</g>;
    case "pattern-geo":
      return <g fill={color} opacity="0.9">{[78, 94, 110, 126].flatMap((x, i) => [96, 114].map((y) => <path key={`${x}-${y}`} d={`M ${x + ((y / 18) % 2) * 6} ${y} l 7 -10 l 7 10 z`} opacity={(i + y) % 3 ? 1 : 0.6} />))}</g>;
    case "pattern-rainbow":
      return <g opacity="0.85">{["#FF5E5E", "#FFB347", "#FFE83F", "#6BE36B", "#4FB3FF", "#9C6BFF"].map((c, i) => <rect key={c} x={64 + i * 13} y="80" width="13" height="60" fill={c} />)}</g>;
    case "pattern-scales":
      return <g fill="none" stroke={color} strokeWidth="2" opacity="0.7">{[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4, 5].map((c) => <path key={`${r}-${c}`} d={`M ${68 + c * 13 + (r % 2) * 6} ${94 + r * 10} a 6 6 0 0 1 12 0`} />))}</g>;
    default:
      return null;
  }
}

function Hat({ id }: { id: string }) {
  switch (id) {
    case "hat-cap":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M 124 74 C 122 50, 160 42, 168 66 Z" fill="#FF881C" />
          <path d="M 158 64 C 176 56, 198 60, 196 70 C 186 67, 172 68, 160 71 Z" fill="#FF881C" />
          <path d="M 146 48 C 140 56, 138 66, 140 72" fill="none" />
          <circle cx="145" cy="47" r="3.5" fill="#FF881C" />
        </g>
      );
    case "hat-beanie":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5">
          <path d="M 122 76 C 118 48, 168 44, 170 74 Z" fill="#4FB3FF" />
          <rect x="120" y="68" width="52" height="10" rx="5" fill="#2F86D6" />
          <circle cx="146" cy="44" r="7" fill="#FAF9F0" />
        </g>
      );
    case "hat-campus":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5">
          <path d="M 122 76 C 118 48, 168 44, 170 74 Z" fill={CAMPUS_COLORS.primary} />
          <path d="M 128 58 C 140 52, 156 52, 166 60" fill="none" stroke={CAMPUS_COLORS.secondary} strokeWidth="4" />
          <rect x="120" y="68" width="52" height="10" rx="5" fill={CAMPUS_COLORS.secondary} />
          <circle cx="146" cy="44" r="7" fill={CAMPUS_COLORS.secondary} />
        </g>
      );
    case "hat-party":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M 132 72 L 150 30 L 164 70 Z" fill="#B49BFF" />
          <circle cx="146" cy="56" r="2.5" fill="#FFE83F" stroke="none" />
          <circle cx="152" cy="44" r="2.5" fill="#FF881C" stroke="none" />
          <circle cx="155" cy="62" r="2.5" fill="#C6FF37" stroke="none" />
          <circle cx="150" cy="29" r="5" fill="#FF881C" />
        </g>
      );
    case "hat-crown":
      return <path d="M 130 72 L 132 50 L 140 60 L 148 44 L 156 60 L 164 50 L 166 72 Z" fill="#FFC93C" stroke="#4A3005" strokeWidth="2.5" strokeLinejoin="round" />;
    case "hat-safari":
      return (
        <g stroke="#3A2E14" strokeWidth="2.5">
          <ellipse cx="148" cy="70" rx="32" ry="7" fill="#D8C08A" />
          <path d="M 128 70 C 128 46, 168 46, 168 70 Z" fill="#E6D3A3" />
          <rect x="128" y="62" width="40" height="6" fill="#8A6B3A" />
        </g>
      );
    case "hat-mini":
      return (
        <g stroke="#0B2E22" strokeWidth="2" transform="rotate(-12 150 62)">
          <path d="M 140 70 C 139 56, 160 52, 163 68 Z" fill="#C6FF37" />
          <path d="M 158 66 C 168 62, 178 64, 177 69 C 171 68, 164 68, 159 70 Z" fill="#C6FF37" />
        </g>
      );
    case "hat-sprout":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5" strokeLinecap="round">
          <path d="M 150 70 C 150 60, 148 54, 146 48" fill="none" />
          <path d="M 146 52 C 134 52, 128 44, 130 38 C 140 38, 146 44, 146 52 Z" fill="#6BE36B" />
          <path d="M 147 54 C 158 56, 166 48, 164 42 C 154 40, 148 46, 147 54 Z" fill="#3FAE5A" />
        </g>
      );
    default:
      return null;
  }
}

function Glasses({ id }: { id: string }) {
  switch (id) {
    case "glasses-sun":
      return (
        <g>
          <path d="M 129 92 L 118 88" stroke="#0B2E22" strokeWidth="3" />
          <circle cx={EYE.cx} cy={EYE.cy} r="16" fill="#101418" stroke="#FF881C" strokeWidth="3" />
          <path d="M 138 86 l 6 -4" stroke="#FAF9F0" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case "glasses-round":
      return (
        <g fill="none" stroke="#3A2E14" strokeWidth="2.5">
          <path d="M 130 92 L 118 88" />
          <circle cx={EYE.cx} cy={EYE.cy} r="17" />
          <path d="M 138 84 l 5 -3" stroke="#FAF9F0" strokeLinecap="round" />
        </g>
      );
    case "glasses-star":
      return (
        <g>
          <path d="M 130 92 L 118 88" stroke="#0B2E22" strokeWidth="3" />
          <path d={`M ${EYE.cx} ${EYE.cy - 20} l 5.5 11 12.5 1.8 -9 8.7 2.2 12.5 -11.2 -5.9 -11.2 5.9 2.2 -12.5 -9 -8.7 12.5 -1.8 z`} fill="#FF5EA8" stroke="#0B2E22" strokeWidth="2.5" strokeLinejoin="round" opacity="0.95" />
        </g>
      );
    default:
      return null;
  }
}

function Backpack({ id }: { id: string }) {
  if (id === "none") return null;
  const color = id === "pack-campus" ? "#2B4C9B" : id === "pack-rocket" ? "#B8BEC6" : "#FF881C";
  return (
    <g stroke="#0B2E22" strokeWidth="2.5" strokeLinejoin="round">
      {id === "pack-rocket" && <path d="M 84 104 l -6 18 l 6 -6 l 6 6 z" fill="#FF881C" />}
      <rect x="76" y="66" width="30" height="36" rx={id === "pack-rocket" ? 14 : 9} fill={color} transform="rotate(-18 91 84)" />
      {id === "pack-campus" && <text x="86" y="90" fontSize="14" fontWeight="800" fill="#F2C14E" stroke="none" transform="rotate(-18 91 84)">O</text>}
      {id === "pack-day" && <rect x="82" y="84" width="18" height="10" rx="3" fill="#FFB060" transform="rotate(-18 91 84)" />}
    </g>
  );
}

function Accessory({ id }: { id: string }) {
  switch (id) {
    case "acc-bowtie":
      return (
        <g stroke="#0B2E22" strokeWidth="2" strokeLinejoin="round">
          <path d="M 126 116 l -10 -7 l 0 14 z M 126 116 l 10 -7 l 0 14 z" fill="#FF5E7E" />
          <circle cx="126" cy="116" r="3" fill="#FF5E7E" />
        </g>
      );
    case "acc-scarf":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M 116 104 C 124 112, 138 114, 146 112 L 146 120 C 136 124, 120 120, 112 112 Z" fill="#FF881C" />
          <path d="M 122 114 l -6 20 l 9 0 l 4 -18 z" fill="#FF6A00" />
        </g>
      );
    case "acc-campus-scarf":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M 116 104 C 124 112, 138 114, 146 112 L 146 120 C 136 124, 120 120, 112 112 Z" fill={CAMPUS_COLORS.primary} />
          <path d="M 122 114 l -6 20 l 9 0 l 4 -18 z" fill={CAMPUS_COLORS.primary} />
          <path d="M 119 124 h 8 M 117 130 h 8" stroke={CAMPUS_COLORS.secondary} strokeWidth="3" />
          <path d="M 128 112 v 8 M 138 113 v 8" stroke={CAMPUS_COLORS.secondary} strokeWidth="3" />
        </g>
      );
    case "acc-camera":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5">
          <path d="M 120 104 C 122 116, 132 120, 142 116" fill="none" />
          <rect x="124" y="114" width="20" height="14" rx="3" fill="#2A2F36" />
          <circle cx="134" cy="121" r="4.5" fill="#5EC8FF" />
        </g>
      );
    case "acc-binoculars":
      return (
        <g stroke="#0B2E22" strokeWidth="2.5">
          <path d="M 120 104 C 122 114, 132 118, 142 114" fill="none" />
          <rect x="122" y="112" width="9" height="15" rx="3" fill="#3B4C2A" />
          <rect x="133" y="112" width="9" height="15" rx="3" fill="#3B4C2A" />
        </g>
      );
    case "acc-birdbuddy":
      return (
        <g stroke="#0B2E22" strokeWidth="2" transform="translate(58 22)">
          <ellipse cx="12" cy="12" rx="10" ry="8" fill="#4FB3FF" />
          <circle cx="19" cy="7" r="5.5" fill="#4FB3FF" />
          <path d="M 24 7 l 5 1.5 l -5 1.5 z" fill="#FF881C" />
          <circle cx="20" cy="6" r="1.2" fill="#0B2E22" stroke="none" />
        </g>
      );
    default:
      return null;
  }
}

function Outfit({ id, clip }: { id: string; clip: string }) {
  if (id === "outfit-vest")
    return (
      <g clipPath={`url(#${clip})`} stroke="#0B2E22" strokeWidth="2.5">
        <rect x="98" y="80" width="44" height="60" fill="#B5894B" />
        <rect x="106" y="108" width="12" height="9" rx="2" fill="#9A7036" />
        <path d="M 120 82 L 120 140" fill="none" />
      </g>
    );
  if (id === "outfit-raincoat")
    return (
      <g clipPath={`url(#${clip})`} stroke="#0B2E22" strokeWidth="2.5">
        <rect x="58" y="80" width="90" height="62" fill="#FFD23F" />
        {[100, 112, 124].map((y) => <circle key={y} cx="128" cy={y} r="2.2" fill="#0B2E22" stroke="none" />)}
      </g>
    );
  return null;
}

function Face({ expression, outline, body, shade }: { expression: Expression; outline: string; body: string; shade: string }) {
  const pupilR = expression === "expr-excited" ? 9.5 : expression === "expr-surprised" ? 6 : 8.5;
  return (
    <g>
      <circle cx={EYE.cx} cy={EYE.cy} r={EYE.r} fill={body} stroke={outline} strokeWidth="3" />
      <circle cx={EYE.cx + 3} cy={EYE.cy} r={pupilR} fill={outline} />
      <circle cx={EYE.cx + 6} cy={EYE.cy - 4} r="2.8" fill="#FAF9F0" />
      {expression === "expr-excited" && <circle cx={EYE.cx} cy={EYE.cy + 4} r="1.6" fill="#FAF9F0" />}
      {(expression === "expr-sleepy" || expression === "expr-cool") && (
        <path
          d={expression === "expr-sleepy" ? `M ${EYE.cx - 17} ${EYE.cy} A 17 17 0 0 1 ${EYE.cx + 17} ${EYE.cy} Z` : `M ${EYE.cx - 17} ${EYE.cy - 3} A 17 17 0 0 1 ${EYE.cx + 17} ${EYE.cy - 3} Z`}
          fill={shade}
          stroke={outline}
          strokeWidth="3"
        />
      )}
      <circle cx="182" cy="94" r="1.8" fill={outline} />
      {expression === "expr-excited" ? (
        <g>
          <path d="M 160 106 Q 171 124 183 105 Z" fill={outline} />
          <path d="M 166 112 Q 172 118 178 111 Q 172 114 166 112 Z" fill="#FF7A8A" />
        </g>
      ) : expression === "expr-surprised" ? (
        <ellipse cx="172" cy="110" rx="4" ry="5" fill={outline} />
      ) : expression === "expr-silly" ? (
        <g>
          <path d="M 160 108 Q 170 116 182 107" fill="none" stroke={outline} strokeWidth="3" strokeLinecap="round" />
          <path d="M 170 113 C 170 124, 182 126, 182 116 L 179 110 Z" fill="#FF7A8A" stroke={outline} strokeWidth="2" />
        </g>
      ) : expression === "expr-cool" ? (
        <path d="M 162 110 Q 172 114 182 106" fill="none" stroke={outline} strokeWidth="3" strokeLinecap="round" />
      ) : expression === "expr-sleepy" ? (
        <path d="M 166 110 Q 172 113 178 110" fill="none" stroke={outline} strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M 160 107 Q 170 117 182 107" fill="none" stroke={outline} strokeWidth="3" strokeLinecap="round" />
      )}
    </g>
  );
}

const MOODS: Record<OllieMood, { y?: number[]; rotate?: number[]; duration: number; repeat: number }> = {
  idle: { y: [0, -1.5, 0], duration: 3.2, repeat: Infinity },
  cheer: { y: [0, -14, 0, -8, 0], duration: 0.9, repeat: 1 },
  wow: { y: [0, -18, 0, -10, 0], rotate: [0, -4, 3, 0, 0], duration: 1, repeat: 2 },
  think: { rotate: [0, -3, 0], duration: 2.4, repeat: Infinity },
  still: { duration: 0, repeat: 0 },
};

export interface OllieSvgProps {
  look: OllieLook;
  mood?: OllieMood;
  expression?: Expression;
  crop?: "full" | "head";
  scene?: boolean;
  className?: string;
  title?: string;
  /** Overrides the equipped skin, e.g. with a rarity tier color during the reveal. */
  skinOverride?: Skin;
}

export function OllieSvg({ look, mood = "idle", expression, crop = "full", scene = true, className, title, skinOverride }: OllieSvgProps) {
  const uid = useId().replace(/:/g, "");
  const skin = skinOverride ?? SKINS[look.skin] ?? SKINS["skin-original"];
  const expr = (expression ?? look.expression ?? "expr-happy") as Expression;
  const bodyFill = skin.gradient ? `url(#g${uid})` : skin.body;
  const m = MOODS[mood];
  const viewBox = crop === "head" ? "110 38 92 92" : "0 0 200 170";
  const animate: Record<string, number[]> = {};
  if (m.y) animate.y = m.y;
  if (m.rotate) animate.rotate = m.rotate;

  const layer = (node: ReactNode) => node;
  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title ?? "Ollie the chameleon"}>
      <defs>
        <clipPath id={`b${uid}`}><path d={BODY} /></clipPath>
        {skin.gradient && (
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
            {skin.gradient.map((c, i) => <stop key={c} offset={i / (skin.gradient!.length - 1)} stopColor={c} />)}
          </linearGradient>
        )}
      </defs>
      {scene && <Scene id={look.scene} />}
      {scene && crop === "full" && <ellipse cx="108" cy="153" rx="62" ry="6" fill="#000" opacity="0.22" />}
      <motion.g
        style={{ originX: "108px", originY: "150px" }}
        animate={Object.keys(animate).length ? animate : undefined}
        transition={{ duration: m.duration, repeat: m.repeat, ease: "easeInOut" }}
      >
        {/* tail */}
        <motion.g
          style={{ originX: "74px", originY: "118px" }}
          animate={mood === "still" ? undefined : { rotate: [0, -4, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d={TAIL} fill="none" stroke={skin.outline} strokeWidth="22" strokeLinecap="round" />
          <path d={TAIL} fill="none" stroke={bodyFill} strokeWidth="16" strokeLinecap="round" />
        </motion.g>
        <Leg x={84} fill={skin.shade} stroke={skin.outline} />
        <Leg x={128} fill={skin.shade} stroke={skin.outline} />
        {layer(<Backpack id={look.backpack} />)}
        <path d={BODY} fill={bodyFill} stroke={skin.outline} strokeWidth="3" />
        <g clipPath={`url(#b${uid})`}>
          <ellipse cx="102" cy="138" rx="40" ry="11" fill={skin.belly} opacity="0.55" />
          <Pattern id={look.pattern} color={skin.stripe} />
        </g>
        <Outfit id={look.outfit} clip={`b${uid}`} />
        <path d={BODY} fill="none" stroke={skin.outline} strokeWidth="3" />
        <Leg x={70} fill={bodyFill} stroke={skin.outline} />
        <Leg x={116} fill={bodyFill} stroke={skin.outline} />
        <path d={HEAD} fill={bodyFill} stroke={skin.outline} strokeWidth="3" />
        <Accessory id={look.accessory} />
        <Face expression={expr} outline={skin.outline} body={skin.eye} shade={skin.shade} />
        {/* blink */}
        {mood !== "still" && expr !== "expr-sleepy" && (
          <motion.ellipse
            cx={EYE.cx}
            cy={EYE.cy}
            rx={EYE.r}
            ry={EYE.r}
            fill={skin.shade}
            stroke={skin.outline}
            strokeWidth="3"
            style={{ originX: `${EYE.cx}px`, originY: `${EYE.cy - EYE.r}px` }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: [0, 0, 1, 0, 0] }}
            transition={{ duration: 4.5, times: [0, 0.9, 0.93, 0.96, 1], repeat: Infinity }}
          />
        )}
        <Glasses id={look.glasses} />
        <Hat id={look.hat} />
      </motion.g>
    </svg>
  );
}
