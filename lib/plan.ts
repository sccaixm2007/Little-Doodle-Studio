export type Words = [string, string];
export const levels = [
  ["Beginner", "初级"],
  ["Intermediate", "中级"],
  ["Advanced", "进阶"],
];
export const styles = [
  ["Cute Plush", "毛绒玩具"],
  ["Kawaii", "日系可爱"],
  ["Cartoon", "儿童卡通"],
  ["Chibi", "大头娃娃"],
  ["Storybook", "绘本"],
  ["Simple Sketch", "简笔素描"],
  ["Pixel Art", "像素画"],
  ["Watercolor", "水彩"],
  ["Fantasy", "奇幻"],
];
export const categories = [
  ["All lessons", "全部课程"],
  ["Animals", "动物"],
  ["Fantasy", "幻想"],
  ["Food", "美食"],
  ["Nature", "自然"],
  ["Holidays", "节日"],
  ["Favorites", "收藏"],
];
export type Stroke = {
  d: string;
  fill: string;
  ink?: string;
  w?: number;
  ms?: number;
  z?: number;
  detail?: boolean;
  guide?: boolean;
};
export type Step = { say: Words; strokes: Stroke[]; paint?: boolean };
export type Plan = {
  version: 1;
  id: string;
  name: Words;
  category: number;
  level: number;
  style: number;
  steps: Step[];
};
export type Lesson = {
  id: string;
  name: Words;
  category: number;
  bg: string;
  groups: Step[];
  aliases: string[];
};
export const black = "#402e39",
  white = "#fffdf8",
  gold = "#ffcb50",
  pink = "#ff91ac",
  rose = "#ff6e85",
  mint = "#83dfbd",
  lilac = "#b197ef",
  peach = "#ffa864",
  blue = "#8ed9fc",
  lime = "#a6df78",
  teal = "#48bcac",
  brown = "#a75a42",
  cream = "#fff2cf",
  clear = "none";
export const P = (
  d: string,
  fill = clear,
  ink?: string,
  w?: number,
): Stroke => ({ d, fill, ink, w });
const n = (x: number) => Math.round(x * 10) / 10;
export function E(
  x: number,
  y: number,
  a: number,
  b = a,
  fill = clear,
  ink?: string,
  w?: number,
) {
  const u = a * 0.5523,
    v = b * 0.5523;
  return P(
    "M" +
      [x, n(y - b)] +
      " C" +
      [n(x + u), n(y - b), n(x + a), n(y - v), n(x + a), y] +
      " C" +
      [n(x + a), n(y + v), n(x + u), n(y + b), x, n(y + b)] +
      " C" +
      [n(x - u), n(y + b), n(x - a), n(y + v), n(x - a), y] +
      " C" +
      [n(x - a), n(y - v), n(x - u), n(y - b), x, n(y - b)] +
      "Z",
    fill,
    ink,
    w,
  );
}
export const D = (x: number, y: number, r: number, f: string, b = r) =>
  E(x, y, r, b, f, f, 1);
export const S = (en: string, zh: string, ...strokes: Stroke[]): Step => ({
  say: [en, zh],
  strokes,
});
export const extra = (...ss: Stroke[]) =>
  ss.map((s) => ({ ...s, detail: true }));
