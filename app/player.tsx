import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Repeat1,
  ChevronsLeft,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { type Plan, ordered, colors, timeline, advance } from "../lib/plan";
import type { T } from "../lib/storage";
import { Choice } from "./common";
import { canSpeak, chooseVoice, chosenVoice, pauseSpeech, prefetch, speak, stopSpeech, voiceChoices } from "./speak";
const speeds = [0.25, 0.5, 1, 1.5, 2];
export function Teacher({
  p,
  step,
  jump,
  voice,
  setVoice,
  lang,
  t,
  complete,
  blocked,
}: {
  p: Plan;
  step: number;
  jump: (index: number) => void;
  voice: boolean;
  setVoice: (v: boolean) => void;
  lang: number;
  t: T;
  complete: () => void;
  blocked: boolean;
}) {
  const [rate, speed] = useState(2),
    [stopped, pause] = useState(false),
    [elapsed, setTime] = useState(0),
    [turn, restart] = useState(0);
  const group = p.steps[step],
    last = p.steps.length - 1;
  // The device's own voices, most natural first; they load after the page.
  const [choices, setChoices] = useState<[string, string][]>([]);
  const [picked, setPicked] = useState("");
  useEffect(() => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    const load = () => setChoices(voiceChoices(lang));
    load();
    setPicked(chosenVoice(lang));
    synth?.addEventListener("voiceschanged", load);
    return () => synth?.removeEventListener("voiceschanged", load);
  }, [lang]);
  const pickedAt = choices.findIndex((c) => c[0] === picked) + 1;
  const track = useMemo(() => timeline(group), [group]);
  const items = useMemo(() => ordered(p.steps, step), [p, step]);
  const refs = useRef<(SVGPathElement | null)[]>([]),
    pencil = useRef<SVGGElement>(null);
  const running = !stopped && !blocked && elapsed < track.duration;
  const current = Math.max(
    0,
    track.frames.findIndex((f) => elapsed < f.end),
  );
  const stroke =
    track.frames.length && elapsed >= track.frames.at(-1)!.end
      ? track.frames.length - 1
      : current;
  function go(i: number) {
    jump(i);
    setTime(0);
    pause(false);
    restart((l) => l + 1);
  }
  function replay() {
    setTime(stroke ? track.frames[stroke].start - 150 : 0);
    pause(false);
  }
  useEffect(() => {
    if (!running) return;
    let id = 0,
      prev = performance.now();
    const tick = (now: number) => {
      let dt = Math.min(80, now - prev);
      prev = now;
      setTime((old) => advance(old, dt, speeds[rate], track.duration));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running, track, rate, turn]);
  useEffect(() => {
    if (voice) prefetch(p.steps.map((g) => g.say[lang]), lang);
  }, [p, voice, lang]);
  useEffect(() => {
    if (voice && !blocked) speak(group.say[lang], lang);
    else stopSpeech();
    return stopSpeech;
  }, [group, turn, voice, lang, blocked]);
  useEffect(() => {
    if (voice) pauseSpeech(stopped);
  }, [stopped, voice, turn]);
  useLayoutEffect(() => {
    const pen = pencil.current;
    if (!pen || !track.frames.length) return;
    for (let i = 0; i < track.frames.length; i++) {
      const el = refs.current[i];
      if (!el) continue;
      const f = track.frames[i],
        l = el.getTotalLength(),
        progress = Math.min(
          1,
          Math.max(0, (elapsed - f.start) / (f.end - f.start)),
        );
      el.setAttribute("stroke-dasharray", l + " " + (l + 2));
      el.setAttribute("stroke-dashoffset", String((1 - progress) * l));
      if (i === stroke) {
        const a = el.getPointAtLength(l * progress),
          b = el.getPointAtLength(Math.max(0, l * progress - 1)),
          c = el.getPointAtLength(Math.min(l, l * progress + 1));
        let x = a.x,
          y = a.y,
          angle = 30 + (c.y - b.y) * 6;
        if (f.start > elapsed && i > 0) {
          const prev = refs.current[i - 1]!,
            from = prev.getPointAtLength(prev.getTotalLength());
          const t = (elapsed - f.start + f.lift) / f.lift;
          x = from.x + (a.x - from.x) * t;
          y = from.y + (a.y - from.y) * t - 12 * Math.sin(Math.PI * t);
        }
        if (x > 245) angle = -angle;
        pen.setAttribute(
          "transform",
          "translate(" + x + " " + y + ") rotate(" + angle + ")",
        );
      }
    }
  }, [elapsed, track, stroke]);
  const end = elapsed >= track.duration;
  const switchPlay = () => {
    if (end) go(step);
    else pause((v) => !v);
  };
  const re = t("Replay step", "重播这一步"),
    sr = t("Replay stroke", "重播这一笔"),
    first = t("Start over", "从头演示"),
    play = end
      ? t("Play again", "再播放一次")
      : running
        ? t("Pause", "暂停")
        : t("Continue", "继续");
  return (
    <div className="teacher board">
      <div className="row boardHead">
        <h3>
          <span className="badge">
            {t("Step ", "第 ")}
            {step + 1}
            {t(" of ", " / ")}
            {p.steps.length}
          </span>
          {t("Watch me", "跟我画")}
        </h3>
        <div className="miniTools">
          <button
            disabled={typeof window !== "undefined" && !canSpeak()}
            className={voice ? "lit" : ""}
            title={t("Voice guide", "语音讲解")}
            aria-label={t("Voice guide", "语音讲解")}
            aria-pressed={voice}
            onClick={() => setVoice(!voice)}
          >
            {voice ? <Volume2 /> : <VolumeX />}
          </button>
          {voice && choices.length > 1 && (
            <Choice
              label={t("Voice", "声音")}
              options={[t("Auto voice", "自动选声音"), ...choices.map((c) => c[1])]}
              value={pickedAt}
              onChange={(n) => {
                const name = n ? choices[n - 1][0] : "";
                chooseVoice(lang, name);
                setPicked(name);
                speak(group.say[lang], lang); // let them hear it at once
              }}
            />
          )}
          <Choice
            label={t("Playback speed", "播放速度")}
            options={speeds.map((v) => v + "×")}
            value={rate}
            onChange={speed}
          />
        </div>
      </div>
      <div className="stepTrack">
        {p.steps.map((g, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            className={i <= step ? "passed" : ""}
            aria-label={t("Step ", "第 ") + (i + 1) + t("", " 步")}
            aria-current={i === step ? "step" : undefined}
            title={i + 1 + " · " + g.say[lang]}
          >
            <span />
          </button>
        ))}
      </div>
      <div className="teacherBody">
        <div className="teacherPage">
          <svg
            viewBox="-6 -6 312 312"
            className="art"
            aria-label={group.say[lang]}
            role="img"
            overflow="visible"
          >
            <g
              strokeLinecap="round"
              strokeLinejoin={p.style === 6 ? "miter" : "round"}
            >
              {items.map(({ s, j, k }, idx) => {
                if (s.guide && step >= last - 2) return null;
                const active = j === step && !group.paint,
                  f = active ? track.frames[k] : null,
                  started = f && elapsed >= f.start,
                  done = f && elapsed >= f.end;
                const line = colors(s, p, false),
                  paint = colors(s, p, true),
                  painted =
                    group.paint &&
                    elapsed >= track.duration * (idx / items.length) * 0.88;
                const props = painted ? paint : line;
                return (
                  <path
                    d={s.d}
                    key={j + "-" + k + (active ? "now" : "old")}
                    {...props}
                    ref={(el) => {
                      if (active) refs.current[k] = el;
                    }}
                    stroke={
                      active && !s.guide
                        ? done && s.ink === s.fill
                          ? line.stroke
                          : "#8354ed"
                        : props.stroke
                    }
                    strokeDasharray={!active && s.guide ? "5 4" : undefined}
                    fill={active && !done ? "none" : props.fill}
                    style={{
                      visibility: !active || started ? "visible" : "hidden",
                      transition: group.paint
                        ? "fill .16s,stroke .16s"
                        : undefined,
                    }}
                  />
                );
              })}
            </g>
            {!group.paint && (
              <g
                ref={pencil}
                opacity={end ? 0 : 1}
                stroke="#402e39"
                strokeWidth="1.9"
                strokeLinejoin="round"
                pointerEvents="none"
              >
                <circle r="6" fill="#ac85ff" opacity=".24" stroke="none" />
                <path d="M0 0L-5 -12V-50Q0 -54 5 -50V-12Z" fill="#ffcc52" />
                <path d="M-5 -12L0 0L5 -12L0 -14Z" fill="#ffdfbf" />
                <path d="M-1 -3L0 0L1 -3Z" fill="#302944" />
                <path d="M-5 -44v-6q0-6 5-6t5 6v6Z" fill="#ff8cac" />
                <path d="M-6 -44H6V-39H-6Z" fill="#bce0f4" />
                <path d="M-2 -36V-17" stroke="#fff0b4" />
              </g>
            )}
          </svg>
        </div>
        <div className="teachFoot">
          <p className="instruction" aria-live="polite">
            {group.say[lang]}
          </p>
          <div className="playbar">
            <button title={first} aria-label={first} onClick={() => go(0)}>
              <ChevronsLeft />
            </button>
            <button title={re} aria-label={re} onClick={() => go(step)}>
              <RotateCcw />
            </button>
            <button
              className="play"
              title={play}
              aria-label={play}
              onClick={switchPlay}
            >
              {running ? (
                <Pause fill="currentColor" />
              ) : (
                <Play fill="currentColor" />
              )}
            </button>
            <button
              aria-label={sr}
              title={sr}
              disabled={!track.frames.length}
              onClick={replay}
            >
              <Repeat1 />
            </button>
            <label className="jump">
              <span>
                {step + 1}/{last + 1}
              </span>
              <select
                aria-label={t("Jump to step", "跳转到步骤")}
                onChange={(e) => go(+e.target.value)}
                value={step}
              >
                {p.steps.map((g, i) => (
                  <option value={i} key={i}>
                    {i + 1}. {g.say[lang]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="teachActions">
            <button
              className="secondary"
              disabled={!step}
              onClick={() => go(step - 1)}
            >
              <ChevronLeft size={20} />
              {t("Back", "上一步")}
            </button>
            <button
              className="primary"
              onClick={() => (step === last ? complete() : go(step + 1))}
            >
              {step === last ? (
                <>
                  <Check size={21} />
                  {t("Finish", "完成")}
                </>
              ) : (
                <>
                  {t("Next step", "下一步")}
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
