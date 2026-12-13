import {
  mapD,
  S,
  P,
  E,
  D,
  pair,
  star,
  eye,
  eyes,
  smile,
  blush,
  extra,
  back,
  polygon,
  black,
  white,
  gold,
  cream,
  peach,
  brown,
  pink,
  rose,
  lilac,
  blue,
  mint,
  lime,
  teal,
  clear,
} from "./plan.ts";
import type { Lesson, Step, Stroke } from "./plan.ts";
const list: Lesson[] = [];
const add = (
  id: string,
  en: string,
  zh: string,
  category: number,
  bg: string,
  aliases: string,
  ...groups: Step[]
) =>
  list.push({
    id,
    name: [en, zh],
    category,
    bg,
    aliases: aliases.split("|"),
    groups,
  });
const peachy = "#fff0d9",
  lav = "#eee8ff",
  sea = "#d9f6ee",
  sky = "#deefff",
  candy = "#ffe5ee",
  butter = "#fff4c7",
  choco = "#995445",
  orange = "#ff9750",
  red = "#ff6075";
const face = (x: number, y: number, r = 12, c = 150) =>
  S(
    "Add two shiny eyes. Leave a tiny light spot in each.",
    "画两只亮眼睛，每只留一个小白点。",
    ...eyes(x, y, r, c),
  );
const happy = (y: number, x = 92, r = 12, c = 150) =>
  S(
    "Draw a little smile and two rosy cheeks.",
    "画一个小笑脸，加上两朵腮红。",
    smile(c, y, r),
    ...blush(x, y, c),
  );
const feet = (x = 110, y = 245, f = gold, c = 150) =>
  S(
    "Add two small oval feet.",
    "画两只椭圆形的小脚。",
    ...pair(E(x, y, 22, 12, f), c),
  );
const shine = (x: number, y: number) =>
  P(
    "M" +
      x +
      " " +
      y +
      " Q" +
      (x + 3) +
      " " +
      (y - 9) +
      " " +
      (x + 15) +
      " " +
      (y - 13),
    clear,
    white,
    6,
  );
const heart = (x: number, y: number, r: number, f = rose) =>
  P(
    "M" +
      x +
      " " +
      (y + r) +
      " C" +
      (x - r * 2) +
      " " +
      y +
      " " +
      (x - r * 0.7) +
      " " +
      (y - r * 1.5) +
      " " +
      x +
      " " +
      (y - r * 0.5) +
      " C" +
      (x + r * 0.7) +
      " " +
      (y - r * 1.5) +
      " " +
      (x + r * 2) +
      " " +
      y +
      " " +
      x +
      " " +
      (y + r) +
      "Z",
    f,
  );
