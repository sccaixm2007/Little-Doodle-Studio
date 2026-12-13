import {
  P,
  E,
  S,
  eyes,
  blush,
  star,
  extra,
  mapD,
  white,
  pink,
  gold,
  black,
  validate,
} from "./plan.ts";
import type { Lesson, Words } from "./plan.ts";
import { makePlan } from "./planner.ts";

// A short semantic response can drive this lesson without asking a model for coordinates.
export const shirts = {
  coral: "#ff6577",
  mint: "#40c6a1",
  purple: "#9674f7",
  blue: "#50adf4",
};
export const pets = {
  bunny: ["Bunny", "小兔"],
  bear: ["Bear", "小熊"],
  cat: ["Kitten", "小猫"],
} as const;
export type Hoops = {
  scene: "hoops";
  animal: keyof typeof pets;
  shirt: keyof typeof shirts;
  side: "left" | "right";
};
export const starter: Hoops = {
  scene: "hoops",
  animal: "bunny",
  shirt: "coral",
  side: "right",
};
export function readHoops(input: unknown): Hoops {
  const h = input as Hoops;
  if (
    !h ||
    h.scene !== "hoops" ||
    Object.keys(h).sort().join("/") !== "animal/scene/shirt/side" ||
    typeof h.animal !== "string" ||
    !Object.hasOwn(pets, h.animal) ||
    typeof h.shirt !== "string" ||
    !Object.hasOwn(shirts, h.shirt) ||
    !["left", "right"].includes(h.side)
  )
    throw Error("Invalid basketball scene");
  return h;
}
export function hoops(input: Hoops, level = 0, style = 0) {
  const { animal, shirt, side } = readHoops(input);
  const skin =
    animal === "bunny" ? white : animal === "bear" ? "#e9ab72" : "#ffc773";
  const ears =
    animal === "bunny"
      ? S(
          "Add two tall loops for ears.",
          "用两个大圈画长耳朵。",
          P("M75 80 C37 8 78 2 100 70", skin),
          P("M132 70 C152 3 195 9 157 80", skin),
          ...extra(
            P("M83 61 Q63 18 91 59", pink, pink, 3),
            P("M142 59 Q171 16 149 63", pink, pink, 3),
          ),
        )
      : animal === "bear"
        ? S(
            "Add two round ears.",
            "加一对圆圆的耳朵。",
            P("M56 103 C20 69 66 35 89 73", skin),
            P("M147 73 C172 34 212 70 180 103", skin),
          )
        : S(
            "Draw two soft triangles for ears.",
            "画两只圆角三角形的耳朵。",
            P("M54 103 Q42 21 96 71", skin),
            P("M141 71 Q191 21 182 103", skin),
          );
  const group = [
    S(
      "Draw a wide oval a little to one side.",
      "靠画纸一边，先画个扁圆。",
      E(118, 119, 66, 51, skin),
    ),
    ears,
    S(
      "Draw two round eyes. Leave a dot of light in each.",
      "画两只圆眼睛，各留一个亮点。",
      ...eyes(93, 118, 10, 118),
    ),
    S(
      "Add a smile, two cheeks and a jersey.",
      "画笑脸和腮红，再给它穿上球衣。",
      P("M107 130 Q118 150 129 130 Q119 133 107 130Z", pink, black, 2.8),
      ...blush(77, 133, 118, 9),
      P(
        "M87 164 L75 214 Q119 230 166 216 L150 164 Q119 176 87 164Z",
        shirts[shirt],
      ),
    ),
    S(
      "Stretch one paw over the ball. Swing the other one back.",
      "一只手向前拍球，另一只手向后摆。",
      P("M84 161 C49 159 26 187 43 196 Q57 204 80 187", skin),
      P("M155 161 C175 156 221 156 225 171 C229 190 195 175 159 190", skin),
      ...extra(
        P("M105 170 Q117 188 133 170", "none", white, 4),
        star(120, 200, 12, gold),
      ),
    ),
    S(
      "Draw two little shoes pointing away from each other.",
      "两只小鞋朝不同方向迈开。",
      P("M85 217 C50 210 53 247 74 243 Q95 240 106 222", skin),
      P("M132 223 C149 260 181 255 172 233 Q170 227 156 219", skin),
    ),
    S(
      "Draw a ball below the paw. Add its seams.",
      "手掌下面画个圆，再画篮球上的弧线。",
      E(225, 222, 38, 38, "#ff983e"),
      P("M187 222 Q226 238 263 222", "none", black, 3.3),
      P("M225 184 Q240 222 225 260", "none", black, 3.3),
      P("M200 194 Q233 208 204 253", "none", black, 3.3),
      ...extra(
        P("M248 193 Q223 212 249 251", "none", black, 3),
        P("M265 182 L272 169"),
        P("M271 191 L283 186"),
      ),
    ),
  ];
  for (const step of [group[1], group[4], group[5]]) {
    step.strokes.forEach((s, i) => {
      if (i < 2) s.z = -1;
    });
  }
  if (side === "left")
    for (const g of group)
      for (const s of g.strokes) s.d = mapD(s.d, (x, y) => [300 - x, y]);
  const title: Words = [
    pets[animal][0] + " plays basketball",
    pets[animal][1] + "打篮球",
  ];
  const l: Lesson = {
    name: title,
    category: 1,
    bg: "#fff4d3",
    groups: group,
    id: ["hoops", animal, shirt, side].join("-"),
    aliases: [],
  };
  return validate(makePlan(l, level, style));
}

