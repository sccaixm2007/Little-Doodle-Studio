import { useState, useLayoutEffect, useRef } from "react";
import type { RefObject, PointerEvent } from "react";
import type { Mark, T } from "../lib/storage";
import {
  Pencil,
  Highlighter,
  Eraser,
  Trash2,
  Save,
  Download,
  Undo2,
  Redo2,
  Check,
} from "lucide-react";
const palette = [
  "#382d42",
  "#a66a46",
  "#fe6264",
  "#ff96bf",
  "#ffab48",
  "#ffd750",
  "#86cd62",
  "#3ac7aa",
  "#63b7f8",
  "#8666e9",
];
function segment(ctx: CanvasRenderingContext2D, m: Mark, i: number) {
  const [x, y, pressure] = m.points[i],
    prev = m.points[Math.max(0, i - 1)];
  ctx.globalCompositeOperation =
    m.tool === 2 ? "destination-out" : "source-over";
  ctx.strokeStyle = m.color;
  ctx.lineWidth =
    m.width * (m.tool === 1 ? 2.4 : m.tool === 2 ? 3 : 0.35 + pressure * 1.3);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(prev[0], prev[1]);
  ctx.lineTo(x + (x === prev[0] && y === prev[1] ? 0.01 : 0), y);
  ctx.stroke();
}
export function flattened(c: HTMLCanvasElement, size = 1200) {
  const out = document.createElement("canvas");
  out.width = out.height = size;
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(c, 0, 0, size, size);
  return out;
}
export function Board({
  marks,
  change,
  canvas,
  t,
  save,
  png,
}: {
  marks: Mark[];
  change: (m: Mark[]) => void;
  canvas: RefObject<HTMLCanvasElement | null>;
  t: T;
  save: () => void;
  png: () => void;
}) {
  const [color, set] = useState(palette[0]),
    [tool, choose] = useState(0),
    [width, thickness] = useState(9),
    [redo, store] = useState<Mark[][]>([]);
  const active = useRef<{ id: number; m: Mark } | null>(null);
  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    ctx.clearRect(0, 0, 1200, 1200);
    for (const m of marks) m.points.forEach((_, i) => segment(ctx, m, i));
  }, [marks, canvas]);
  function draw(e: PointerEvent<HTMLCanvasElement>) {
    const current = active.current;
    if (!current || e.pointerId !== current.id) return;
    const el = e.currentTarget,
      r = el.getBoundingClientRect(),
      events = e.nativeEvent.getCoalescedEvents?.() || [];
    for (const pt of events.length ? events : [e.nativeEvent]) {
      const pos: [number, number, number] = [
        Math.round(((pt.clientX - r.left) * 1200) / r.width),
        Math.round(((pt.clientY - r.top) * 1200) / r.height),
        pt.pointerType === "pen" && pt.pressure ? pt.pressure : 0.5,
      ];
      current.m.points.push(pos);
      segment(el.getContext("2d")!, current.m, current.m.points.length - 1);
    }
  }
  function start(e: PointerEvent<HTMLCanvasElement>) {
    if (active.current || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    active.current = { id: e.pointerId, m: { tool, color, width, points: [] } };
    draw(e);
  }
  function stop(e: PointerEvent<HTMLCanvasElement>) {
    const a = active.current;
    if (a && e.pointerId === a.id) {
      active.current = null;
      store([]);
      change([...marks, a.m]);
    }
  }
  const clearHistory = useRef<Mark[][]>([]);
  function undo() {
    const m = marks.length ? marks.slice(0, -1) : clearHistory.current.pop();
    if (m) {
      store([...redo, marks]);
      change(m);
    }
  }
  const tools = [Pencil, Highlighter, Eraser];
  return (
    <div className="board mine">
      <div className="row boardHead">
        <h3>
          <Pencil color="#ef9958" size={22} />
          {t("Your turn", "轮到你啦")}
        </h3>
        <div className="miniTools">
          {[Undo2, Redo2, Trash2].map((I, i) => (
            <button
              key={i}
              aria-label={
                [t("Undo", "撤销"), t("Redo", "恢复"), t("Clear", "清空")][i]
              }
              title={
                [t("Undo", "撤销"), t("Redo", "恢复"), t("Clear", "清空")][i]
              }
              disabled={
                [
                  !marks.length && !clearHistory.current.length,
                  !redo.length,
                  !marks.length,
                ][i]
              }
              onClick={() => {
                if (i === 0) undo();
                else if (i === 1) {
                  if (!redo.at(-1)!.length) clearHistory.current = [marks];
                  change(redo.at(-1)!);
                  store(redo.slice(0, -1));
                } else if (
                  confirm(
                    t(
                      "Clear your page? You can undo this.",
                      "清空画板吗？可以撤销。",
                    ),
                  )
                ) {
                  clearHistory.current = [marks];
                  store([]);
                  change([]);
                }
              }}
            >
              <I size={20} />
            </button>
          ))}
        </div>
      </div>
      <div className="pad">
        <canvas
          width={1200}
          height={1200}
          aria-label={t("Your drawing paper", "我的画板")}
          ref={canvas}
          onPointerDown={start}
          onPointerMove={draw}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
        />
      </div>
      <div className="pens">
        {tools.map((Icon, i) => (
          <button
            className={tool === i ? "active" : ""}
            aria-pressed={i === tool}
            onClick={() => choose(i)}
            key={i}
          >
            <Icon size={20} />
            {
              [t("Pencil", "铅笔"), t("Marker", "马克笔"), t("Eraser", "橡皮")][
                i
              ]
            }
          </button>
        ))}
        <input
          aria-label={t("Size", "粗细")}
          type="range"
          value={width}
          min={3}
          max={44}
          onChange={(e) => thickness(+e.target.value)}
        />
        <span
          style={{
            backgroundColor: tool === 2 ? "#bab4c8" : color,
            width: width * 0.48 + 3,
            height: width * 0.48 + 3,
          }}
        />
      </div>
      <div className="swatches">
        {palette.map((c, i) => (
          <button
            className={color === c && tool !== 2 ? "chosen" : ""}
            style={{ backgroundColor: c }}
            key={c}
            aria-label={t("Color ", "颜色 ") + (i + 1)}
            title={c}
            onClick={() => {
              set(c);
              if (tool === 2) choose(0);
            }}
          >
            {color === c && tool !== 2 && <Check size={17} strokeWidth={3} />}
          </button>
        ))}
        <label
          style={{ background: palette.includes(color) ? undefined : color }}
        >
          <input
            type="color"
            aria-label={t("More colors", "更多颜色")}
            value={color}
            onChange={(e) => {
              set(e.target.value);
              if (tool === 2) choose(0);
            }}
          />
        </label>
      </div>
      <div className="teachActions">
        <button className="secondary" onClick={png}>
          <Download size={18} /> PNG
        </button>
        <button className="primary" onClick={save}>
          <Save size={19} />
          {t("Save art", "保存作品")}
        </button>
      </div>
    </div>
  );
}