const littleNose = (x: number, y: number) => [
  P(
    "M" +
      (x - 6) +
      " " +
      y +
      " Q" +
      x +
      " " +
      (y - 3) +
      " " +
      (x + 6) +
      " " +
      y +
      " Q" +
      x +
      " " +
      (y + 10) +
      " " +
      (x - 6) +
      " " +
      y +
      "Z",
    pink,
    black,
    3,
  ),
  ...pair(
    P(
      "M" +
        x +
        " " +
        (y + 5) +
        " Q" +
        (x - 6) +
        " " +
        (y + 16) +
        " " +
        (x - 14) +
        " " +
        (y + 8),
      clear,
      black,
      3.6,
    ),
    x,
  ),
];
add(
  "owl",
  "Little Owl",
  "小猫头鹰",
  1,
  lav,
  "owl|cute owl|baby owl|猫头鹰|可爱的猫头鹰|猫头鹰宝宝",
  S(
    "Draw a big U, starting high on the left.",
    "从左上方起笔，画一个胖胖的大 U。",
    P("M59 88 C28 195 53 248 150 248 C247 248 272 195 241 88", "#b79af5"),
  ),
  S(
    "Make two pointy ears and join them with a round curve.",
    "画两只尖耳朵，中间用弧线连起来。",
    P("M59 88 Q43 20 95 56 Q150 33 205 56 Q257 20 241 88", "#b79af5"),
  ),
  S(
    "Draw a soft heart shape inside for the face and tummy.",
    "画一个圆圆的爱心，把脸和肚皮连起来。",
    P(
      "M150 95 C109 50 47 90 72 151 C69 211 110 231 150 231 C190 231 231 211 228 151 C253 90 191 50 150 95Z",
      "#fff9e9",
      "#624567",
      3.5,
    ),
  ),
  face(109, 132, 20),
  S(
    "Add a tiny curved triangle for a beak. Dot the cheeks.",
    "两眼中间画个圆角三角形，再点两朵腮红。",
    P("M137 149 Q150 139 163 149 Q150 174 137 149Z", gold),
    ...blush(87, 157, 150, 12),
  ),
  S(
    "Fold two wings in toward the tummy.",
    "画两只朝肚皮弯的小翅膀。",
    ...pair(
      P(
        "M61 148 C35 147 29 232 74 219 Q107 208 83 181 Q72 170 61 148Z",
        "#9973e2",
      ),
    ),
    ...extra(
      ...[121, 150, 179].map((x) => smile(x, 185, 7)),
      smile(135, 202, 7),
      smile(165, 202, 7),
    ),
  ),
  feet(111, 241),
);
add(
  "cat",
  "Cozy Kitten",
  "橘子小猫",
  1,
  peachy,
  "kitty|cat|kitten|cute kitten|orange cat|猫|小猫|猫咪|橘猫",
  S(
    "Draw a wide round face with two triangle ears.",
    "画一张宽宽的圆脸，顶上留两个三角形耳朵。",
    P(
      "M66 110 Q56 28 84 46 L122 70 Q150 64 178 70 L216 46 Q244 28 234 110 C276 182 225 206 150 206 C75 206 24 182 66 110Z",
      "#ffb461",
    ),
  ),
  S(
    "Tuck a small triangle inside each ear.",
    "耳朵里面各画一个小三角形。",
    ...pair(P("M79 94 L78 63 L104 78 Q88 85 79 94Z", "#ff9990", "#794336", 3)),
    ...extra(
      ...pair(P("M111 76 Q127 116 133 71", orange, orange, 3)),
      P("M143 70 Q150 114 157 70", orange, orange, 3),
    ),
  ),
  S(
    "Curve the belly below the head. Add a curled tail.",
    "在头下方画圆肚子，再加一条翘尾巴。",
    ...back(
      P("M194 209 C251 226 220 163 251 162 C288 162 270 266 190 239Z", peach),
      P("M101 182 Q51 267 150 254 Q249 267 199 182Z", peach),
    ),
    ...extra(E(150, 230, 36, 19, cream, cream)),
  ),
  face(106, 135, 14),
  S(
    "Make a button nose with two curves underneath.",
    "画一个小鼻头，下面画两条弧线。",
    ...littleNose(150, 148),
    ...blush(87, 157),
  ),
  S(
    "Draw short whiskers on both sides.",
    "两边各加两根短胡须。",
    ...pair(P("M69 150 L36 145", clear, black, 4)),
    ...pair(P("M70 163 L42 172", clear, black, 4)),
  ),
  S(
    "Finish with two soft paws and a heart.",
    "画两只小爪子，在中间加颗爱心。",
    heart(150, 222, 24, red),
    ...pair(E(113, 225, 18, 19, cream)),
    ...extra(...pair(P("M106 239 L106 233", clear, black, 3))),
  ),
);
add(
  "dragon",
  "Baby Dragon",
  "小萌龙",
  2,
  sea,
  "baby dragon|dragon|dinosaur|dino|小龙|小恐龙|恐龙|龙",
  S(
    "Start with a round head and a puffy snout.",
    "先画一个圆脑袋，左下方鼓起来做鼻子。",
    P(
      "M67 110 C59 20 225 18 215 133 Q209 184 129 179 C43 187 21 137 67 110Z",
      "#81dfbc",
    ),
  ),
  S(
    "Give your dragon two little golden horns.",
    "在头上加两个金色的小角。",
    ...back(...pair(P("M86 68 Q71 1 111 52Z", gold), 136)),
    ...extra(
      ...back(
        P("M179 56 Q217 8 208 81Z", teal),
        P("M206 81 Q254 55 215 108Z", teal),
      ),
    ),
  ),
  S(
    "Make a pear-shaped body and a curling tail.",
    "画梨形的身体，让尾巴往上翘。",
    ...back(
      P(
        "M105 155 C76 206 72 251 154 252 Q197 254 213 238 Q280 238 268 178 Q251 209 220 201 Q201 156 182 146Z",
        "#81dfbc",
      ),
    ),
    E(145, 214, 40, 34, cream, black, 3.5),
  ),
  S(
    "Draw a tiny wing like a scalloped leaf.",
    "在背上画一片花边叶子当翅膀。",
    P(
      "M195 184 Q218 137 263 128 Q247 149 257 167 Q240 161 234 181 Q213 171 209 198Z",
      "#a599f7",
    ),
    ...extra(P("M210 178 L244 148", clear, black, 3)),
  ),
  face(96, 109, 14, 129),
  S(
    "Add two dot nostrils and a happy smile.",
    "画两个小鼻孔，再加一个微笑。",
    D(67, 134, 3, black),
    D(86, 135, 3, black),
    smile(121, 141, 11),
    ...blush(80, 126, 133, 11),
  ),
  S(
    "Add two little arms, then two round feet.",
    "画两只短手臂，再画圆圆的脚。",
    P("M109 182 Q80 178 83 204 Q97 215 116 196", mint),
    P("M178 175 Q135 193 156 207 Q172 217 192 193", mint),
    E(108, 239, 21, 18, mint),
    E(191, 240, 24, 19, mint),
    ...extra(D(197, 235, 5, cream), D(103, 234, 5, cream)),
  ),
);
add(
  "ice-cream",
  "Happy Ice Cream",
  "开心冰淇淋",
  3,
  candy,
  "ice cream|icecream|strawberry ice cream|冰淇淋|冰激凌|甜筒",
  S(
    "Draw a long triangle with a soft point.",
    "画一个倒三角，底下的尖角画圆一点。",
    P("M83 146 L139 263 Q150 280 161 263 L217 146Z", "#ffbe66"),
  ),
  S(
    "Cross short lines to make a waffle pattern.",
    "斜线交叉，画出蛋筒的小方格。",
    ...[0, 1, 2].flatMap((i) =>
      pair(
        P(
          ["M108 195 L139 165", "M123 226 L185 164", "M138 257 L187 208"][i],
          clear,
          "#b76a38",
          3.6,
        ),
      ),
    ),
  ),
  S(
    "Draw a big upside-down U for a scoop.",
    "画一个倒扣的大 U 当冰淇淋球。",
    P("M65 138 C62 35 238 35 235 138", "#ff99bc"),
  ),
  S(
    "Join the ends with a row of soft bumps.",
    "用一排小波浪连接两端。",
    P(
      "M65 138 C39 159 67 184 94 166 Q118 187 142 167 Q166 190 190 167 C227 193 262 151 235 138",
      "#ff99bc",
    ),
  ),
  face(113, 127, 11),
  happy(140, 94, 9),
  S(
    "Top it with a cherry and a curved stem.",
    "顶上加一颗樱桃，画一根弯弯的梗。",
    E(150, 52, 24, 23, red),
    P("M151 38 Q153 15 176 14", clear, black, 4),
    D(141, 44, 5, white),
    ...extra(
      P("M107 96 L118 89", clear, white, 7),
      P("M141 96 L152 102", clear, gold, 7),
      P("M177 88 L184 95", clear, teal, 7),
    ),
  ),
);
add(
  "penguin",
  "Little Penguin",
  "小企鹅",
  1,
  sky,
  "penguin|企鹅",
  S(
    "Draw a tall egg with a flat bottom.",
    "画一个底部稍平的鸡蛋。",
    P(
      "M150 40 C50 40 63 126 49 191 Q42 255 150 249 Q258 255 251 191 C237 126 250 40 150 40Z",
      "#4e577e",
    ),
  ),
  S(
    "Make a heart-shaped white tummy.",
    "画一个心形的白肚皮。",
    P(
      "M150 102 C99 45 55 113 81 151 C33 246 267 246 219 151 C245 113 201 45 150 102Z",
      white,
    ),
  ),
  face(111, 132, 13),
  S(
    "Add a little beak and pink cheeks.",
    "画小嘴巴和粉脸蛋。",
    E(150, 149, 15, 9, gold),
    ...blush(94, 151),
  ),
  S(
    "Draw a flipper on each side.",
    "左右各画一只小翅膀。",
    ...pair(P("M61 146 Q14 165 38 203 Q55 210 72 177", "#4e577e")),
  ),
  S(
    "Wrap a scarf just under the beak.",
    "在嘴巴下围一条围巾。",
    P(
      "M74 158 Q150 180 226 158 Q245 169 226 184 Q150 210 74 184 Q55 169 74 158Z",
      "#ff7986",
    ),
    P("M181 179 Q210 171 218 218 L192 225Z", red),
    ...extra(
      P("M194 207 L213 201", clear, white, 6),
      P("M105 171 L103 188", clear, cream, 8),
      P("M130 175 L129 193", clear, cream, 8),
    ),
  ),
  feet(),
);

const head = (f: string) =>
  S(
    "Start with a big, slightly squashed circle.",
    "先画一个有点扁的大圆。",
    E(150, 162, 104, 87, f),
  );
const ears = (s: Stroke) =>
  S("Add one ear on each side.", "两边各添一只耳朵。", ...back(...pair(s)));
const nose = S(
  "Draw a tiny nose with a curve on each side.",
  "画一个小鼻子，下面连两条弯线。",
  ...littleNose(150, 179),
  ...blush(84, 183),
);
const paws = (f: string) =>
  S(
    "Add two little paws peeking out.",
    "下面露出两只小爪子。",
    ...pair(E(100, 237, 24, 18, f)),
    ...extra(
      ...pair(P("M94 252 L94 243", clear, black, 3)),
      ...pair(P("M105 252 L105 244", clear, black, 3)),
    ),
  );
