// Cute neural voices for the home server, through the edge-tts command line
// tool (pip install edge-tts). Only lesson instructions are sent, to
// Microsoft's Edge read-aloud service. Clips are cached on disk, so a line
// is fetched once and replays offline. Opt-in with DRAW_TTS="edge".
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Environment } from "./router.ts";

export const VOICES = { zh: "zh-CN-XiaoyiNeural", en: "en-US-AnaNeural" };
const VOICE = /^[a-z]{2,3}-[A-Z][A-Za-z]{1,3}-[A-Za-z]+Neural$/;
const RATE = /^[+-]\d{1,2}%$/;
const PITCH = /^[+-]\d{1,2}Hz$/;
export const MAX_TEXT = 240;

export type SayConfig = {
  bin: string;
  voice: { zh: string; en: string };
  rate: string;
  pitch: string;
  dir: string;
};

export function sayConfig(env: Environment, root: string): SayConfig | undefined {
  if (env.DRAW_TTS !== "edge") return;
  const pick = (v: string | undefined, ok: RegExp, d: string) => {
    const x = v?.trim();
    return x && ok.test(x) ? x : d;
  };
  const local = join(homedir(), ".local/bin/edge-tts");
  return {
    bin: env.DRAW_TTS_BIN?.trim() || (existsSync(local) ? local : "edge-tts"),
    voice: {
      zh: pick(env.DRAW_TTS_VOICE_ZH, VOICE, VOICES.zh),
      en: pick(env.DRAW_TTS_VOICE_EN, VOICE, VOICES.en),
    },
    rate: pick(env.DRAW_TTS_RATE, RATE, "-5%"),
    pitch: pick(env.DRAW_TTS_PITCH, PITCH, "+0Hz"),
    dir: join(root, ".voice-cache"),
  };
}

// Returns the cleaned text, or undefined when the request is not speakable.
export function sayText(lang: string | null, text: string | null) {
  if (lang !== "zh" && lang !== "en") return;
  const t = (text || "").replace(/\s+/g, " ").trim();
  if (!t || t.length > MAX_TEXT || /[<>]/.test(t)) return;
  return t;
}

export function sayArgs(c: SayConfig, lang: "zh" | "en", text: string, out: string) {
  // --opt=value keeps a negative rate from being read as a flag.
  return [
    "--voice=" + c.voice[lang],
    "--rate=" + c.rate,
    "--pitch=" + c.pitch,
    "--text=" + text,
    "--write-media=" + out,
  ];
}

const running = new Map<string, Promise<Buffer>>();
let active = 0;
const queue: (() => void)[] = [];
const slot = () =>
  active < 3
    ? (active++, Promise.resolve())
    : new Promise<void>((go) => queue.push(() => (active++, go())));
const free = () => {
  active--;
  queue.shift()?.();
};

export async function say(c: SayConfig, lang: "zh" | "en", text: string) {
  const key = createHash("sha256")
    .update([c.voice[lang], c.rate, c.pitch, text].join("\n"))
    .digest("hex")
    .slice(0, 32);
  const file = join(c.dir, key + ".mp3");
  if (existsSync(file)) return readFileSync(file);
  const pending = running.get(key);
  if (pending) return pending;
  const job = (async () => {
    await slot();
    const part = file + "." + process.pid + ".part";
    try {
      mkdirSync(c.dir, { recursive: true });
      await new Promise<void>((done, fail) => {
        const p = spawn(c.bin, sayArgs(c, lang, text, part), {
          stdio: "ignore",
          timeout: 20000,
        });
        p.on("error", fail);
        p.on("close", (code) => (code === 0 ? done() : fail(Error("edge-tts " + code))));
      });
      const audio = readFileSync(part);
      if (audio.length < 500) throw Error("Empty clip");
      renameSync(part, file);
      return audio;
    } finally {
      rmSync(part, { force: true });
      running.delete(key);
      free();
    }
  })();
  running.set(key, job);
  return job;
}
