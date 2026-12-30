import { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  Maximize,
  Minimize,
  Heart,
  Download,
  FileJson,
  MessageCircle,
  Ellipsis,
  ImageUp,
  Eye,
  Printer,
  NotebookPen,
  LayoutPanelLeft,
} from "lucide-react";
import { Art } from "./art";
import { Modal, Choice } from "./common";
import { Teacher } from "./player";
import { Board, flattened } from "./board";
import { levels, styles, type Plan } from "../lib/plan";
import { workbook } from "../lib/book";
import {
  draftId,
  saveDrawing,
  fetchDrawing,
  exportPlan,
  download,
  type Profile,
  type Saved,
  type Mark,
  type T,
} from "../lib/storage";
type Props = {
  p: Plan;
  user: number;
  name: string;
  me: Profile;
  pref: (v: Partial<Profile>) => void;
  lang: number;
  t: T;
  initial?: Saved;
  tell: (s: string) => void;
  langButton: React.ReactNode;
  home: () => void;
  saveStar: () => void;
  finish: () => void;
  backend: string;
  review: boolean;
  onReview: () => void;
};
export function Classroom({
  p,
  user,
  name,
  me,
  pref,
  lang,
  t,
  initial,
  tell,
  langButton,
  home,
  saveStar,
  finish,
  review,
  backend,
  onReview,
}: Props) {
  const [step, jump] = useState(0),
    [paper, paperMode] = useState(false),
    [full, expand] = useState(false),
    [marks, change] = useState<Mark[]>([]),
    [ready, setReady] = useState(false),
    [modal, open] = useState(""),
    [size, setSize] = useState(0),
    [mono, ink] = useState(1),
    [picture, pick] = useState(""),
    [feedback, report] = useState(""),
    [pending, request] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    draft = draftId(user, p),
    star = me.stars.includes(p.id),
    saved = useRef<Mark[] | null>(null);
  function close() {
    open("");
  }
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const a = initial || (await fetchDrawing(draft));
        if (a && active) {
          change(a.marks);
          jump(Math.min(p.steps.length - 1, a.step));
        }
      } catch {
        tell(t("Draft unavailable", "草稿暂不可用"));
      } finally {
        if (active) setReady(true);
      }
    };
    load();
    function sync() {
      expand(!!document.fullscreenElement);
    }
    document.addEventListener("fullscreenchange", sync);
    return () => {
      active = false;
      document.removeEventListener("fullscreenchange", sync);
    };
  }, []);
  useEffect(() => {
    if (ready)
      saveDrawing({
        id: draft,
        child: user,
        marks,
        step,
        plan: p,
        at: Date.now(),
      }).catch(() =>
        tell(
          t("Could not save draft. Download PNG.", "无法存草稿，请下载 PNG。"),
        ),
      );
  }, [ready, marks, step, draft, p, user]);
  function toggle() {
    if (full) {
      if (document.fullscreenElement) document.exitFullscreen();
      expand(false);
    } else {
      expand(true);
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }
  function leave() {
    if (document.fullscreenElement) document.exitFullscreen();
    home();
  }
  function png() {
    if (!marks.length) {
      tell(t("Draw a line on your page first.", "请先在自己的画板上画一笔。"));
      return;
    }
    flattened(canvas.current!).toBlob((blob) => {
      if (blob) download(blob, p.id + ".png");
    }, "image/png");
  }
  async function save(silent = false) {
    if (!marks.length) {
      if (!silent)
        tell(t("Draw on your page first.", "请先在自己的画板上画画。"));
      return;
    }
    if (marks !== saved.current) {
      try {
        await saveDrawing({
          id: crypto.randomUUID(),
          child: user,
          marks,
          step,
          plan: p,
          preview: flattened(canvas.current!, 420).toDataURL(),
          at: Date.now(),
        });
        saved.current = marks;
      } catch {
        tell(
          t(
            "Could not save. Download PNG to keep a copy.",
            "保存失败，请下载 PNG。",
          ),
        );
        return;
      }
    }
    if (!silent) tell(t("Saved to My Art", "已保存到我的画作"));
  }
  function complete() {
    finish();
    if (marks.length) save(true);
    open("done");
  }
  const pdf = () => {
    const bytes = workbook(p, lang, !!size, !!mono);
    download(
      new Blob([bytes], { type: "application/pdf" }),
      p.id + "-" + (size ? "A4" : "Letter") + ".pdf",
    );
    close();
  };
  async function reviewArt() {
    if (!picture || !review) return;
    onReview();
    request(true);
    try {
      const r = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backend, picture, subject: p.name[lang], lang }),
      });
      if (!r.ok) throw Error();
      report(((await r.json()) as { feedback: string }).feedback);
    } catch {
      report(
        t(
          "Feedback is unavailable. Your picture is still yours to keep.",
          "暂时无法点评，请保留你的画作。",
        ),
      );
    } finally {
      request(false);
    }
  }
  const mode = paper
    ? t("Draw on screen", "屏幕跟画")
    : t("Paper mode", "纸上跟画");
  return (
    <div
      className={
        "classroom " + (paper ? "paper " : "") + (full ? "fullscreen" : "")
      }
    >
      <header>
        <div className="classHead row">
          <div className="courseTitle">
            <button
              className="icon"
              aria-label={t("Exit lesson", "退出课程")}
              onClick={leave}
            >
              <ChevronLeft />
            </button>
            <button className="titleLesson" onClick={() => open("preview")}>
              <div className="lessonThumb">
                <Art p={p} />
              </div>
              <div>
                <h3>{p.name[lang]}</h3>
                <small>
                  {levels[p.level][lang]} · {styles[p.style][lang]}
                </small>
              </div>
            </button>
            <button
              aria-pressed={star}
              aria-label={t("Favorite", "收藏")}
              onClick={saveStar}
              className={star ? "fav" : ""}
            >
              <Heart size={21} fill={star ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="classActions">
            {langButton}
            <button
              className="secondary"
              aria-pressed={paper}
              onClick={() => paperMode(!paper)}
            >
              {paper ? (
                <LayoutPanelLeft size={20} />
              ) : (
                <NotebookPen size={20} />
              )}
              {mode}
            </button>
            <button
              className="icon"
              aria-label={t("Worksheet PDF", "练习册 PDF")}
              title={t("Worksheet PDF", "练习册 PDF")}
              onClick={() => open("print")}
            >
              <Printer size={20} />
            </button>
            <button
              className="icon"
              aria-label={t("Full screen", "全屏")}
              onClick={toggle}
            >
              {full ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
            <button
              className="icon"
              aria-label={t("Lesson options", "课程选项")}
              onClick={() => open("more")}
            >
              <Ellipsis />
            </button>
          </div>
        </div>
      </header>
      {ready && (
        <main className="boards">
          <Teacher
            {...{ p, step, jump, lang, t, paper, complete }}
            blocked={!!modal}
            voice={me.voice}
            setVoice={(voice) => pref({ voice })}
          />
          <Board {...{ marks, change, canvas, t, png }} save={() => save()} />
        </main>
      )}
      {modal === "more" && (
        <Modal title={p.name[lang]} close={close}>
          <div className="stack">
            <button className="secondary" onClick={() => open("preview")}>
              <Eye />
              {t("See finished picture", "查看成品")}
            </button>
            <button className="secondary" onClick={() => open("print")}>
              <Printer />
              {t("Printable worksheet", "打印练习册")}
            </button>
            <button className="secondary" onClick={() => exportPlan(p)}>
              <FileJson />
              {t("Export lesson JSON", "导出课程 JSON")}
            </button>
            {review && (
              <button
                className="secondary"
                onClick={() => {
                  pick(
                    marks.length
                      ? flattened(canvas.current!, 700).toDataURL(
                          "image/jpeg",
                          0.8,
                        )
                      : "",
                  );
                  report("");
                  open("review");
                }}
              >
                <MessageCircle />
                {t("Art feedback", "作品点评")}
              </button>
            )}
            <small>
              {name} ·{" "}
              {t(
                "Draft saved on this device as you draw.",
                "绘画时草稿自动保存在本设备。",
              )}
            </small>
          </div>
        </Modal>
      )}
      {modal === "review" && (
        <Modal title={t("Art feedback", "作品点评")} close={close}>
          <div className="stack">
            <p>
              {t(
                "With a grown-up, choose only your drawing. Keep names and faces out. Sending shares it with the configured AI service.",
                "请和家长一起选择画作，避免出现姓名和人脸。提交后将发送给配置的 AI 服务。",
              )}
            </p>
            {picture && (
              <img
                alt="Preview"
                src={picture}
                style={{ maxHeight: 240, objectFit: "contain" }}
              />
            )}
            <label className="secondary">
              <ImageUp />
              {t("Choose a photo", "选择照片")}
              <input
                hidden
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    if (file.size > 12000000) throw Error();
                    const img = await createImageBitmap(file),
                      c = document.createElement("canvas"),
                      scale = Math.min(
                        1,
                        800 / Math.max(img.width, img.height),
                      );
                    c.width = img.width * scale;
                    c.height = img.height * scale;
                    const ctx = c.getContext("2d")!;
                    ctx.fillStyle = "white";
                    ctx.fillRect(0, 0, c.width, c.height);
                    ctx.drawImage(img, 0, 0, c.width, c.height);
                    img.close();
                    pick(c.toDataURL("image/jpeg", 0.77));
                    report("");
                  } catch {
                    alert(
                      t(
                        "Choose a smaller JPG or PNG.",
                        "请选择小一点的 JPG 或 PNG。",
                      ),
                    );
                  }
                }}
              />
            </label>
            {feedback ? (
              <p>{feedback}</p>
            ) : (
              <button
                className="primary"
                disabled={pending || !picture || !review}
                onClick={reviewArt}
              >
                {pending
                  ? t("Looking…", "正在看画…")
                  : t("Send picture", "提交作品")}
              </button>
            )}
          </div>
        </Modal>
      )}
      {modal === "print" && (
        <Modal title={t("Practice workbook", "绘画练习册")} close={close}>
          <div className="stack">
            <p>
              {t(
                "Two pages with illustrated steps and room for your own drawing.",
                "两页练习纸，包含分步示范和独立创作区。",
              )}
            </p>
            <Choice
              label={t("Page", "纸张")}
              options={["US Letter", "A4"]}
              value={size}
              onChange={setSize}
            />
            <Choice
              label={t("Color", "颜色")}
              options={[t("Color", "彩色"), t("Black & white", "黑白节墨")]}
              value={mono}
              onChange={ink}
            />
            <button className="primary" onClick={pdf}>
              <Download size={20} />
              {t("Download PDF", "下载 PDF")}
            </button>
          </div>
        </Modal>
      )}
      {(modal === "preview" || modal === "done") && (
        <Modal
          title={
            modal === "done"
              ? t("Look what you made!", "你完成啦！")
              : p.name[lang]
          }
          close={close}
        >
          <div className="center">
            <div style={{ width: "min(65vw,300px)" }}>
              <Art p={p} />
            </div>
            {modal === "done" && (
              <>
                <p>
                  {t(
                    "Every line is yours. What would you add next?",
                    "每一笔都是自己的创作。接下来想加点什么呢？",
                  )}
                </p>
                <button className="primary" onClick={leave}>
                  {t("Back to lessons", "返回课程")}
                </button>
              </>
            )}
            <button className="secondary" onClick={close}>
              {t("Keep drawing", "继续画画")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