const bow = S(
  "Add a bow with two loops and a round knot.",
  "先画蝴蝶结的两个圈，然后加个圆结。",
  ...pair(P("M196 91 Q153 50 164 112 Q172 119 196 102Z", pink), 196),
  E(196, 97, 10, 10, rose),
);
add(
  "rabbit",
  "Bunny Bow",
  "蝴蝶结小兔",
  1,
  candy,
  "rabbit|bunny|兔子|小兔",
  head(white),
  ears(P("M89 105 C24 9 114 2 130 98Z", white)),
  S(
    "Draw long pink loops inside the ears.",
    "耳朵里各画一个粉色的长圈。",
    ...pair(P("M95 85 Q54 10 116 79Z", "#ffbdc9", pink, 3)),
  ),
  face(109, 161, 12),
  nose,
  bow,
  paws(white),
);
add(
  "dog",
  "Floppy Puppy",
  "垂耳小狗",
  1,
  sea,
  "dog|puppy|puppy dog|狗|小狗",
  head("#ffda98"),
  S(
    "Draw two floppy ears like long drops.",
    "画两只水滴形的垂耳朵。",
    ...pair(P("M99 85 C75 40 3 128 32 168 Q63 186 99 85Z", "#bd744d")),
  ),
  S(
    "Put an oval patch around one eye.",
    "给一只眼睛加个椭圆眼罩。",
    E(106, 153, 31, 35, peach, "#ed9552", 3),
  ),
  face(106, 156),
  S(
    "Draw the muzzle and a dark button nose.",
    "画圆圆的嘴部，加上深色的小鼻子。",
    E(150, 189, 43, 29, white),
    D(150, 179, 13, black, 9),
  ),
  S(
    "Let a little pink tongue peek out.",
    "嘴巴下面露出小舌头。",
    P("M136 196 Q149 232 164 196Z", pink),
    ...pair(P("M150 187 Q141 202 128 193", clear, black, 4)),
  ),
  paws(cream),
);
add(
  "panda",
  "Panda Pal",
  "熊猫宝宝",
  1,
  butter,
  "panda|熊猫",
  head(white),
  ears(E(78, 89, 37, 38, "#504456")),
  S(
    "Draw two oval patches around the eyes.",
    "眼睛外面画两个椭圆。",
    ...pair(E(99, 157, 32, 36, "#574754")),
  ),
  face(105, 152, 15),
  nose,
  paws("#544455"),
);
add(
  "fox",
  "Forest Fox",
  "森林小狐狸",
  1,
  peachy,
  "fox|狐狸",
  S(
    "Make a broad head with a pointed chin.",
    "画宽宽的脸和尖下巴。",
    P(
      "M150 72 Q238 66 264 177 Q254 220 150 251 Q46 220 36 177 Q62 66 150 72Z",
      orange,
    ),
  ),
  ears(P("M51 150 L48 39 Q100 41 125 91Z", orange)),
  S(
    "Add a pair of dark ear tips.",
    "加上一对深色的耳尖。",
    ...pair(P("M50 82 L48 39 L87 50Z", choco)),
  ),
  S(
    "Draw snowy cheeks that meet in the middle.",
    "画白色脸颊，两边在中间相遇。",
    P(
      "M36 177 Q83 127 150 198 Q217 127 264 177 Q254 220 150 251 Q46 220 36 177Z",
      white,
    ),
  ),
  face(104, 155),
  S(
    "Finish with a dark nose and smile.",
    "加上一个黑鼻子和微笑。",
    D(150, 194, 13, black, 8),
    smile(150, 211),
    ...blush(87, 185),
  ),
);
add(
  "dolphin",
  "Diving Dolphin",
  "小海豚",
  1,
  sky,
  "dolphin|海豚",
  S(
    "Curve a long arch down toward the tail.",
    "画一道向尾巴弯下来的大弧线。",
    P("M46 135 C55 35 245 25 240 207", "#70c3fa"),
  ),
  S(
    "Make the nose, then sweep back to the tail.",
    "画出长嘴，沿着肚子弯回尾部。",
    P("M46 135 Q4 144 44 166 C98 211 178 142 240 207", "#70c3fa"),
  ),
  S(
    "Add a curved fin on top.",
    "在背上加一片弯鳍。",
    ...back(P("M122 78 Q152 23 202 41 Q179 52 183 99Z", blue)),
  ),
  S(
    "Split the tail into two leaf shapes.",
    "用两片叶子画出尾巴。",
    P(
      "M240 207 Q267 185 282 218 Q258 213 244 229 Q224 258 195 242 Q201 216 240 207Z",
      blue,
    ),
  ),
  S(
    "Draw one flipper and a happy eye.",
    "画一片小鳍和一只快乐的眼睛。",
    P("M132 146 Q116 204 179 201 Q158 175 168 151", blue),
    ...eye(94, 119, 14),
    D(95, 144, 13, pink, 6),
    smile(60, 150),
  ),
  S(
    "Add a few round bubbles.",
    "加几个圆圆的水泡。",
    E(35, 89, 9, 9, white),
    E(57, 58, 14, 14, white),
    E(94, 39, 6, 6, white),
  ),
);
add(
  "butterfly",
  "Butterfly",
  "花蝴蝶",
  1,
  lav,
  "butterfly|蝴蝶",
  S(
    "Draw a little oval body.",
    "画一个长椭圆做身体。",
    E(150, 175, 20, 68, gold),
  ),
  S(
    "Spread two wide top wings.",
    "向两侧展开一对大翅膀。",
    ...back(...pair(P("M149 136 C72 1 2 47 39 137 Q59 173 148 170Z", pink))),
  ),
  S(
    "Make two smaller round wings below.",
    "在下面画两片圆圆的小翅膀。",
    ...back(
      ...pair(P("M139 166 C18 118 28 290 112 243 Q139 224 139 166Z", lilac)),
    ),
  ),
  S(
    "Decorate each wing with spots.",
    "给每片翅膀加圆斑。",
    ...pair(E(77, 105, 22, 24, cream)),
    ...pair(E(91, 201, 14, 14, white)),
  ),
  S(
    "Curl two antennae above a round head.",
    "画圆头，再添两根卷卷的触角。",
    ...pair(P("M141 83 Q134 49 114 47", clear, black, 4)),
    ...pair(D(114, 47, 6, black)),
    E(150, 113, 44, 42, gold),
  ),
  face(132, 109, 7),
  happy(125, 120, 8),
);
add(
  "axolotl",
  "Axolotl",
  "六角恐龙",
  1,
  sea,
  "axolotl|六角恐龙|美西螈",
  head("#ffbdd4"),
  S(
    "Add a branch on each side of the head.",
    "从头的两侧各画一个小树枝。",
    ...back(...pair(P("M83 110 Q38 25 28 73 Q28 97 83 110Z", rose))),
  ),
  S(
    "Add two more soft frills on each side.",
    "两侧再各加两片柔软的鳃。",
    ...back(
      ...pair(P("M74 140 Q4 81 14 134 Q23 155 74 140Z", pink)),
      ...pair(P("M59 165 Q7 145 18 188 Q42 205 59 165Z", rose)),
    ),
  ),
  face(91, 161),
  happy(175, 75, 21),
  paws("#ffd9ea"),
);
add(
  "unicorn",
  "Dreamy Unicorn",
  "梦幻独角兽",
  2,
  lav,
  "unicorn|独角兽",
  head(white),
  ears(P("M69 135 Q31 9 117 94Z", white)),
  S(
    "Draw a pointy striped horn.",
    "画一只尖角，再加斜条纹。",
    P("M129 93 L151 19 L174 93Z", gold),
    P("M136 70 L161 55"),
    P("M142 49 L156 41"),
  ),
  S(
    "Sweep the mane into a curl.",
    "用一条卷曲的弧线画鬃毛。",
    P("M85 119 C125 66 214 42 225 122 Q179 95 166 141 Q129 100 85 119Z", pink),
    ...extra(P("M109 104 Q152 83 193 94", clear, white, 6)),
  ),
  face(105, 162),
  S(
    "Make a round muzzle with two freckles.",
    "画一个椭圆小嘴巴，点两个鼻孔。",
    E(150, 207, 50, 31, "#ffe0e5"),
    ...pair(D(128, 201, 4, black)),
    smile(150, 216),
    ...blush(83, 186),
  ),
  S(
    "Add little stars near the ears.",
    "在耳朵旁边画小星星。",
    ...pair(star(46, 81, 14)),
  ),
);
add(
  "castle",
  "Magic Castle",
  "魔法城堡",
  2,
  sky,
  "castle|magical castle|城堡|魔法城堡",
  S(
    "Draw a tall rectangle for the keep.",
    "画一个高长方形当主楼。",
    P("M94 93 L206 93 L206 247 L94 247Z", cream),
  ),
  S(
    "Add two shorter towers.",
    "两边各画一座矮塔。",
    ...pair(P("M34 144 L100 144 L100 247 L34 247Z", pink)),
  ),
  S(
    "Put a triangle roof on each tower.",
    "每座塔上加个三角屋顶。",
    ...pair(P("M24 144 L67 82 L110 144Z", lilac)),
    P("M80 93 L150 28 L220 93Z", rose),
  ),
  S(
    "Make a round-topped door.",
    "画一道圆拱门。",
    P("M126 247 L126 206 C126 166 174 166 174 206 L174 247Z", peach),
    P("M150 189 L150 245"),
    D(140, 220, 4, black),
  ),
  S(
    "Draw three windows.",
    "画三扇小窗。",
    ...pair(E(67, 181, 12, 18, blue)),
    E(150, 128, 18, 18, blue),
  ),
  S(
    "Add a flag and a star.",
    "塔顶升起旗子，门上画颗星。",
    P("M150 34 L150 8 L194 21 L150 31", gold),
    star(150, 129, 12),
  ),
);
const hair = (f: string) =>
  S(
    "Frame the face with soft waves of hair.",
    "用波浪形的头发围住脸蛋。",
    ...back(
      P(
        "M81 122 Q55 39 150 40 Q245 39 219 122 Q276 202 161 192 Q38 202 81 122Z",
        f,
      ),
    ),
    P(
      "M82 103 Q102 14 180 56 Q217 72 218 110 Q192 103 159 76 Q119 111 82 103Z",
      f,
    ),
  );