export const back = (...ss: Stroke[]) => ss.map((s) => ({ ...s, z: -1 }));
export function mapD(d: string, fn: (x: number, y: number) => number[]) {
  return d.replace(/(\d+(?:\.\d+)?)[, ]+(\d+(?:\.\d+)?)/g, (_, x, y) =>
    fn(+x, +y).map(n).join(" "),
  );
}
export const pair = (s: Stroke, x = 150) => [
  s,
  { ...s, d: mapD(s.d, (a, b) => [2 * x - a, b]) },
];
export function polygon(
  pts: number[][],
  fill: string,
  ink?: string,
  w?: number,
) {
  return P(
    "M" + pts.map((a) => a.map(n).join(" ")).join(" L") + "Z",
    fill,
    ink,
    w,
  );
}
export function star(x: number, y: number, r: number, f = gold, points = 5) {
  return polygon(
    Array.from({ length: points * 2 }, (_, i) => {
      const a = (i * Math.PI) / points,
        t = r * (i % 2 ? 0.53 : 1);
      return [x + t * Math.sin(a), y - t * Math.cos(a)];
    }),
    f,
    black,
    3,
  );
}
export function eye(x: number, y: number, r = 12) {
  return [
    D(x, y, r, black, r * 1.12),
    D(n(x - r * 0.27), n(y - r * 0.4), n(r * 0.32), white),
    ...extra(D(n(x + r * 0.36), n(y + r * 0.36), n(r * 0.16), white)),
  ];
}
export const eyes = (x: number, y: number, r = 12, c = 150) => [
  ...eye(x, y, r),
  ...eye(2 * c - x, y, r),
];
export const blush = (x: number, y: number, c = 150, r = 12) => [
  D(x, y, r, pink, r * 0.53),
  D(2 * c - x, y, r, pink, r * 0.53),
];
export const smile = (x: number, y: number, r = 10) =>
  P(
    "M" +
      (x - r) +
      " " +
      y +
      " Q" +
      x +
      " " +
      (y + r * 1.35) +
      " " +
      (x + r) +
      " " +
      y,
    clear,
    black,
    4,
  );
