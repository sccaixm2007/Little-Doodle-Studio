import { P, D, S, mapD, star, blue, gold, pink, black, clear } from "./plan.ts";
import type { Lesson, Plan, Stroke, Step, Words } from "./plan.ts";
export function raster(d: string) {
  // Sample each Bézier in order, snapping the moving nib to a coarse grid.
  const a = d.match(/[MLQCZ]|[\d.]+/g)!,
    grid = 6;
  let i = 0,
    x = 0,
    y = 0,
    mx = 0,
    my = 0;
  const points: number[][] = [];
  const snap = (v: number) =>
    Math.max(6, Math.min(294, Math.round(v / grid) * grid));
  function point(u: number, v: number) {
    const p = points.at(-1),
      X = snap(u),
      Y = snap(v);
    if (!p) {
      points.push([X, Y]);
      return;
    }
    if (p[0] !== X) points.push([X, p[1]]);
    if (p[1] !== Y) points.push([X, Y]);
  }
  while (i < a.length) {
    const cmd = a[i++];
    if (cmd === "Z") {
      point(mx, my);
      break;
    }
    if (cmd === "M") {
      x = mx = +a[i++];
      y = my = +a[i++];
      point(x, y);
      continue;
    }
    const pts = [[x, y]];
    for (let j = 0; j < (cmd === "C" ? 3 : cmd === "Q" ? 2 : 1); j++)
      pts.push([+a[i++], +a[i++]]);
    for (let k = 1; k <= 16; k++) {
      let pp = pts,
        t = k / 16;
      while (pp.length > 1)
        pp = pp
          .slice(1)
          .map(([a, b], i) => [
            a * t + pp[i][0] * (1 - t),
            b * t + pp[i][1] * (1 - t),
          ]);
      point(pp[0][0], pp[0][1]);
    }
    [x, y] = pts.at(-1)!;
  }
  const short = points.filter(
    ([x, y], i, a) =>
      !i ||
      i === a.length - 1 ||
      !(
        (a[i - 1][0] === x && a[i + 1][0] === x) ||
        (a[i - 1][1] === y && a[i + 1][1] === y)
      ),
  );
  if (
    short.length < 2 ||
    short.length > 130 ||
    new Set(short.map((p) => p.join())).size < 2
  )
    return d;
  return (
    "M" +
    short.map((p) => p.join(" ")).join(" L") +
    (d.endsWith("Z") ? "Z" : "")
  );
}
function styled(s: Stroke, style: number) {
  let d = mapD(s.d, (x, y) => {
    const t = (y - 150) / 150;
    const width = [1, 0.94, 1.04, 1 - 0.21 * t, 0.93, 0.93, 0.92, 0.98, 0.92][
      style
    ];
    const height = [1, 0.88, 0.93, 0.89, 1, 0.97, 0.92, 1, 0.96][style];
    const lean = [0, 0, 0.055, 0, -0.045, 0.082, 0, -0.035, 0.03][style];
    return [
      Math.min(299, Math.max(1, 150 + (x - 150) * width + lean * (y - 150))),
      150 + (y - 150) * height,
    ];
  });
  if (style === 6) d = raster(d);
  const tones = [
    "#402e39",
    "#562b48",
    "#31243c",
    "#402f48",
    "#643b38",
    "#554752",
    "#332043",
    "#845775",
    "#453068",
  ];
  return { ...s, d, ink: s.ink || tones[style], w: style === 6 ? 4 : s.w };
}
function shapeHint(s: Stroke): Words {
  const { d } = s;
  if (
    d.includes("C") &&
    d.endsWith("Z") &&
    d.split("C").length === 5 &&
    !/[QL]/.test(d)
  )
    return ["Close the next little oval gently.", "轻轻地把下一个椭圆合起来。"];
  if (d.includes("Q") || d.includes("C"))
    return ["Follow the next curve slowly.", "慢慢跟着笔尖画下一条弧线。"];
  return ["Join the next points with short lines.", "用短线把下几个点连起来。"];
}
function split(groups: Step[], n: number) {
  const out = groups.map((g) => ({ ...g, strokes: g.strokes.slice() }));
  while (out.length < n) {
    let target = out.reduce((a, b) =>
      a.strokes.length >= b.strokes.length ? a : b,
    );
    if (target.strokes.length < 2) break;
    const more = target.strokes.splice(Math.ceil(target.strokes.length / 2));
    const eyeGroup = target.say[0].startsWith("Add two shiny eyes");
    if (eyeGroup)
      target.say = [
        "Start with the left eye. Leave two glints.",
        "先画左眼，留两个小亮点。",
      ];
    else if (
      !target.say[0].startsWith("Follow") &&
      !target.say[0].startsWith("Close")
    ) {
      target.say = [
        "Start here. " + target.say[0],
        "从这里开始。" + target.say[1],
      ];
    }
    out.splice(out.indexOf(target) + 1, 0, {
      say: eyeGroup
        ? ["Match the right eye to the left one.", "右眼和左眼画得一样高。"]
        : more.length > 1
          ? [
              "Finish this part one stroke at a time.",
              "跟着铅笔，一笔一笔完成这个部分。",
            ]
          : shapeHint(more[0]),
      strokes: more,
    });
  }
  return out;
}
export function makePlan(l: Lesson, level = 0, style = 0): Plan {
  let base: Step[] = l.groups
    .map((g) => ({
      ...g,
      strokes: g.strokes
        .filter((s) => !s.detail || level > 0)
        .map((s) => styled(s, style)),
    }))
    .filter((g) => g.strokes.length);
  if (level > 0) {
    const details = l.groups.flatMap((g) => g.strokes).filter((s) => s.detail);
    if (!details.length)
      base.push(
        S(
          "Place a pair of sparkles in the open corners.",
          "在角落加两颗小星光。",
          star(24, 33, 11),
          star(273, 257, 10, pink),
        ),
      );
  }
  const ornaments: Record<number, Step> = {
    1: S(
      "Add two tiny floating hearts.",
      "在空白处添两个小爱心。",
      P("M31 64 C1 43 25 31 31 43 C42 28 55 47 31 64Z", pink),
      P("M265 46 C245 27 262 23 265 30 C278 18 283 31 265 46Z", pink),
    ),
    4: S(
      "Sketch a short leafy sprig.",
      "画一枝小叶子。",
      P("M26 260 Q39 234 65 220"),
      P("M34 244 Q8 226 24 209 Q47 214 34 244Z", "#94d3a4"),
      P("M43 238 Q66 222 75 241 Q60 253 43 238Z", "#82c8a3"),
    ),
    5: S(
      "Hatch a little shadow underneath.",
      "用短斜线画出下方的投影。",
      ...[0, 1, 2, 3, 4].map((i) =>
        P(
          "M" + (112 + i * 16) + " 283 L" + (131 + i * 16) + " 272",
          clear,
          black,
          2,
        ),
      ),
    ),
    7: S(
      "Dot a few drops of paint around the picture.",
      "在空白处点上几滴水彩。",
      D(31, 53, 8, blue),
      D(49, 33, 4, pink),
      D(268, 223, 6, gold),
    ),
    8: S(
      "Add a magic star trail.",
      "画一串魔法星星。",
      star(26, 85, 15, gold, 4),
      star(48, 51, 10, pink, 4),
      star(73, 29, 7, blue, 4),
      star(274, 224, 15, gold, 4),
    ),
  };
  if (ornaments[style]) {
    if (!level && base.length === 7)
      base[6] = {
        say: [
          base[6].say[0] + " " + ornaments[style].say[0],
          base[6].say[1] + ornaments[style].say[1],
        ],
        strokes: [...base[6].strokes, ...ornaments[style].strokes],
      };
    else base.push(ornaments[style]);
  }
  if (l.id === "owl" && level > 0) {
    const eyes = base[3].strokes,
      face = base[4].strokes,
      wings = base[5].strokes;
    base.splice(
      3,
      3,
      S(
        "Add the left eye and two glints.",
        "画左眼，留两个小亮点。",
        ...eyes.slice(0, 3),
      ),
      S(
        "Line up the right eye at the same height.",
        "在同一高度画右眼。",
        ...eyes.slice(3),
      ),
      S("Center the beak between the eyes.", "在两只眼中间加上小嘴。", face[0]),
      S(
        "Add a small oval under each eye.",
        "眼睛下边各添一个小椭圆。",
        ...face.slice(1),
      ),
      S(
        "Curve each wing in toward the tummy.",
        "画两只小翅膀，向肚皮弯。",
        ...wings.slice(0, 2),
      ),
      S(
        "Make two staggered rows of U-shaped feathers.",
        "画两排错开的小 U 形羽毛。",
        ...wings.slice(2),
      ),
    );
  }
  if (l.id === "sisters-train" && level > 0) {
    const [hair, faces, train] = base.slice(3, 6).map((g) => g.strokes);
    base.splice(
      3,
      3,
      S(
        "Sweep a curve across each forehead.",
        "在两个女孩的额头上画弧形刘海。",
        ...hair.slice(0, 2),
      ),
      S(
        "Add a round bun above each fringe.",
        "给每个女孩画一个小发髻。",
        ...hair.slice(2),
      ),
      S(
        "Give the left sister two eyes and a smile.",
        "给左边的女孩画眼睛和微笑。",
        ...faces.slice(0, 3),
      ),
      S(
        "Give the other sister a smile, too.",
        "给另一位女孩也画上眼睛和微笑。",
        ...faces.slice(3),
      ),
      S(
        "Round the roof. Put the bumper below the windows.",
        "画圆顶，在车窗下面画保险杠。",
        ...train.slice(0, 2),
      ),
      S(
        "Draw two wheels, each with a smaller circle inside.",
        "画两个车轮，里面各加一个小圆。",
        ...train.slice(2),
      ),
    );
  }
  if (level === 1) base = split(base, 10);
  if (level === 2) {
    base = split(base, 15);
    base.unshift(
      S(
        "Lightly mark the center and the horizontal midpoint.",
        "轻轻画出竖直和水平中线。",
        { ...P("M150 14 L150 286"), guide: true },
        { ...P("M14 150 L286 150"), guide: true },
      ),
    );
    base.push(
      S(
        "Erase the guides. Add a soft ground shadow.",
        "擦掉辅助线，画一层浅浅的投影。",
        { ...D(150, 276, 82, "#d8cde6", 6), z: -6 },
      ),
      S(
        "Add a smaller, darker shadow in the middle.",
        "中间加一层小一点的深色影子。",
        { ...D(150, 275, 48, "#baaccf", 3), z: -5 },
      ),
    );
  }
  const paint = {
    ...S(
      "Choose your colors. Start with the biggest shape.",
      "选喜欢的颜色，从最大的形状开始涂。",
    ),
    paint: true,
  };
  return {
    version: 1,
    id: l.id,
    name: l.name,
    category: l.category,
    level,
    style,
    steps: [...base, paint],
  };
}
export function matchLesson(text: string, list: Lesson[]) {
  const norm = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[!.。！?'’]/g, "")
      .replace(
        /^(?:please |i (?:would like|want) to draw |how to draw |draw |show me how to draw |a |an |the |cute |little |我想画|画一只|一只|可爱的|画个|画)+/,
        "",
      )
      .trim();
  const q = norm(text);
  return q
    ? list.find((l) =>
        [...l.name, ...l.aliases, l.id].some((s) => norm(s) === q),
      )
    : undefined;
}