const princess = S(
  "Draw a round face.",
  "画一个圆圆的脸。",
  E(150, 106, 68, 59, "#ffddb8"),
);
const tinyface = S(
  "Draw a smile, shiny eyes and rosy cheeks.",
  "画微笑、亮眼睛和腮红。",
  ...eyes(122, 119, 8),
  smile(150, 138, 7),
  ...blush(107, 136, 150, 7),
);
add(
  "fairy",
  "Star Fairy",
  "星星小仙子",
  2,
  candy,
  "fairy|仙子|仙女",
  princess,
  hair(gold),
  tinyface,
  S(
    "Give her two soft wings.",
    "给她画两片柔软的翅膀。",
    ...pair({
      ...P("M144 173 C15 31 18 218 84 180 Q35 247 136 218Z", blue),
      z: -3,
    }),
  ),
  S(
    "Draw a dress like a flower bell.",
    "画一条花朵形的裙子。",
    ...back(
      P("M132 151 L83 227 Q116 247 150 228 Q184 247 217 227 L168 151Z", lilac),
    ),
  ),
  S(
    "Add tiny arms and dancing feet.",
    "画两只小手和跳舞的脚。",
    ...[
      ...pair(P("M126 170 Q85 190 109 200 L135 181Z", "#ffddb8")),
      ...pair(P("M122 228 Q126 278 145 240 L143 228Z", cream)),
    ].map((s, i) => ({ ...s, z: i < 2 ? 1 : -2 })),
  ),
  S(
    "Draw a wand with a star.",
    "画一根星星魔法棒。",
    P("M98 199 L49 119"),
    star(49, 110, 20),
    star(181, 65, 15),
  ),
);
add(
  "mermaid",
  "Mermaid",
  "小美人鱼",
  2,
  sea,
  "mermaid|人鱼|美人鱼",
  princess,
  hair("#fb826e"),
  tinyface,
  S(
    "Draw a little top below the chin.",
    "在下巴下面画件小上衣。",
    P("M125 163 Q150 178 171 163 L171 197 L125 197Z", lilac),
    heart(148, 182, 10, pink),
  ),
  S(
    "Curl the tail like a letter J.",
    "像字母 J 一样把尾巴卷起来。",
    P("M125 197 L171 197 Q177 240 227 218 C209 278 104 273 125 197Z", mint),
  ),
  S(
    "Add two leaf-shaped tail fins.",
    "画两片叶子一样的尾鳍。",
    P(
      "M223 226 Q207 191 248 174 Q253 204 234 219 Q277 207 272 249 Q238 247 223 226Z",
      teal,
    ),
  ),
  S(
    "Draw two arms. Add a sea star and bubbles.",
    "画手臂，再画一只海星和几个小气泡。",
    ...pair(P("M125 169 Q85 199 106 205 L127 184Z", "#ffddb8")),
    star(193, 73, 18),
    E(49, 150, 12, 12, white),
    E(35, 113, 7, 7, white),
    ...extra(smile(145, 209), smile(166, 225)),
  ),
);

