import { useRef, useState, useEffect } from "react";
import { Mic, Square, LoaderCircle } from "lucide-react";
import { Modal } from "./common";
import type { T } from "../lib/storage";
type Props = {
  lang: number;
  t: T;
  onText: (value: string) => void;
  remote: boolean;
};
export function Microphone({ lang, t, onText, remote }: Props) {
  const [open, show] = useState(false);
  function keyboard() {
    show(false);
    requestAnimationFrame(() =>
      document.querySelector<HTMLInputElement>(".idea input")?.focus(),
    );
  }
  return (
    <>
      <button
        type="button"
        className="voiceInput"
        aria-label={t("Voice input", "语音输入")}
        onClick={() => show(true)}
      >
        <Mic size={22} />
      </button>
      {open && (
        <Modal close={() => show(false)} title={t("Voice input", "语音输入")}>
          {remote &&
          window.isSecureContext &&
          typeof navigator.mediaDevices?.getUserMedia === "function" &&
          typeof MediaRecorder !== "undefined" ? (
            <RecordVoice
              {...{ t, lang }}
              finish={(text) => {
                onText(text);
                keyboard();
              }}
            />
          ) : (
            <div className="stack">
              <p>
                {t(
                  "Tap the text box and use the microphone on your keyboard. Check the words before you tap Preview.",
                  "点一下输入框，再点系统键盘上的麦克风。说完检查一下文字，再点「看一看」。",
                )}
              </p>
              <small>
                {t(
                  "If dictation is unavailable, type instead. The app does not receive audio in this mode.",
                  "如果键盘没有听写功能，可以直接输入。此模式下应用只接收文字。",
                )}
              </small>
              <button type="button" className="primary" onClick={keyboard}>
                {t("Go to text box", "回到输入框")}
              </button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
function RecordVoice({
  t,
  lang,
  finish,
}: {
  t: T;
  lang: number;
  finish: (s: string) => void;
}) {
  const [state, set] = useState<
    "idle" | "opening" | "listening" | "ready" | "pending"
  >("idle");
  const [error, fail] = useState("");
  const audio = useRef<Blob | null>(null),
    recorder = useRef<MediaRecorder | null>(null);
  const task = useRef<AbortController | null>(null),
    timer = useRef<number>(0),
    live = useRef(true);
  function release() {
    clearTimeout(timer.current);
    recorder.current?.stream.getTracks().forEach((t) => t.stop());
  }
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      release();
      task.current?.abort();
      audio.current = null;
    };
  }, []);
  async function record() {
    let input: MediaStream | undefined;
    set("opening");
    fail("");
    audio.current = null;
    try {
      const mime = [
        "audio/webm;codecs=opus",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ].find((v) => MediaRecorder.isTypeSupported(v));
      if (!mime) throw Error();
      input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!live.current) {
        input.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = (recorder.current = new MediaRecorder(input, {
        mimeType: mime,
      }));
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      rec.onstop = () => {
        release();
        if (!live.current) return;
        const b = new Blob(parts, { type: mime.split(";")[0] });
        if (!b.size || b.size > 2000000) {
          fail(t("Try a shorter recording.", "请再说一次，尽量短一些。"));
          set("idle");
          return;
        }
        audio.current = b;
        set("ready");
      };
      rec.onerror = () => {
        rec.onstop = null;
        release();
        if (live.current) {
          set("idle");
          fail(t("Try keyboard dictation.", "请改用键盘听写。"));
        }
      };
      rec.start();
      set("listening");
      timer.current = window.setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, 12000);
    } catch {
      input?.getTracks().forEach((t) => t.stop());
      if (live.current) {
        set("idle");
        fail(
          t(
            "Cannot use the microphone. Try keyboard dictation.",
            "麦克风不可用，请改用系统键盘听写。",
          ),
        );
      }
    }
  }
  async function send() {
    if (!audio.current) return;
    set("pending");
    fail("");
    const ac = (task.current = new AbortController());
    try {
      const r = await fetch("/api/transcribe", {
        method: "POST",
        headers: {
          "Content-Type": audio.current.type,
          "X-Doodle-Lang": lang ? "zh" : "en",
        },
        body: audio.current,
        signal: ac.signal,
      });
      if (!r.ok) throw Error();
      const value = ((await r.json()) as { text?: string }).text;
      if (!value?.trim()) throw Error();
      if (live.current) finish(value.trim().slice(0, 100));
    } catch {
      if (live.current) {
        set("ready");
        fail(
          t(
            "Check your home speech service or use the keyboard.",
            "家庭转写服务未能返回文字，可重试或改用键盘。",
          ),
        );
      }
    }
  }
  return (
    <div className="stack">
      <p>
        {t(
          "Describe your picture in up to 12 seconds. Leave out names. Only the Transcribe button sends the recording to your family’s speech server.",
          "用 12 秒说说想画什么，不要说姓名。只有点「转成文字」才会把这段录音发给家庭语音服务。",
        )}
      </p>
      {state === "ready" && (
        <button type="button" className="primary" onClick={send}>
          {t("Transcribe", "转成文字")}
        </button>
      )}
      {state === "listening" ? (
        <button
          type="button"
          className="primary"
          onClick={() => {
            if (recorder.current?.state === "recording")
              recorder.current.stop();
          }}
        >
          <Square size={17} />
          {t("Stop recording", "停止录音")}
        </button>
      ) : state === "opening" || state === "pending" ? (
        <p role="status">
          <LoaderCircle className="spin" />
          {t("One moment…", "请稍候…")}
        </p>
      ) : (
        <button type="button" className="secondary" onClick={record}>
          <Mic />
          {state === "ready"
            ? t("Record again", "重新录音")
            : t("Start recording", "开始录音")}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
