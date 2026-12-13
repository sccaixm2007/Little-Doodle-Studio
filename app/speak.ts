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

const nice = (v?: SpeechSynthesisVoice) =>
  !!v && /Natural|Online|Google/i.test(v.name);
const settled = [false, false];
// Browsers fill the voice list after the page opens, and Edge adds its online
// neural voices (Xiaoyi, Ana) after the local ones. Wait up to 2 s, once per
// language, for a natural voice instead of grabbing the first robot voice.
function voiceFor(synth: SpeechSynthesis, lang: number) {
  const now = pickVoice(synth.getVoices(), lang);
  if (nice(now) || settled[lang]) return Promise.resolve(now);
  return new Promise<SpeechSynthesisVoice | undefined>((done) => {
    const finish = () => {
      synth.removeEventListener("voiceschanged", check);
      clearTimeout(timer);
      settled[lang] = true;
      done(pickVoice(synth.getVoices(), lang));
    };
    const check = () => {
      if (nice(pickVoice(synth.getVoices(), lang))) finish();
    };
    const timer = setTimeout(finish, 2000);
    synth.addEventListener("voiceschanged", check);
  });
}
// Ask early so the list starts loading before the first step is read.
if (typeof window !== "undefined") window.speechSynthesis?.getVoices();

async function browser(text: string, lang: number, mine: number) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  const v = await voiceFor(synth, lang);
  if (mine !== turn) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang ? "zh-CN" : "en-US";
  if (v) u.voice = v;
  // Neural voices already sound young; older ones get a lighter, brighter tone.
  u.rate = nice(v) ? 0.95 : 0.9;
  u.pitch = nice(v) ? 1.05 : 1.25;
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
    if (mine === turn) browser(text, lang, mine);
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