const sprinkles = S(
  "Scatter a few candy sprinkles.",
  "撒几根彩色糖针。",
  P("M99 100 L106 107", clear, teal, 7),
  P("M139 80 L147 75", clear, gold, 7),
  P("M183 99 L196 96", clear, rose, 7),
  P("M164 115 L157 107", clear, white, 7),
);
add(
  "cupcake",
  "Cupcake",
  "纸杯蛋糕",
  3,
  butter,
  "cupcake|cake|蛋糕|纸杯蛋糕",
  S(
    "Start with a cup that narrows at the bottom.",
    "画一个上宽下窄的杯子。",
    P("M57 141 L243 141 L215 244 Q150 255 85 244Z", "#c5b2ff"),
  ),
  S(
    "Add folds near the edges.",
    "两边各加两条折痕。",
    ...pair(P("M81 151 L101 243", clear, "#8869bd", 4)),
    ...pair(P("M103 214 L112 245", clear, "#8869bd", 4)),
  ),
  S(
    "Swirl frosting up to a little peak.",
    "画一圈圈奶油，顶上留个尖。",
    P(
      "M69 155 Q21 135 74 113 Q61 74 121 75 Q151 68 135 29 Q212 44 201 86 Q240 90 222 116 Q270 157 218 159 Q193 172 166 152 Q120 175 108 153 Q95 164 69 155Z",
      "#ffb1ca",
    ),
  ),
  sprinkles,
  face(116, 193, 10),
  happy(207, 100, 10),
);
add(
  "strawberry",
  "Strawberry",
  "草莓",
  3,
  candy,
  "strawberry|草莓",
  S(
    "Draw a rounded triangle pointing down.",
    "画一个倒过来的圆角三角形。",
    P("M150 80 C1 34 47 236 150 263 C253 236 299 34 150 80Z", red),
  ),
  S(
    "Add a short curved stem.",
    "画一根小弯梗。",
    P("M143 77 Q125 19 158 28 L162 75Z", teal),
  ),
  S(
    "Make three leafy points on top.",
    "在顶部画出三片叶尖。",
    P(
      "M150 66 Q83 34 63 83 L125 85 Q100 97 117 123 L154 92 Q184 124 205 110 L184 81 L240 77 Q207 35 150 66Z",
      lime,
    ),
  ),
  face(108, 159),
  happy(175, 92),
  S(
    "Dot the berry with tiny seeds.",
    "点上几粒小小的籽。",
    ...[91, 120, 150, 180, 209].map((x, i) =>
      D(x, [127, 204, 232, 204, 127][i], 3, cream, 6),
    ),
  ),
);
add(
  "donut",
  "Sprinkle Donut",
  "甜甜圈",
  3,
  lav,
  "donut|doughnut|甜甜圈",
  S("Make a big round bun.", "画一个大圆面包。", E(150, 154, 111, 109, peach)),
  S(
    "Add wavy icing all around.",
    "沿边缘画一圈波浪糖霜。",
    P(
      "M54 165 C42 112 91 39 150 56 C225 44 281 169 229 180 Q201 243 171 222 Q144 257 101 211 Q47 223 54 165Z",
      "#ff9dc1",
    ),
  ),
  S(
    "Put a small circle in the center.",
    "在中心画一个小圆。",
    E(150, 152, 28, 27, white),
  ),
  sprinkles,
  face(93, 157, 10),
  happy(198, 80, 13),
);
add(
  "tea",
  "Bubble Tea",
  "珍珠奶茶",
  3,
  peachy,
  "boba|bubble tea|milk tea|奶茶|珍珠奶茶",
  S(
    "Draw a tall cup with a round base.",
    "画一个圆底的高杯子。",
    P("M66 91 L234 91 L211 249 Q150 265 89 249Z", "#ffcb9d"),
  ),
  S(
    "Pop a slanted straw behind it.",
    "在后面插一根斜斜的吸管。",
    ...back(P("M141 98 L185 18 L207 27 L167 98Z", pink)),
  ),
  S(
    "Draw the lid like a wide oval.",
    "画一个扁扁的杯盖。",
    P("M55 96 Q52 54 150 54 Q248 54 245 96 Q150 111 55 96Z", cream),
  ),
  face(114, 147),
  happy(166, 95),
  S(
    "Drop round pearls into the bottom.",
    "杯底加几颗圆圆的珍珠。",
    ...[109, 150, 190, 129, 171].map((x, i) =>
      D(x, i > 2 ? 200 : 226, 13, "#694352"),
    ),
  ),
);
const cloud = (x: number, y: number) =>
  P(
    "M" +
      x +
      " " +
      y +
      " C" +
      (x - 34) +
      " " +
      (y - 4) +
      " " +
      (x - 26) +
      " " +
      (y - 46) +
      " " +
      x +
      " " +
      (y - 41) +
      " Q" +
      (x + 31) +
      " " +
      (y - 96) +
      " " +
      (x + 54) +
      " " +
      (y - 41) +
      " C" +
      (x + 90) +
      " " +
      (y - 45) +
      " " +
      (x + 92) +
      " " +
      y +
      " " +
      (x + 54) +
      " " +
      y +
      "Z",
    white,
  );
const arch = (r: number, f: string) =>
  P(
    "M" +
      (150 - r) +
      " 195 C" +
      (150 - r) +
      " " +
      (195 - r * 1.46) +
      " " +
      (150 + r) +
      " " +
      (195 - r * 1.46) +
      " " +
      (150 + r) +
      " 195Z",
    f,
    black,
    3.2,
  );
