import test from "node:test";
import assert from "node:assert/strict";
import { lessons } from "../lib/lessons.ts";
import {
  validate,
  drawTime,
  timeline,
  advance,
  ordered,
  inspectPath,
  arc,
  pair,
  colors,
} from "../lib/plan.ts";
import { makePlan, matchLesson } from "../lib/planner.ts";
import { respond, quality } from "../lib/provider.ts";
import { workbook, vector } from "../lib/book.ts";
import { defaults, draftId } from "../lib/storage.ts";
import { check, legacy, people, secure, taken } from "../lib/accounts.ts";
const owl = makePlan(lessons[0]);
test("Accounts check passwords, and earlier work keeps its storage slot", async () => {
  assert.deepEqual([defaults.accounts, defaults.profiles, defaults.signed], [[], [], false]);
  const a = await secure(" Mimi ", "1234");
  assert.equal(a.name, "Mimi");
  assert(!JSON.stringify(a).includes("1234"));
  assert.equal(await check(a, "1234"), true);
  assert.equal(await check(a, "4321"), false);
  assert.equal(await check({ name: "x" }, "1234"), false);
  await assert.rejects(secure("Mimi", "12"));
  assert.deepEqual(legacy([false, true]), [null, { name: "yt" }]);
  assert.deepEqual(people([null, a]).map((p) => p.i), [1]);
  assert.equal(taken([null, a], "mimi"), true);
  assert.equal(taken([null, a], "mimi", 1), false);
  assert.equal(draftId(0, owl), "draft:0:owl:0:0");
  assert.equal(draftId(1, owl), "draft:1:owl:0:0");
});
test("All 37 subjects, three difficulties and nine styles survive a round trip", () => {
  assert.equal(lessons.length, 37);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 37);
  for (const l of lessons)
    for (let level = 0; level < 3; level++) {
      const shapes = new Set();
      for (let style = 0; style < 9; style++) {
        const p = makePlan(l, level, style);
        validate(p);
        const copy = validate(JSON.parse(JSON.stringify(p)));
        assert.equal(
          ordered(copy.steps).length,
          p.steps.flatMap((g) => g.strokes).length,
        );
        let total = 0;
        for (let i = 0; i < p.steps.length; i++) {
          const g = p.steps[i],
            f = timeline(g);
          assert.ok(f.duration > 0);
          total += g.strokes.length;
          assert.equal(ordered(p.steps, i).length, total);
          g.strokes.forEach((s, j) => {
            assert.ok(f.frames[j].start > (j ? f.frames[j - 1].end : 0));
            assert.ok(drawTime(s) > 0);
          });
        }
        const final = ordered(p.steps).filter(({ s }) => !s.guide);
        shapes.add(JSON.stringify(final.map(({ s }) => s.d)));
        assert.equal(
          final.length,
          vector(p, p.steps.length - 1, 0, 0, 300).split("\n").length - 3,
        );
        assert.deepEqual(
          final.map(({ s }) => colors(s, p, true)),
          ordered(copy.steps)
            .filter(({ s }) => !s.guide)
            .map(({ s }) => colors(s, copy, true)),
        );
      }
      assert.equal(shapes.size, 9, l.id);
    }
});
test("Exact bilingual aliases preserve the subject, including accessories", () => {
  const prompts = [
    "A cute owl",
    "A baby dragon",
    "A sleeping kitten",
    "A unicorn eating ice cream",
    "A penguin wearing a Christmas hat",
    "A magical castle",
    "A sloth sitting on the moon",
    "Two sisters riding a magical train",
    "A puppy holding a balloon",
    "小猫头鹰",
    "画一只小猫",
  ];
  assert.deepEqual(
    prompts.map((q) => matchLesson(q, lessons)?.id),
    [
      "owl",
      "dragon",
      "sleeping-kitten",
      "unicorn-cone",
      "santa-penguin",
      "castle",
      "sloth",
      "sisters-train",
      "balloon-puppy",
      "owl",
      "cat",
    ],
  );
  assert.equal(matchLesson("a kitten on Jupiter", lessons), undefined);
});
test("Arc direction, mirror and continuity", () => {
  for (const s of pair(arc(120, 150, 60, 40, 20, -155)))
    assert.ok(inspectPath(s.d) > 100);
  assert.throws(() => arc(0, 0, 200, 60, 30, 390));
});
test("Clock, playback speed, pause and replay", () => {
  const { frames, duration } = timeline(owl.steps[3]);
  assert.equal(advance(250, 50, 0, duration), 250);
  assert.equal(advance(250, 80, 0.25, duration), 270);
  assert.equal(advance(250, 80, 2, duration), 410);
  assert.equal(advance(0, duration, 2, duration), duration);
  assert.equal(
    advance(frames[1].start - 150, 150, 1, duration),
    frames[1].start,
  );
});
test("Reject malformed, unsafe, out-of-range and disconnected strokes", () => {
  for (const d of [
    "M1 2 L100 999",
    "M1 2 L4 8 M7 8 L4 5",
    "M0 0QNaN 5 10 20",
    "M2 2 C22 4",
    "M3 5Z",
    "M2 2l4 8",
    "M0 5.2.6L7 8",
    "M0 0L2 2<script>",
  ]) {
    assert.throws(() => inspectPath(d), d);
  }
  for (const override of [
    { fill: "url(https://example.invalid)" },
    { ink: "var(--bad)" },
    { ms: -2 },
    { onclick: "x" },
    { w: 100 },
    { z: 200 },
  ]) {
    const p = structuredClone(owl);
    Object.assign(p.steps[0].strokes[0], override);
    assert.throws(() => validate(p));
  }
  const p = structuredClone(owl);
  p.steps[1].strokes[0] = p.steps[0].strokes[0];
  assert.throws(() => quality(p));
});
test("Profile, style and level are isolated", () => {
  assert.notEqual(draftId(0, owl), draftId(1, owl));
  assert.notEqual(draftId(0, owl), draftId(0, makePlan(lessons[0], 1)));
  assert.notEqual(draftId(1, owl), draftId(1, makePlan(lessons[0], 0, 5)));
});
test("Letter and A4 have two pages, native drawing paths and valid PDF cross references", () => {
  for (const l of lessons)
    for (const a4 of [true, false])
      for (const mono of [true, false]) {
        const pdf = Buffer.from(workbook(makePlan(l), 0, a4, mono)).toString(
          "latin1",
        );
        assert.ok(pdf.startsWith("%PDF-1.4"));
        assert.ok(pdf.includes("/Count 2"));
        assert.ok(pdf.includes(a4 ? "595 842" : "612 792"));
        assert.equal(
          pdf
            .slice(Number(pdf.split("startxref\n")[1].split("\n")[0]), -1)
            .slice(0, 4),
          "xref",
        );
        assert.match(pdf, / cm 1 J 1 j/);
        assert.ok(!pdf.includes("NaN"));
      }
});
const req = () =>
  new Request("https://local.test/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea: "little owl", style: 0, level: 0 }),
  });
const config = { DRAW_API_KEY: "test-only", DRAW_MODEL: "unit-test" };
test("No credentials means no upstream request", async () => {
  let calls = 0;
  const got = await respond(req(), {}, async () => {
    calls++;
  });
  assert.equal(calls, 0);
  assert.equal(got.status, 503);
  const state = await (
    await respond(new Request("https://local.test/api/plan"), config)
  ).json();
  assert.deepEqual(state, { available: true, vision: false });
});
test("Provider transport fixture retries bad output once and returns only validated data", async () => {
  let count = 0;
  const fixture = async () =>
    Response.json({
      choices: [
        { message: { content: ++count === 1 ? "{}" : JSON.stringify(owl) } },
      ],
    });
  const res = await respond(req(), config, fixture);
  assert.equal(res.status, 200);
  assert.equal(count, 2);
  validate(await res.json());
  count = 0;
  const fail = await respond(req(), config, async () => {
    count++;
    return Response.json({ choices: [{ message: { content: "{}" } }] });
  });
  assert.equal(fail.status, 422);
  assert.equal(count, 2);
});
