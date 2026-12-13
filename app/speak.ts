// Read lesson steps aloud. The home server's cute voices come first
// (/api/say); the browser's own voices are the fallback, choosing the most
// natural ones the device has instead of the default robot voice.
const home = () =>
  typeof document !== "undefined" &&
  !!document.querySelector("meta[name=doodle-home]");
let server = true;
let audio: HTMLAudioElement | null = null;
let turn = 0;
const url = (text: string, lang: number) =>
  "/api/say?lang=" + (lang ? "zh" : "en") + "&text=" + encodeURIComponent(text);

export function canSpeak() {
  return home() || (typeof window !== "undefined" && "speechSynthesis" in window);
}

// Warm the server cache so the next steps start without a pause.
export function prefetch(texts: string[], lang: number) {
  if (!home() || !server) return;
  for (const text of texts) fetch(url(text, lang)).catch(() => {});
}

const ZH = [/Xiaoyi/i, /Xiaoxiao/i, /Yunxia/i, /Xiaomeng|Xiaoshuang/i, /Natural|Online/i, /Google/i, /Tingting|Meijia|Lili/i];
const EN = [/\bAna\b/i, /Jenny|Aria|Ava/i, /Natural|Online/i, /Google US/i, /Samantha|Karen|Moira/i, /Google/i];
export function pickVoice(voices: SpeechSynthesisVoice[], lang: number) {
  const mine = voices.filter((v) => {
    const l = v.lang.replace("_", "-").toLowerCase();
    return lang ? l.startsWith("zh") : l.startsWith("en");
  });
  const local = lang
    ? mine.filter((v) => /zh-cn|cmn|hans/i.test(v.lang.replace("_", "-")))
    : mine.filter((v) => /en-us/i.test(v.lang.replace("_", "-")));
  for (const pool of [local, mine])
    for (const re of lang ? ZH : EN) {
      const v = pool.find((x) => re.test(x.name));
      if (v) return v;
    }
  return local[0] || mine[0];
}

function browser(text: string, lang: number) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang ? "zh-CN" : "en-US";
  const v = pickVoice(synth.getVoices(), lang);
  if (v) u.voice = v;
  // Neural voices already sound young; older ones get a lighter, brighter tone.
  const natural = !!v && /Natural|Online|Google/i.test(v.name);
  u.rate = natural ? 0.95 : 0.9;
  u.pitch = natural ? 1.05 : 1.25;
  synth.speak(u);
}

export function stopSpeech() {
  turn++;
  if (audio) {
    audio.pause();
    audio.removeAttribute("src");
    audio = null;
  }
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

export function speak(text: string, lang: number) {
  stopSpeech();
  const mine = turn;
  const fallback = () => {
    if (mine === turn) browser(text, lang);
  };
  if (!home() || !server) return fallback();
  const a = new Audio(url(text, lang));
  audio = a;
  a.onerror = () => {
    if (mine !== turn) return;
    server = false; // stay on browser voices for this visit
    fallback();
  };
  a.play().catch((e: Error) => {
    // NotAllowedError means autoplay was blocked, not that the server failed.
    if (mine === turn && e.name !== "AbortError" && e.name !== "NotAllowedError") a.onerror?.(new Event("error"));
  });
}

export function pauseSpeech(paused: boolean) {
  if (audio) {
    if (paused) audio.pause();
    else audio.play().catch(() => {});
  } else if (typeof window !== "undefined" && window.speechSynthesis) {
    if (paused) window.speechSynthesis.pause();
    else window.speechSynthesis.resume();
  }
}