add(
  "rainbow",
  "Happy Rainbow",
  "快乐彩虹",
  4,
  sky,
  "rainbow|彩虹",
  S("Draw a high arch.", "画一道高高的拱门。", arch(126, rose)),
  S(
    "Follow the curve in orange and yellow.",
    "沿着弧线画橙色和黄色。",
    arch(110, peach),
    arch(94, gold),
  ),
  S(
    "Make green and blue bands.",
    "再画绿色和蓝色的彩带。",
    arch(78, mint),
    arch(62, blue),
  ),
  S(
    "Add the last purple curve and an opening.",
    "加上紫色弧线和中间的空隙。",
    arch(46, lilac),
    arch(30, white),
  ),
  S(
    "Put a fluffy cloud at each end.",
    "两端各画一朵棉花云。",
    cloud(35, 225),
    cloud(204, 225),
  ),
  S(
    "Give both clouds happy faces.",
    "给两朵云都画上笑脸。",
    ...[62, 231].flatMap((x) => [
      D(x - 19, 199, 5, black),
      D(x + 19, 199, 5, black),
      smile(x, 206, 6),
    ]),
  ),
);
add(
  "flower",
  "Sunny Daisy",
  "小雏菊",
  4,
  sea,
  "flower|daisy|sunflower|花|雏菊|向日葵",
  S("Make a round center.", "画一个圆圆的花心。", E(150, 127, 50, 50, gold)),
  S(
    "Draw petals on top and below.",
    "上下各画一片花瓣。",
    ...back(E(150, 66, 35, 48, white), E(150, 188, 35, 48, white)),
  ),
  S(
    "Add two petals on each side.",
    "两边各画两片花瓣。",
    ...back(
      ...pair(E(92, 92, 40, 37, white)),
      ...pair(E(92, 162, 40, 37, white)),
    ),
  ),
  S(
    "Draw a stem and two leaves.",
    "画一根花茎和两片叶子。",
    ...[
      P("M150 211 L150 273", clear, teal, 9),
      ...pair(P("M149 260 Q79 268 76 219 Q126 208 149 260Z", lime)),
    ].map((s) => ({ ...s, z: -2 })),
  ),
  face(130, 121, 7),
  happy(137, 118, 8),
);
const sun = S(
  "Add a round sun with little rays.",
  "加个太阳，画几道阳光。",
  E(68, 68, 26, 26, gold),
  P("M68 27 L68 17"),
  P("M36 36 L27 27"),
  P("M27 68 L17 68"),
);
add(
  "mountain",
  "Snowy Peaks",
  "雪山",
  4,
  sky,
  "mountains|mountain|山|雪山",
  S(
    "Draw a tall triangle.",
    "画一个高高的三角形。",
    P("M69 227 L182 41 L279 227Z", "#90a8e6"),
  ),
  S(
    "Put snow on the peak.",
    "给山顶盖上雪。",
    P("M133 122 L182 41 L224 122 L199 107 L179 130 L162 103Z", white),
  ),
  S(
    "Add a smaller mountain.",
    "再画一座小山。",
    P("M17 231 L98 111 L185 231Z", mint),
  ),
  S(
    "Cap the smaller peak with snow.",
    "小山头也盖上雪。",
    P("M59 169 L98 111 L140 169 L109 155 L95 176 L80 152Z", white),
  ),
  sun,
  S(
    "Draw a rolling green hill.",
    "加一道起伏的绿山坡。",
    P("M17 231 Q145 183 282 229 Q155 275 17 231Z", lime),
  ),
);
add(
  "moon",
  "Sleepy Moon",
  "晚安月亮",
  4,
  lav,
  "moon|crescent|月亮",
  S(
    "Draw a big C shape.",
    "先画一个大写的 C。",
    P("M177 38 C19 14 2 252 156 255 Q236 255 263 177", gold),
  ),
  S(
    "Join the tips with an inside curve.",
    "用一条向内弯的曲线连接两端。",
    P("M263 177 C151 217 108 84 177 38", gold),
  ),
  S(
    "Make two curved sleepy eyes.",
    "画两只闭着的眼睛。",
    smile(79, 144, 12),
    smile(131, 144, 12),
  ),
  S(
    "Add a smile and a pink cheek.",
    "添上微笑和脸颊。",
    smile(106, 166, 10),
    D(65, 166, 12, pink, 7),
  ),
  S(
    "Draw a big star in the sky.",
    "在天空中画一颗大星星。",
    star(211, 107, 36, pink),
  ),
  S(
    "Add two more stars.",
    "再添两颗小星星。",
    star(259, 46, 13),
    star(45, 221, 12, white),
  ),
);
add(
  "ocean",
  "Under the Sea",
  "海底世界",
  4,
  sky,
  "underwater world|ocean|fish|海底世界|鱼|海洋",
  S("Draw an oval fish.", "画一条椭圆形的鱼。", E(132, 145, 82, 59, peach)),
  S(
    "Add a fan-shaped tail.",
    "加一条扇形鱼尾。",
    ...back(P("M186 147 Q263 71 254 130 L250 191 Q230 192 186 147Z", gold)),
  ),
  S(
    "Draw two little fins.",
    "画两片小鱼鳍。",
    ...back(P("M99 94 Q158 28 177 102Z", gold)),
    P("M145 151 Q202 108 179 178 Q161 172 145 151Z", gold),
  ),
  S(
    "Add one eye and a smile.",
    "加上一只眼睛和一个笑脸。",
    ...eye(98, 134, 14),
    smile(80, 162, 10),
    D(114, 157, 11, pink, 6),
  ),
  S(
    "Blow three round bubbles.",
    "吹三个小泡泡。",
    E(40, 91, 9, 9, white),
    E(68, 60, 17, 17, white),
    E(106, 29, 8, 8, white),
  ),
  S(
    "Make wavy seaweed and a sea star.",
    "画弯弯的海草和一只海星。",
    ...pair(
      P(
        "M60 258 Q22 245 44 187 Q53 220 71 227 Q90 214 88 208 Q107 247 60 258Z",
        teal,
      ),
    ),
    star(151, 244, 26, rose),
  ),
);
add(
  "snowman",
  "Snow Buddy",
  "小雪人",
  5,
  sky,
  "snowman|雪人",
  S(
    "Roll a big snowball for the body.",
    "滚一个大雪球做身体。",
    E(150, 192, 85, 74, white),
  ),
  S(
    "Stack a small snowball on top.",
    "上面叠一个小雪球。",
    E(150, 111, 68, 59, white),
  ),
  S(
    "Add a warm hat with a pom-pom.",
    "画一顶带绒球的帽子。",
    P("M81 86 C80 7 220 7 219 86Z", rose),
    E(150, 27, 15, 15, white),
    P("M82 70 L218 70 Q237 80 218 90 L82 90 Q63 80 82 70Z", pink),
  ),
  face(118, 116, 8),
  S(
    "Add a carrot nose and a smile.",
    "画胡萝卜鼻子和微笑。",
    P("M142 123 L178 135 L142 137Z", orange),
    smile(150, 145, 14),
  ),
  S(
    "Draw a scarf and two buttons.",
    "画一条围巾和两颗纽扣。",
    P(
      "M85 151 Q152 175 215 151 Q241 173 209 181 Q151 197 91 181 Q59 174 85 151Z",
      mint,
    ),
    D(150, 208, 7, black),
    D(150, 236, 7, black),
  ),
);
add(
  "tree",
  "Christmas Tree",
  "圣诞树",
  5,
  sea,
  "christmas tree|tree|圣诞树|树",
  S(
    "Start with a short tree trunk.",
    "从短短的树干开始。",
    P("M124 201 L176 201 L176 261 L124 261Z", peach),
  ),
  ...[0, 1, 2].map((i) =>
    S(
      [
        "Make a wide skirt of branches.",
        "Add a smaller layer.",
        "Finish with the little tree top.",
      ][i],
      ["画宽宽的一层树枝。", "再画一层小一点的。", "画最小的树梢。"][i],
      polygon(
        [
          [35 + 24 * i, 224 - 52 * i],
          [150, 92 - 27 * i],
          [265 - 24 * i, 224 - 52 * i],
        ],
        [teal, mint, lime][i],
      ),
    ),
  ),
  S("Top your tree with a star.", "树顶放一颗星。", star(150, 45, 29)),
  S(
    "Hang colorful baubles.",
    "挂上彩球。",
    ...[87, 121, 166, 207, 150].map((x, i) =>
      E(
        x,
        [203, 149, 201, 206, 95][i],
        11,
        11,
        [gold, pink, rose, lilac, rose][i],
      ),
    ),
  ),
);
add(
  "pumpkin",
  "Pumpkin Pal",
  "小南瓜",
  5,
  peachy,
  "pumpkin|南瓜",
  S(
    "Start with a wide oval.",
    "先画一个宽宽的椭圆。",
    E(150, 163, 119, 81, orange),
  ),
  S(
    "Draw a bent stem at the top.",
    "顶部加个弯梗。",
    ...back(P("M128 98 Q161 63 125 39 L156 28 Q184 59 162 101Z", teal)),
  ),
  S(
    "Make two big curved grooves.",
    "画两道大弯线。",
    ...pair(P("M131 85 C62 85 62 231 131 241", peach)),
  ),
  S("Add a plump center.", "在中间画一个胖椭圆。", E(150, 162, 51, 88, peach)),
  face(98, 158, 14),
  happy(175, 77, 25),
);
add(
  "easter",
  "Easter Bunny",
  "复活节小兔",
  5,
  candy,
  "easter bunny|复活节兔子|复活节小兔",
  S(
    "Draw a round bunny head.",
    "画一个圆圆的兔子头。",
    E(150, 134, 89, 65, white),
  ),
  ears(E(109, 76, 24, 57, white)),
  face(113, 130, 10),
  S(
    "Add the nose and cheeks.",
    "画鼻子和腮红。",
    ...littleNose(150, 143),
    ...blush(97, 149),
  ),
  S(
    "Put a big egg in front.",
    "在前面放一个大彩蛋。",
    P("M150 164 C207 164 240 268 150 268 C60 268 93 164 150 164Z", lilac),
  ),
  S(
    "Draw zigzags and dots on the egg.",
    "画锯齿线和圆点。",
    P("M98 216 L123 198 L150 219 L177 198 L202 216", clear, cream, 7),
    ...pair(D(130, 241, 9, pink)),
  ),
  S(
    "Add paws holding the egg.",
    "画两只抱住彩蛋的小手。",
    ...pair(E(94, 205, 20, 22, white)),
  ),
);
add(
  "heart",
  "Valentine Heart",
  "爱心",
  5,
  candy,
  "valentine|heart|valentines heart|爱心|心形",
  S(
    "Draw one curve down to a point.",
    "画半颗心，从凹口弯到最下面的尖。",
    P("M150 90 C69 1 14 126 82 190 L150 250", rose),
  ),
  S(
    "Mirror the curve on the other side.",
    "在另一边画出对称的曲线。",
    P("M150 90 C231 1 286 126 218 190 L150 250", rose),
  ),
  S(
    "Add two little wings.",
    "加两只小翅膀。",
    ...back(...pair(P("M66 132 Q1 89 18 146 L31 154 Q26 186 88 193Z", white))),
  ),
  face(113, 147),
  happy(166, 93),
  S(
    "Draw a little glint and two stars.",
    "画一道高光和两颗星星。",
    shine(83, 96),
    ...pair(star(51, 56, 15)),
  ),
);

