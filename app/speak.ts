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

// Apple's novelty voices (Eloquence and the joke voices) sound like robots:
// iPad lists them next to the real ones, so they go last.
const NOVELTY =
  /\b(Flo|Grandma|Grandpa|Rocko|Reed|Sandy|Shelley|Eddy|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Junior|Kathy|Organ|Fred|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i;
const FAVOURITE = [
  [/Xiaoyi|Xiaoxiao|Yunxia|Xiaomeng|Xiaoshuang/i, /\bAna\b|Jenny|Aria|Ava/i],
  [/Lili|Yu-?shu|Tingting|Meijia|Sinji|Li-?mu/i, /Samantha|Karen|Moira|Ava|Zoe|Allison|Evan|Nathan/i],
];
const langOf = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
const ours = (v: SpeechSynthesisVoice, lang: number) =>
  lang ? langOf(v).startsWith("zh") || /cmn|yue/.test(langOf(v)) : langOf(v).startsWith("en");

/** Higher is more natural. Exported for tests. */
export function voiceScore(v: SpeechSynthesisVoice, lang: number) {
  const n = v.name;
  if (NOVELTY.test(n)) return -100;
  let s = 0;
  if (/Natural|Online|Neural/i.test(n)) s += 50;
  if (/Premium|高级|高級/i.test(n)) s += 40;
  if (/Enhanced|增强|增強/i.test(n)) s += 30;
  if (/Siri/i.test(n)) s += 25;
  if (/Google/i.test(n)) s += 20;
  if (FAVOURITE[0][lang ? 0 : 1].test(n)) s += 20;
  if (FAVOURITE[1][lang ? 0 : 1].test(n)) s += 10;
  // Mandarin as spoken in mainland China first, then Taiwan, then Cantonese.
  if (lang) s += /zh-cn|cmn|hans/.test(langOf(v)) ? 10 : /zh-tw/.test(langOf(v)) ? 4 : 0;
  else s += /en-us/.test(langOf(v)) ? 10 : /en-gb|en-au/.test(langOf(v)) ? 5 : 0;
  return s;
}

/** The device's voices for a language, most natural first. */
export function rankVoices(voices: SpeechSynthesisVoice[], lang: number) {
  return voices
    .filter((v) => ours(v, lang))
    .map((v, i) => ({ v, s: voiceScore(v, lang), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.v);
}

// The family picks a voice per device and language: device voices differ.
const PREF = (lang: number) => "doodle-voice-" + (lang ? "zh" : "en");
export function chosenVoice(lang: number) {
  try {
    return localStorage.getItem(PREF(lang)) || "";
  } catch {
    return "";
  }
}
export function chooseVoice(lang: number, name: string) {
  try {
    if (name) localStorage.setItem(PREF(lang), name);
    else localStorage.removeItem(PREF(lang));
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
  memo[lang] = name;
}
const memo: (string | undefined)[] = [undefined, undefined];
const wanted = (lang: number) => (memo[lang] ??= chosenVoice(lang));

export function pickVoice(voices: SpeechSynthesisVoice[], lang: number, name = "") {
  const ranked = rankVoices(voices, lang);
  return (name && ranked.find((v) => v.name === name)) || ranked[0];
}

/** Voices for the picker: [name, short label]. */
export function voiceChoices(lang: number): [string, string][] {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  const seen = new Set<string>();
  return rankVoices(window.speechSynthesis.getVoices(), lang)
    .filter((v) => !seen.has(v.name) && seen.add(v.name))
    .map((v) => [
    v.name,
    v.name.replace(/\s*\((Enhanced|Premium|增强|高级)\)/i, (_, k) => " · " + (/Prem|高级/i.test(k) ? (lang ? "高级" : "Premium") : lang ? "增强" : "Enhanced")) +
      (NOVELTY.test(v.name) ? (lang ? "（效果音）" : " (novelty)") : ""),
  ]);
}

const nice = (v?: SpeechSynthesisVoice, lang = 0) => !!v && voiceScore(v, lang) >= 25;
const settled = [false, false];
// Browsers fill the voice list after the page opens, and Edge adds its online
// neural voices (Xiaoyi, Ana) after the local ones. Wait up to 2 s, once per
// language, for a natural voice instead of grabbing the first robot voice.
function voiceFor(synth: SpeechSynthesis, lang: number) {
  const name = wanted(lang);
  const now = pickVoice(synth.getVoices(), lang, name);
  if ((name ? now?.name === name : nice(now, lang)) || settled[lang]) return Promise.resolve(now);
  return new Promise<SpeechSynthesisVoice | undefined>((done) => {
    const finish = () => {
      synth.removeEventListener("voiceschanged", check);
      clearTimeout(timer);
      settled[lang] = true;
      done(pickVoice(synth.getVoices(), lang, name));
    };
    const check = () => {
      const v = pickVoice(synth.getVoices(), lang, name);
      if (name ? v?.name === name : nice(v, lang)) finish();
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
  // Natural voices keep their own tone: raising the pitch is what made
  // iPad voices sound like cartoons. Only plain old voices get a little lift.
  const good = nice(v, lang);
  u.rate = good ? 0.95 : 0.9;
  u.pitch = good || (v && NOVELTY.test(v.name)) ? 1 : 1.1;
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
  // A voice picked on this device wins over the home server's voice.
  if (!home() || !server || wanted(lang)) return fallback();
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
