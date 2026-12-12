import { colors, ordered, type Plan } from "./plan.ts";
const fmt = (v: number) => String(Math.round(v * 100) / 100);
function rgb(color: string) {
  return [1, 3, 5]
    .map((i) => fmt(parseInt(color.slice(i, i + 2), 16) / 255))
    .join(" ");
}
function path(d: string) {
  let a = d.match(/[MLQCZ]|[\d.]+/g)!,
    i = 0,
    x = 0,
    y = 0,
    out = "";
  while (i < a.length) {
    const cmd = a[i++];
    if (cmd === "Z") {
      out += "h ";
      break;
    }
    if (cmd === "Q") {
      const u = +a[i++],
        v = +a[i++],
        X = +a[i++],
        Y = +a[i++];
      out +=
        [
          x + ((u - x) * 2) / 3,
          y + ((v - y) * 2) / 3,
          X + ((u - X) * 2) / 3,
          Y + ((v - Y) * 2) / 3,
          X,
          Y,
        ]
          .map(fmt)
          .join(" ") + " c ";
      x = X;
      y = Y;
    } else {
      if (cmd === "C") {
        out += a.slice(i, i + 4).join(" ") + " ";
        i += 4;
      }
      x = +a[i++];
      y = +a[i++];
      out +=
        x + " " + y + " " + (cmd === "M" ? "m " : cmd === "L" ? "l " : "c ");
    }
  }
  return out;
}
export function vector(
  p: Plan,
  index: number,
  x: number,
  y: number,
  size: number,
  mono = false,
) {
  let out =
    "q " +
    fmt(size / 300) +
    " 0 0 -" +
    fmt(size / 300) +
    " " +
    fmt(x) +
    " " +
    fmt(y) +
    " cm 1 J 1 j\n";
  for (const { s, j } of ordered(p.steps, index)) {
    if (s.guide && index >= p.steps.length - 3) continue;
    const painted = !mono && p.steps[index].paint;
    const c = colors(s, p, !!painted);
    out +=
      (s.guide ? "[5 5] 0 d " : "[] 0 d ") +
      rgb(
        mono
          ? s.guide
            ? "#aaaaaa"
            : c.stroke === "#fffdf8"
              ? "#ffffff"
              : "#242424"
          : j === index && !painted
            ? "#8048df"
            : c.stroke,
      ) +
      " RG " +
      fmt(c.strokeWidth) +
      " w ";
    if (c.fill !== "none")
      out +=
        rgb(mono ? (c.fill === "#402e39" ? "#222222" : "#ffffff") : c.fill) +
        " rg ";
    out += path(s.d) + (c.fill === "none" ? "S" : "B") + "\n";
  }
  return out + "Q\n";
}
const esc = (t: string) => t.replace(/[\\()]/g, "\\$&");
function wrap(t: string, max: number) {
  const lines: string[] = [];
  let row = "";
  for (const word of t.match(/[a-zA-Z0-9’'-]+|./gu) || []) {
    if (
      (row + word).length > max &&
      row.trim().length &&
      !/^[.,?!。！？，]/.test(word)
    ) {
      lines.push(row.trim());
      row = "";
    }
    row += word;
  }
  if (row.trim()) lines.push(row.trim());
  return lines;
}
export function workbook(p: Plan, lang: number, a4: boolean, mono: boolean) {
  const w = a4 ? 595 : 612,
    h = a4 ? 842 : 792;
  const obj: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];
  const add = (s: string) => obj.push(s);
  const stream = (s: string, props = "") =>
    add(
      "<< " +
        props +
        " /Length " +
        s.length +
        " >>\nstream\n" +
        s +
        "\nendstream",
    );
  let content = "",
    images = "";
  const txt = (v: string, x: number, y: number, sz = 11, f = "#382d4b") => {
    const fill = mono ? "#242424" : f;
    v = v.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
    if (/[^ -~]/.test(v) && typeof document !== "undefined") {
      const c = document.createElement("canvas"),
        ctx = c.getContext("2d")!;
      const style = "bold " + sz * 4 + "px sans-serif";
      ctx.font = style;
      c.width = Math.ceil(ctx.measureText(v).width) + 5;
      c.height = sz * 6;
      ctx.font = style;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = fill;
      ctx.fillText(v, 0, sz * 4.5);
      const data = atob(c.toDataURL("image/jpeg", 0.96).split(",")[1]),
        im = stream(
          data,
          "/Type /XObject /Subtype /Image /Width " +
            c.width +
            " /Height " +
            c.height +
            " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode",
        );
      images += "/Im" + im + " " + im + " 0 R ";
      content +=
        "q " +
        c.width / 4 +
        " 0 0 " +
        c.height / 4 +
        " " +
        x +
        " " +
        (y - sz * 0.375) +
        " cm /Im" +
        im +
        " Do Q\n";
    } else
      content +=
        "BT " +
        rgb(fill) +
        " rg /F1 " +
        sz +
        " Tf " +
        fmt(x) +
        " " +
        fmt(y) +
        " Td (" +
        esc(v.replace(/[^ -~]/g, "?")) +
        ") Tj ET\n";
  };
  const pages: number[] = [];
  function page() {
    const c = stream(content);
    pages.push(
      add(
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " +
          w +
          " " +
          h +
          "] /Resources << /Font << /F1 3 0 R >> /XObject << " +
          images +
          " >> >> /Contents " +
          c +
          " 0 R >>",
      ),
    );
    content = "";
    images = "";
  }
  function border(x: number, y: number, width: number, height: number) {
    content +=
      "0.78 G 0.8 w " + [x, y, width, height].map(fmt).join(" ") + " re S\n";
  }
  function header(num: number) {
    txt("LITTLE DOODLE STUDIO   /   " + num, 32, h - 37, 10, "#8351d4");
    txt(p.name[lang].slice(0, lang ? 17 : 31), 32, h - 66, 19);
    txt(
      lang
        ? "姓名  ___________________       日期  ____________"
        : "Name  _______________________       Date  ______________",
      32,
      h - 94,
      11,
    );
    content += vector(p, p.steps.length - 1, w - 136, h - 10, 102, mono);
  }
  const count = Math.min(12, p.steps.length);
  const indices = Array.from({ length: count }, (_, i) =>
    Math.round((i * (p.steps.length - 1)) / (count - 1)),
  );
  header(1);
  const rows = Math.ceil(count / 3),
    cw = (w - 64) / 3,
    ch = (h - 152) / rows;
  indices.forEach((step, i) => {
    const x = 32 + (i % 3) * cw,
      y = h - 118 - Math.floor(i / 3) * ch,
      sz = Math.min(cw - 11, ch - 51);
    border(x, y - ch, cw, ch);
    txt(String(i + 1), x + 8, y - 18, 11, "#7848d1");
    content += vector(p, step, x + (cw - sz) / 2, y - 4, sz, mono);
    let say = p.steps[step].say[lang];
    if (
      p.steps.length > 12 &&
      step - indices[i - 1] > 1 &&
      !p.steps[step].paint
    )
      say = lang
        ? "跟着图画出新线条。"
        : "Follow the new lines in this picture.";
    wrap(say, lang ? 16 : 29)
      .slice(0, 4)
      .forEach((line, n) => txt(line, x + 9, y - sz - 14 - 10 * n, 9));
  });
  page();
  header(2);
  txt(
    lang
      ? "轮到你啦！在下面画出自己的作品。"
      : "Your turn! Make the drawing your own.",
    32,
    h - 144,
    15,
  );
  border(32, 78, w - 64, h - 245);
  txt(lang ? "我喜欢的颜色" : "My favorite colors", 32, 43, 11);
  for (let i = 0; i < 6; i++) border(160 + i * 36, 34, 23, 23);
  page();
  obj[1] =
    "<< /Type /Pages /Count " +
    pages.length +
    " /Kids [" +
    pages.map((i) => i + " 0 R").join(" ") +
    "] >>";
  let pdf = "%PDF-1.4\n",
    ref = "xref\n0 " + (obj.length + 1) + "\n0000000000 65535 f \n";
  obj.forEach((v, i) => {
    ref += String(pdf.length).padStart(10, "0") + " 00000 n \n";
    pdf += i + 1 + " 0 obj\n" + v + "\nendobj\n";
  });
  pdf +=
    ref +
    "trailer\n<< /Size " +
    (obj.length + 1) +
    " /Root 1 0 R >>\nstartxref\n" +
    pdf.length +
    "\n%%EOF";
  return Uint8Array.from(pdf, (v) => v.charCodeAt(0));
}
