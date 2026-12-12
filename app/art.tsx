import { colors, ordered, black } from "../lib/plan";
import type { Plan } from "../lib/plan";
import { makePlan } from "../lib/planner";
import { lessons } from "../lib/lessons";
const owl = makePlan(lessons[0], 1);
export function Star({
  x,
  y,
  r = 13,
  fill = "#ffcf4d",
  rot = 0,
}: {
  x: number;
  y: number;
  r?: number;
  fill?: string;
  rot?: number;
}) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 15})`}
      d="M-2-13Q0-18 2-13Q4-4 12-2Q18 0 12 2Q4 4 2 13Q0 18-2 13Q-4 4-12 2Q-18 0-12-2Q-4-4-2-13Z"
      fill={fill}
      stroke="none"
    />
  );
}
function Accents({ index }: { index: number }) {
  const a = ["#ffbd37", "#fffefa", "#ff9f58", "#ffb637"][index % 4];
  return (
    <g>
      <Star x={-19} y={111} r={14} fill={a} />
      <Star x={22} y={76} r={6} fill="white" />
      <Star x={299} y={171} r={12} fill="white" />
      <Star x={318} y={206} r={7} fill={a} />
      <circle cx="-6" cy="199" r="5" fill="white" />
      <circle cx="277" cy="87" r="5" fill={a} />
      <path
        d="M-18 169l-10 2 M-20 152l-12 -4 M289 118l13 -8 M295 133l16 -3"
        fill="none"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </g>
  );
}
export function Shapes({
  p,
  index = p.steps.length - 1,
  mono = false,
}: {
  p: Plan;
  index?: number;
  mono?: boolean;
}) {
  const painted = !!p.steps[index].paint && !mono;
  return (
    <g strokeLinejoin={p.style === 6 ? "miter" : "round"} strokeLinecap="round">
      {ordered(p.steps, index).map(({ s, j, k }) =>
        s.guide && index >= p.steps.length - 3 ? null : (
          <path
            key={j + "-" + k}
            d={s.d}
            {...colors(s, p, painted)}
            strokeDasharray={s.guide ? "6 4" : undefined}
          />
        ),
      )}
    </g>
  );
}
export function Art({
  p,
  index,
  card,
  mono = false,
}: {
  p: Plan;
  index?: number;
  card?: number;
  mono?: boolean;
}) {
  return (
    <svg
      className="art"
      aria-hidden="true"
      viewBox="0 0 300 300"
      overflow="visible"
    >
      {card != null && (
        <>
          <Accents index={card} />
          <ellipse
            cx="150"
            cy="250"
            rx="98"
            ry="13"
            fill="#62465b"
            opacity=".11"
          />
        </>
      )}
      <Shapes p={p} index={index} mono={mono} />
    </svg>
  );
}
export function Avatar({ second = false }: { second?: boolean }) {
  return (
    <svg width="40" height="40" viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="32" fill={second ? "#e7dbff" : "#ffdd8a"} />
      <g
        stroke={black}
        strokeWidth="2.7"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {second ? (
          <>
            <ellipse cx="21" cy="22" rx="6" ry="15" fill="white" />
            <ellipse cx="43" cy="22" rx="6" ry="15" fill="white" />
            <ellipse cx="32" cy="40" rx="23" ry="17" fill="white" />
          </>
        ) : (
          <>
            <path
              d="M12 30L13 13Q15 10 25 22Q32 20 39 22Q49 10 51 13L52 30C71 64-7 64 12 30Z"
              fill="#ffab49"
            />
            <path
              d="M13 41Q16 33 24 41Q32 35 40 41Q48 33 51 41Q42 61 17 49Z"
              stroke="none"
              fill="#fff5db"
            />
            <path d="M27 23l1 4m5-5v6m5-5l-1 4" />
          </>
        )}
        <path
          d="M22 35v2m20-2v2M27 43Q29 46 32 42Q35 46 37 43M31 40h2"
          fill="none"
        />
        <path d="M15 41h3m28 0h3" stroke="#ff8c88" strokeWidth="4" />
      </g>
    </svg>
  );
}
export function HeroOwl() {
  return (
    <svg
      className="mascot"
      viewBox="0 0 335 325"
      aria-hidden="true"
      overflow="visible"
    >
      <ellipse cx="148" cy="282" rx="114" ry="12" fill="#5c4257" opacity=".1" />
      <path
        d="M-16 225Q27 237 14 258C2 276-22 243 22 245Q64 248 53 213"
        fill="none"
        stroke="#ad93ed"
        strokeWidth="3"
        strokeDasharray="6 8"
        strokeLinecap="round"
      />
      <Star x={29} y={113} r={15} />
      <Star x={14} y={141} r={7} />
      <Star x={230} y={33} r={10} fill="#b899ff" />
      <g fill="none" strokeLinecap="round" strokeWidth="6">
        <path d="M49 55l-14-19m31 10L61 20M33 72L8 61" stroke="#ffb331" />
      </g>
      <g transform="translate(-12 25) rotate(-8 150 150) scale(1.04)">
        <Shapes p={owl} />
        <path
          d="M81 67L73 57L91 63M219 67L227 57L209 63"
          fill="#ffafcf"
          stroke="#ffafcf"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M100 121l4-3m51-53l4 5 7-7m-40 0l6 6 6-7"
          stroke="white"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
      <g
        stroke={black}
        strokeWidth="4.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g transform="translate(298 67) rotate(22)">
          <rect x="-17" y="0" width="34" height="45" rx="12" fill="#ff8f9e" />
          <path fill="#ffcb47" d="M-17 35h34v155l-17 37-17-37Z" />
          <path d="M-8 40v140" stroke="#fff29f" strokeWidth="6" />
          <path d="M10 36v147" stroke="#eb913a" strokeWidth="7" />
          <path d="M-17 35h34v155l-17 37-17-37Z" fill="none" />
          <rect x="-19" y="23" width="38" height="16" rx="4" fill="#b2d4ed" />
          <path d="M-17 190q8-12 17 0q8-12 17 0L0 227Z" fill="#ffdebc" />
          <path fill={black} d="M-6 214H6L0 227Z" />
        </g>
        <path d="M223 179Q294 142 271 196Q250 224 218 212" fill="#a07cec" />
        <path d="M250 186l-8 7m17 0l-7 8" stroke="#7855c0" strokeWidth="3.7" />
      </g>
    </svg>
  );
}
export function ToolsArt() {
  return (
    <svg
      viewBox="0 0 320 320"
      className="mascot"
      aria-hidden="true"
      overflow="visible"
    >
      <ellipse cx="165" cy="280" rx="104" ry="12" fill="#6b4c56" opacity=".1" />
      <g
        stroke="#412f38"
        strokeWidth="4.7"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g transform="translate(83 63) rotate(-20)">
          <path d="M-17 140V7L0 -34L17 7V140Z" fill="#ffbd41" />
          <path d="M-7 13L-7 97" stroke="#fff2a0" strokeWidth="6" />
          <path d="M-17 8L0 -34L17 8L6 4L0 10L-8 3Z" fill="#ffe1c5" />
          <path d="M-6 -20L0 -34L6 -20Z" fill={black} />
        </g>
        <g transform="translate(148 63) rotate(-5)">
          <rect x="-17" y="-4" width="34" height="101" rx="5" fill="#a889f9" />
          <path d="M-13-4V-16L-5-33H6L13-16V-4Z" fill="#b79cfc" />
          <path d="M-16 9h32M-16 20h32" strokeWidth="4" />
          <path d="M-8 30v42" stroke="#e0ceff" strokeWidth="5" />
        </g>
        <g transform="translate(203 79) rotate(16)">
          <path d="M-15 6L15 6L9 130Q0 154-9 130Z" fill="#ff8f76" />
          <path d="M-15 5C-58-29-4-38-6-78C8-58 45-19 13 5Z" fill="#9c5b43" />
          <path
            d="M-25-27Q-6-49-6-78Q21-44 22-26Q12-33 10-19Q6-9-1-22Q-9-35-13-23Q-21-16-25-27Z"
            fill="#ff8db6"
          />
          <rect x="-16" y="4" width="32" height="37" rx="4" fill="#b4d4ed" />
          <path d="M-14 31H14" strokeWidth="3" />
        </g>
        <g transform="translate(250 107) rotate(31)">
          <rect x="-18" y="-31" width="36" height="134" rx="6" fill="#84c4ff" />
          <path
            d="M-18-18H-2M-18-4H-9M-18 10H-2M-18 24H-9M-18 38H-2"
            strokeWidth="3.6"
          />
        </g>
        <g transform="rotate(7 158 200)">
          <path
            d="M74 129H242L225 254Q222 277 160 277Q96 277 93 254Z"
            fill="#78dbbd"
          />
          <path
            d="M213 153L200 254Q163 271 110 259Q218 288 222 253L236 153"
            fill="#48c4a6"
            stroke="none"
          />
          <path d="M103 167l7 59m2 13l1 4" stroke="#bcffe1" strokeWidth="8" />
          <rect x="64" y="118" width="187" height="32" rx="13" fill="#a1ebd4" />
          <path d="M79 128h90" stroke="#e2fff1" strokeWidth="6" />
          <g fill={black}>
            <ellipse cx="129" cy="195" rx="7" ry="9" />
            <ellipse cx="188" cy="195" rx="7" ry="9" />
          </g>
          <path d="M146 202Q158 222 171 202" fill="none" />
          <path d="M114 210h10m70 0h10" stroke="#ff9292" strokeWidth="10" />
        </g>
        <path
          d="M70 224C48 192 16 223 63 257C118 242 95 197 70 224Z"
          fill="#ff97ac"
          strokeWidth="4"
          transform="rotate(19 65 230)"
        />
        <path
          d="M281 161L286 175L300 178L288 187L289 203L276 194L261 201L265 186L255 174L271 173Z"
          fill="#ffcf50"
          strokeWidth="3.5"
        />
        <path
          d="M45 130L22 118M40 149L15 147"
          stroke="#ae88f7"
          strokeWidth="6"
        />
      </g>
      <Star x={248} y={28} r={11} />
      <Star x={302} y={242} r={9} fill="#9a78f0" />
    </svg>
  );
}