export function ordered(steps: Step[], until = steps.length - 1) {
  return steps
    .slice(0, until + 1)
    .flatMap((g, j) => g.strokes.map((s, k) => ({ s, j, k })))
    .sort((a, b) => (a.s.z || 0) - (b.s.z || 0));
}
const safeColor = /^(none|#[a-fA-F0-9]{6})$/;
export function inspectPath(d: string) {
  if (typeof d !== "string" || d.length > 1800 || !/^[MLQCZ0-9,. ]+$/.test(d))
    throw Error("Unsafe path");
  const tokens = d.match(/[MLQCZ]|\d+(?:\.\d+)?/g) || [];
  if (
    /\d*\.\d*\./.test(d) ||
    tokens.join("") !== d.replace(/[, ]/g, "") ||
    /,[ ,]*,|,[ ]*[A-Z]|[A-Z] *,|,$/.test(d)
  )
    throw Error("Path punctuation");
  let i = 0,
    count = 0,
    x = 0,
    y = 0,
    len = 0;
  while (i < tokens.length) {
    const tag = tokens[i++],
      amount = ({ M: 1, L: 1, Q: 2, C: 3, Z: 0 } as Record<string, number>)[
        tag
      ];
    if (
      amount === undefined ||
      (++count === 1) !== (tag === "M") ||
      (tag === "Z" && i !== tokens.length) ||
      count > 132
    )
      throw Error("Use one continuous stroke");
    for (let j = 0; j < amount; j++) {
      const a = Number(tokens[i++]),
        b = Number(tokens[i++]);
      if (!(a >= 0 && a <= 300 && b >= 0 && b <= 300))
        throw Error("Outside page");
      if (tag !== "M") len += Math.hypot(a - x, b - y);
      x = a;
      y = b;
    }
  }
  if (len < 0.5 || len > 2500) throw Error("Stroke length");
  return len;
}
function checkKeys(v: object, keys: string) {
  if (!v || Object.keys(v).some((k) => !keys.split(" ").includes(k)))
    throw Error("Unknown property");
}
function words(v: Words) {
  if (
    !Array.isArray(v) ||
    v.length !== 2 ||
    v.some(
      (x) =>
        typeof x !== "string" ||
        x.length > 160 ||
        !x.trim() ||
        /[<>\u0000-\u001f]/.test(x),
    )
  )
    throw Error("Use short bilingual text");
}
const int = (x: number, min: number, max: number) =>
  Number.isInteger(x) && x >= min && x <= max;
export function validate(p: Plan): Plan {
  if (JSON.stringify(p).length > 160000) throw Error("File too large");
  checkKeys(p, "version id name category level style steps");
  if (
    p.version !== 1 ||
    typeof p.id !== "string" ||
    !/^[a-z][a-z0-9-]{0,55}$/.test(p.id) ||
    !int(p.category, 1, 5) ||
    !int(p.level, 0, 2) ||
    !int(p.style, 0, 8)
  )
    throw Error("Plan header");
  words(p.name);
  if (
    !Array.isArray(p.steps) ||
    !int(p.steps.length, [5, 8, 15][p.level], [8, 15, 30][p.level])
  )
    throw Error("Step count");
  let total = 0;
  p.steps.forEach((g, i) => {
    checkKeys(g, "say strokes paint");
    words(g.say);
    const last = i === p.steps.length - 1;
    if (
      (g.paint ?? false) !== last ||
      !Array.isArray(g.strokes) ||
      !int(g.strokes.length, last ? 0 : 1, last ? 0 : 12)
    )
      throw Error("Finish with a color step");
    for (const s of g.strokes) {
      checkKeys(s, "d ink fill w z ms detail guide");
      inspectPath(s.d);
      if (
        typeof s.fill !== "string" ||
        !safeColor.test(s.fill) ||
        (s.ink !== undefined &&
          (typeof s.ink !== "string" ||
            !safeColor.test(s.ink) ||
            s.ink === "none")) ||
        (s.w !== undefined &&
          !(typeof s.w === "number" && s.w >= 0.5 && s.w <= 12)) ||
        (s.z !== undefined && !int(s.z, -10, 10)) ||
        (s.ms !== undefined && !int(s.ms, 120, 6000)) ||
        (s.guide !== undefined && typeof s.guide !== "boolean") ||
        (s.detail !== undefined && typeof s.detail !== "boolean")
      )
        throw Error("Stroke properties");
      total++;
    }
  });
  if (
    total > 165 ||
    !p.steps.some((g) => g.strokes.some((s) => !s.guide && s.fill !== "none"))
  )
    throw Error("Needs a colored shape");
  return p;
}
export function drawTime(s: Stroke) {
  return s.ms || Math.min(3800, Math.max(380, inspectPath(s.d) * 5.4));
}
export function timeline(g: Step) {
  let t = 0;
  const frames = g.strokes.map((s, i) => {
    const lift = i ? 300 : 160,
      start = t + lift;
    t = start + drawTime(s);
    return { start, end: t, lift };
  });
  return { frames, duration: g.paint ? 1700 : t + 160 };
}
export function advance(
  time: number,
  dt: number,
  rate: number,
  duration: number,
) {
  return Math.min(duration, time + Math.max(0, dt) * rate);
}
export function colors(s: Stroke, p: Plan, painted: boolean) {
  const ink = s.ink || black,
    colored = s.fill !== "none",
    sketch = p.style === 5;
  const solid = s.fill === ink;
  const outline = sketch ? "#514958" : ink;
  return {
    stroke: s.guide
      ? "#86a8d6"
      : !painted && ink !== white && ink !== black
        ? black
        : outline,
    fill:
      s.guide || !colored
        ? "none"
        : painted && !sketch
          ? s.fill
          : solid && (ink === black || ink === white)
            ? ink
            : white,
    strokeWidth: s.guide
      ? 1.6
      : s.w ||
        [4.8, 4.2, 3.8][p.level] *
          [1, 0.78, 1.23, 1, 0.68, 0.58, 0.78, 0.62, 0.82][p.style],
    opacity: s.guide ? 0.7 : p.style === 7 && painted ? 0.85 : 1,
  };
}

// Authoring helpers always reduce to a single, validated pen-down path.
export function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  ink = black,
) {
  const delta = to - from;
  if (
    ![cx, cy, rx, ry, from, to].every(Number.isFinite) ||
    !delta ||
    Math.abs(delta) > 360 ||
    rx <= 0 ||
    ry <= 0
  )
    throw Error("Invalid arc");
  const count = Math.ceil(Math.abs(delta) / 90),
    a = (from * Math.PI) / 180,
    angle = (delta * Math.PI) / 180 / count;
  const pos = (theta: number, k = 0) => [
    n(cx + rx * (Math.cos(theta) - k * Math.sin(theta))),
    n(cy + ry * (Math.sin(theta) + k * Math.cos(theta))),
  ];
  let d = "M" + pos(a).join(" ");
  for (let i = 0; i < count; i++) {
    const start = a + angle * i,
      end = start + angle,
      k = (4 / 3) * Math.tan(angle / 4);
    d += " C" + [...pos(start, k), ...pos(end, -k), ...pos(end)].join(" ");
  }
  inspectPath(d);
  return P(d, clear, ink);
}