// Strict offline grammar. Unknown details must not disappear behind a near match.
export function localHoops(raw: string): Hoops | undefined {
  const key = raw
    .trim()
    .toLowerCase()
    .replace(/[。！!?.？]+$/g, "")
    .replace(/\s+/g, " ");
  const zh =
    /^(?:我想画|画)?(?:一只|一个)?(?:穿(?:着)?(红|蓝|紫|绿)色?球衣的)?(?:小)?(兔子?|猫|熊)(?:穿(?:着)?(红|蓝|紫|绿)色?球衣)?(?:打|拍)篮球(?:[，,]球在(左|右)边)?$/.exec(
      key.replaceAll(" ", ""),
    );
  const en =
    /^(?:i want to draw |draw )?(?:a |the )?(bunny|rabbit|cat|kitten|bear)(?: (?:in|wearing) a (red|blue|purple|green) jersey)? (?:playing basketball|dribbling a basketball|plays basketball)(?: on the (left|right))?$/.exec(
      key,
    );
  if ((!zh && !en) || (zh?.[1] && zh?.[3])) return;
  const who = zh?.[2] || en?.[1] || "";
  const color = zh?.[1] || zh?.[3] || en?.[2] || "";
  return {
    scene: "hoops",
    animal: ["猫", "cat", "kitten"].includes(who)
      ? "cat"
      : ["熊", "bear"].includes(who)
        ? "bear"
        : "bunny",
    shirt: ["紫", "purple"].includes(color)
      ? "purple"
      : ["绿", "green"].includes(color)
        ? "mint"
        : ["蓝", "blue"].includes(color)
          ? "blue"
          : "coral",
    side: zh?.[4] === "左" || en?.[3] === "left" ? "left" : "right",
  };
}

// Reject obvious template substitutions even if the returned JSON validates.
export function checkHoopsTopic(raw: string, h: Hoops) {
  const subject = raw.toLowerCase();
  const animal = {
    cat: /猫|\b(cat|kitten|kitty)\b/,
    bear: /熊|\b(bear|teddy)\b/,
    bunny: /兔|\b(rabbit|bunny)\b/,
  };
  if (
    !animal[h.animal].test(subject) ||
    !/篮球|\bbasketball\b/.test(subject) ||
    /熊猫|猫头鹰|浣熊|树熊|考拉|大熊星座|熊蜂|兔狲|\bpanda\b/.test(subject)
  )
    throw Error("Only use a matching scene");
  const known = localHoops(raw);
  if (
    known &&
    (known.animal !== h.animal ||
      (/球衣|jersey/.test(subject) && known.shirt !== h.shirt) ||
      (/左边|右边|on the (left|right)/.test(subject) && known.side !== h.side))
  )
    throw Error("Match requested details");
  return h;
}
