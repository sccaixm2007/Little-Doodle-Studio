import assert from "node:assert/strict";
import test from "node:test";
import { sayArgs, sayConfig, sayText, MAX_TEXT, VOICES } from "../lib/say.ts";

test("Read-aloud is opt-in and keeps safe voice settings", () => {
  assert.equal(sayConfig({}, "/x"), undefined);
  assert.equal(sayConfig({ DRAW_TTS: "yes" }, "/x"), undefined);
  const c = sayConfig({ DRAW_TTS: "edge", DRAW_TTS_BIN: "/bin/tts" }, "/x");
  assert.deepEqual(c.voice, VOICES);
  assert.equal(c.dir, "/x/.voice-cache");
  const bad = sayConfig(
    { DRAW_TTS: "edge", DRAW_TTS_VOICE_ZH: "x; rm -rf /", DRAW_TTS_RATE: "fast", DRAW_TTS_PITCH: "--help" },
    "/x",
  );
  assert.equal(bad.voice.zh, VOICES.zh);
  assert.equal(bad.rate, "-5%");
  assert.equal(bad.pitch, "+0Hz");
  const ok = sayConfig({ DRAW_TTS: "edge", DRAW_TTS_VOICE_EN: "en-US-JennyNeural", DRAW_TTS_RATE: "-10%" }, "/x");
  assert.equal(ok.voice.en, "en-US-JennyNeural");
  assert.equal(ok.rate, "-10%");
});

test("Only short lesson lines in zh or en are spoken", () => {
  assert.equal(sayText("zh", "  画一个\n圆  "), "画一个 圆");
  assert.equal(sayText("fr", "bonjour"), undefined);
  assert.equal(sayText("en", ""), undefined);
  assert.equal(sayText("en", "<script>"), undefined);
  assert.equal(sayText("en", "a".repeat(MAX_TEXT + 1)), undefined);
});

test("Text that looks like a flag stays one argument", () => {
  const c = sayConfig({ DRAW_TTS: "edge", DRAW_TTS_BIN: "/bin/tts" }, "/x");
  const args = sayArgs(c, "en", "--write-media=/etc/passwd", "/x/a.mp3");
  assert.deepEqual(args, [
    "--voice=en-US-AnaNeural",
    "--rate=-5%",
    "--pitch=+0Hz",
    "--text=--write-media=/etc/passwd",
    "--write-media=/x/a.mp3",
  ]);
});

test("iPad voices: natural ones first, novelty voices last", async () => {
  const { rankVoices, pickVoice } = await import("../app/speak.ts");
  const v = (name, lang) => ({ name, lang });
  const ipad = [
    v("Flo", "zh-CN"), v("Grandma", "zh-CN"), v("Rocko", "zh-CN"), v("Tingting", "zh-CN"),
    v("Lili (Premium)", "zh-CN"), v("Tingting (Enhanced)", "zh-CN"), v("Meijia", "zh-TW"),
    v("Samantha", "en-US"), v("Ava (Premium)", "en-US"), v("Grandpa", "en-US"),
  ];
  const zh = rankVoices(ipad, 1).map((x) => x.name);
  assert.deepEqual(zh.slice(0, 3), ["Lili (Premium)", "Tingting (Enhanced)", "Tingting"]);
  assert.deepEqual(zh.slice(-3).sort(), ["Flo", "Grandma", "Rocko"]);
  assert.equal(pickVoice(ipad, 0).name, "Ava (Premium)");
  assert.equal(rankVoices(ipad, 0).at(-1).name, "Grandpa");
  // A voice the family picked wins, if this device has it.
  assert.equal(pickVoice(ipad, 1, "Meijia").name, "Meijia");
  assert.equal(pickVoice(ipad, 1, "Gone").name, "Lili (Premium)");
  // Edge's online voices on a Windows laptop.
  const edge = [v("Microsoft Huihui - Chinese (Simplified, PRC)", "zh-CN"), v("Microsoft Xiaoyi Online (Natural) - Chinese (Mainland)", "zh-CN")];
  assert.match(pickVoice(edge, 1).name, /Xiaoyi/);
});