// Reuse geometry in new compositions while keeping a distinct teaching sequence.
function place(g: Step, scale: number, x: number, y: number): Step {
  return {
    ...g,
    strokes: g.strokes.map((s) => ({
      ...s,
      d: mapD(s.d, (a, b) => [x + a * scale, y + b * scale]),
    })),
  };
}
const gr = (id: string) => list.find((l) => l.id === id)!.groups;
const cat = gr("cat"),
  pup = gr("dog"),
  uni = gr("unicorn"),
  bird = gr("penguin");
add(
  "sleeping-kitten",
  "Sleeping Kitten",
  "睡觉的小猫",
  1,
  lav,
  "sleeping cat|sleepy kitten|sleeping kitten|sleepy cat|睡着的小猫|睡觉的猫|小猫睡觉",
  cat[0],
  cat[1],
  S(
    "Add a long pillow behind the kitten.",
    "在小猫后面加一个长枕头。",
    ...back(
      P(
        "M41 176 Q14 146 16 181 Q31 208 18 237 Q9 270 58 250 Q150 275 242 250 Q294 270 282 234 Q268 213 282 176 Q287 145 257 173Z",
        "#bba7ff",
      ),
    ),
  ),
  S(
    "Close both eyes with two gentle curves.",
    "画两条轻柔的弧线，让小猫闭上眼睛。",
    ...pair(smile(105, 131, 19)),
  ),
  cat[4],
  cat[5],
  S(
    "Tuck the paws under the chin. Add sleepy Zs.",
    "下巴下面放两只小爪子，旁边画两个 Z。",
    ...pair(E(106, 207, 27, 16, cream)),
    P("M32 85 L48 85 L32 102 L48 102"),
    P("M19 51 L39 51 L19 72 L39 72"),
  ),
);
add(
  "santa-penguin",
  "Santa Penguin",
  "戴圣诞帽的企鹅",
  5,
  sky,
  "penguin wearing a christmas hat|penguin with a santa hat|penguin wearing a santa hat|christmas penguin|圣诞企鹅|戴圣诞帽的小企鹅",
  ...bird.slice(0, 5).map((g) => place(g, 0.88, 18, 42)),
  S(
    "Add the feet and a warm scarf.",
    "画上脚丫，围一条温暖的围巾。",
    ...place(bird[5], 0.88, 18, 42).strokes,
    ...place(bird[6], 0.88, 18, 42).strokes,
  ),
  S(
    "Add a floppy hat, fuzzy brim and pom-pom.",
    "加上一顶弯帽子、毛茸茸的帽檐和绒球。",
    P("M78 106 Q146 10 196 28 Q249 30 254 80 L214 63 L220 110Z", red),
    P(
      "M76 91 Q150 56 224 91 Q240 114 223 118 Q150 89 77 118 Q60 115 76 91Z",
      white,
    ),
    E(250, 86, 19, 19, white),
  ),
);
add(
  "balloon-puppy",
  "Balloon Puppy",
  "抱气球的小狗",
  1,
  butter,
  "puppy holding a balloon|dog holding a balloon|puppy with a balloon|dog with a balloon|抱着气球的小狗|小狗抱气球",
  ...pup.slice(0, 4).map((g) => place(g, 0.74, 0, 65)),
  S(
    "Draw the muzzle, nose and tongue.",
    "画出嘴部、鼻头和小舌头。",
    ...place(pup[4], 0.74, 0, 65).strokes,
    ...place(pup[5], 0.74, 0, 65).strokes,
  ),
  S(
    "Draw an oval balloon and a tiny knot.",
    "画一个椭圆气球和一个小结。",
    E(230, 70, 46, 55, rose),
    P("M230 125 L221 136 L239 136Z", rose),
    shine(202, 48),
  ),
  S(
    "Draw a curling string and two paws to hold it.",
    "画一条弯弯的绳子，爪子抓住绳子。",
    P("M230 135 C271 217 127 181 146 274"),
    ...place(pup[6], 0.74, 0, 65).strokes,
  ),
);
add(
  "unicorn-cone",
  "Unicorn Treat",
  "吃冰淇淋的独角兽",
  2,
  candy,
  "unicorn eating ice cream|unicorn with ice cream|独角兽吃冰淇淋|吃冰激凌的独角兽",
  ...uni.slice(0, 5).map((g) => place(g, 0.88, -7, 4)),
  S(
    "Draw a muzzle. Let the tongue peek out.",
    "画出口鼻，伸出小舌头。",
    E(130, 183, 45, 28, "#ffe2eb"),
    ...pair(D(115, 178, 4, black), 130),
    P("M146 193 Q178 190 175 205 Q163 211 146 193Z", pink),
    smile(137, 187, 10),
  ),
  S(
    "Add a waffle cone with one big scoop.",
    "加一个甜筒和圆圆的冰淇淋球。",
    P("M190 209 L249 264 L254 178Z", gold),
    E(219, 182, 44, 42, mint),
    E(234, 141, 12, 12, rose),
    ...extra(D(201, 166, 6, white), P("M202 219 L252 194")),
  ),
);
add(
  "sloth",
  "Moonlit Sloth",
  "坐在月亮上的树懒",
  2,
  lav,
  "sloth sitting on the moon|sloth on the moon|sloth on a moon|月亮上的树懒|树懒坐在月亮上",
  S(
    "Draw a crescent like a rocking chair.",
    "画一弯像摇椅的月亮。",
    P(
      "M131 32 C1 53 15 271 154 273 Q259 268 277 159 C151 294 21 119 131 32Z",
      gold,
    ),
  ),
  S(
    "Sit a little pear-shaped body in the moon.",
    "画一个坐在月亮上的梨形身体。",
    E(169, 172, 51, 57, "#bc835f"),
  ),
  S(
    "Draw a round head and a soft patch inside.",
    "画圆脑袋和浅色脸蛋。",
    E(169, 104, 75, 62, "#c78966"),
    E(169, 110, 63, 47, cream),
  ),
  S(
    "Add two dark oval eye patches.",
    "画两片深色眼罩。",
    ...pair(E(132, 110, 20, 15, brown), 169),
  ),
  S(
    "Draw sleepy eyes and a happy little nose.",
    "画闭着的眼睛和小鼻子。",
    smile(134, 106),
    smile(204, 106),
    D(169, 120, 9, black, 6),
    smile(169, 131, 9),
  ),
  S(
    "Add two hugging arms and dangling feet.",
    "两只手抱在一起，小脚悬在下面。",
    ...pair(
      P("M126 164 Q105 194 163 206 Q174 198 162 188 L142 167", "#c78966"),
      169,
    ),
    ...pair(E(137, 219, 17, 20, cream), 169),
  ),
  S(
    "Sprinkle stars around your sloth.",
    "在树懒旁点缀星星。",
    star(59, 47, 14),
    star(269, 91, 15, pink),
  ),
);
add(
  "sisters-train",
  "Magic Train Sisters",
  "两姐妹的魔法火车",
  2,
  sky,
  "two sisters riding a magical train|sisters riding a magical train|two sisters riding a magic train|two sisters on a magical train|两姐妹坐魔法火车|姐妹坐火车|两个姐妹坐魔法火车",
  S(
    "Start with a wide train carriage.",
    "先画一节大车厢。",
    P("M47 60 L253 60 L253 219 L47 219Z", lilac),
  ),
  S(
    "Draw two wide windows.",
    "画两扇大车窗。",
    ...pair(P("M61 81 L142 81 L142 164 L61 164Z", cream)),
  ),
  S(
    "Draw one sister in each window.",
    "每扇窗里画一个女孩的圆脸。",
    ...pair(E(101, 127, 33, 32, "#ffdaad")),
  ),
  S(
    "Give the sisters swoopy bangs and little buns.",
    "给姐妹俩画刘海和丸子头。",
    ...pair(
      P(
        "M67 123 Q60 96 98 91 Q129 88 135 121 Q104 117 96 105 Q83 122 67 123Z",
        "#744334",
      ),
    ),
    ...pair(E(77, 94, 11, 11, choco)),
  ),
  S(
    "Add eyes and a smile for each sister.",
    "给每个女孩画眼睛和笑容。",
    ...[101, 199].flatMap((x) => [
      D(x - 13, 131, 4, black),
      D(x + 13, 131, 4, black),
      smile(x, 141, 6),
    ]),
  ),
  S(
    "Add a bright roof, a bumper and two round wheels.",
    "加车顶、保险杠和两个圆车轮。",
    P("M33 66 Q31 37 69 37 L231 37 Q269 37 267 66Z", rose),
    P("M30 204 L270 204 L270 229 L30 229Z", pink),
    ...pair(E(86, 235, 24, 24, "#625477")),
    ...extra(...pair(E(86, 235, 11, 11, gold))),
  ),
  S(
    "Draw a star badge and two magic sparks.",
    "画一枚星星徽章，再加两颗魔法星。",
    star(150, 187, 20),
    ...pair(star(23, 114, 13)),
  ),
);
// Original skateboard lesson. It is shown as a suggestion for unsupported
// skateboard topics and only starts after the learner explicitly chooses it.
const duckYellow = "#ffda46";
const shades = "#252842";
const skateBlue = "#339bff";
add(
  "skater-duck",
  "Skateboard Duck",
  "滑板小黄鸭",
  1,
  "#e2f5ff",
  "小黄鸭玩滑板|小黄鸭踩滑板|戴墨镜的小黄鸭踩着蓝色滑板|小黄鸭踩着蓝色的滑板，戴着墨镜|小黄鸭踩着蓝色的滑板，带着墨镜|小黄鸭踩着蓝色滑板，戴着墨镜|小黄鸭滑滑板|skater duck|a yellow duck wearing sunglasses on a blue skateboard|duck on a skateboard",
  S(
    "Draw a wide oval for the duckling’s head.",
    "先画一个大大的扁圆，做小鸭的头。",
    E(157, 93, 73, 57, duckYellow),
  ),
  S(
    "Draw two big sunglass lenses. Join them with a short arch.",
    "画两片圆角的墨镜片，中间用小拱桥连起来。",
    ...pair(
      P(
        "M95 78 Q96 73 103 73 L143 73 Q152 73 150 83 C148 107 140 114 123 114 Q99 114 95 78Z",
        shades,
      ),
      157,
    ),
    P("M150 84 Q157 78 164 84", clear, black, 5),
    ...extra(
      P("M106 91 L114 82", clear, white, 4),
      P("M115 94 L125 82", clear, white, 2.5),
      P("M175 91 L183 82", clear, white, 4),
      P("M184 94 L194 82", clear, white, 2.5),
    ),
  ),
  S(
    "Give the duck a flat beak and a curl on top.",
    "在墨镜下画个扁嘴巴，头顶再添一撮翘毛。",
    P(
      "M136 123 Q139 119 149 118 Q156 111 166 118 Q185 121 176 127 Q158 139 138 128 Q134 126 136 123Z",
      orange,
    ),
    ...back(
      P("M138 42 Q111 20 139 24 Q136 7 154 22 Q162 28 163 40Z", duckYellow),
    ),
    ...extra(P("M145 124 Q158 127 171 124", clear, black, 2.1)),
  ),
  S(
    "Curve a belly under the head. Stretch both wings out for balance.",
    "下边画个圆肚子。两只翅膀伸开，保持平衡。",
    ...back(
      P(
        "M114 137 C83 174 100 207 149 207 C196 207 214 178 188 141Z",
        duckYellow,
      ),
      P(
        "M128 146 Q106 143 77 143 C36 141 41 153 62 160 Q49 175 85 172 Q106 170 120 161",
        duckYellow,
      ),
      P(
        "M184 144 Q210 129 236 120 C270 108 265 131 244 143 Q253 155 228 157 Q208 161 192 162",
        duckYellow,
      ),
    ),
    ...extra(E(149, 181, 30, 18, "#fff2b6", "#fff2b6", 1)),
  ),
  S(
    "Draw two flat orange feet at the same height.",
    "画两只扁扁的脚丫，脚底一样高。",
    ...pair(
      P(
        "M102 203 Q92 198 81 211 Q72 222 89 222 L124 222 Q139 218 127 207 Q119 201 102 203Z",
        orange,
      ),
      149,
    ),
  ),
  S(
    "Draw a long board under the feet. Turn both ends up.",
    "在脚底画一块长滑板，两头向上翘。",
    P(
      "M30 209 Q49 222 68 222 L232 222 Q252 222 269 206 Q283 207 276 219 Q259 241 229 241 L70 241 Q41 241 23 220 Q17 210 30 209Z",
      skateBlue,
    ),
    ...extra(P("M53 229 Q63 234 78 234 L218 234", clear, "#b3efff", 3)),
  ),
  S(
    "Tuck two round wheels under the board. Add a dot inside each.",
    "滑板下画两个圆轮子，每个轮子中间再点个圆。",
    ...back(...pair(E(90, 251, 14, 14, shades))),
    ...pair(D(90, 252, 5, white)),
    ...extra(
      P("M26 176 L51 176", clear, black, 3),
      P("M39 187 L66 187", clear, black, 3),
    ),
  ),
);

export const lessons = list;
