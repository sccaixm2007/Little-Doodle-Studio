const path = require("path"),
  assert = require("node:assert/strict"),
  { chromium } = require("playwright");
const out = require("node:fs").mkdtempSync(
  path.join(require("node:os").tmpdir(), "doodle-qa-"),
);
console.log("Screenshots", out);
const { createServer } = require("node:http");
(async () => {
  const { home } = await import("../scripts/home.mjs");
  let hits = [],
    clips = 0;
  const llm = createServer(async (req, res) => {
    let data = "";
    for await (const chunk of req) data += chunk;
    if (req.url === "/v1/audio/transcriptions") {
      clips++;
      assert(data.includes("audio/webm"));
      return res.end(
        JSON.stringify({
          text: "a kitten in a blue jersey dribbling a basketball on the left",
        }),
      );
    }
    const body = JSON.parse(data);
    hits.push({ body, url: req.url, auth: req.headers.authorization });
    const example = body.messages[1].content;
    res.setHeader("content-type", "application/json");
    res.end(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify(
                example.includes("readiness")
                  ? { ready: true }
                  : {
                      scene: "hoops",
                      animal: "cat",
                      shirt: "blue",
                      side: "left",
                    },
              ),
            },
          },
        ],
      }),
    );
  });
  const listen = (server) =>
    new Promise((cb) =>
      server.listen(0, "127.0.0.1", () =>
        cb("http://127.0.0.1:" + server.address().port),
      ),
    );
  const endpoint = await listen(llm);
  const cloudCalls = [];
  const transport = async (url, init) => {
    if (url.startsWith(endpoint + "/")) return fetch(url, init);
    assert.equal(url, "https://api.openai.com/v1/responses");
    const body = JSON.parse(init.body);
    cloudCalls.push(body);
    assert.equal(body.model, "gpt-6.3-astra");
    assert.equal(body.reasoning.effort, "high");
    assert.equal(body.text.format.strict, true);
    const value =
      body.text.format.name === "connection_check"
        ? { ready: true }
        : {
            lesson: {
              scene: "hoops",
              animal: "bear",
              shirt: "purple",
              side: "right",
            },
          };
    return Response.json({
      status: "completed",
      output: [
        { type: "reasoning" },
        {
          type: "message",
          role: "assistant",
          status: "completed",
          content: [{ type: "output_text", text: JSON.stringify(value) }],
        },
      ],
    });
  };
  const server = home(
    {
      DRAW_SPEECH_MODEL: "test-speech",
      DRAW_SPEECH_BASE_URL: endpoint + "/v1",
      DRAW_LOCAL_BASE_URL: endpoint + "/v1",
      DRAW_LOCAL_MODELS: "test-1,test-2",
      DRAW_ENABLE_OPENAI: "yes",
      DRAW_MODEL: "gpt-6.3-astra",
      DRAW_API_KEY: "fixture-only",
    },
    transport,
  );
  const origin = await listen(server);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--disable-dev-shm-usage",
      "--no-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
    ],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      locale: "zh-CN",
    });
    p.setDefaultTimeout(3400);
    let issues = [];
    p.on("pageerror", (e) => issues.push(e.message.slice(0, 180)));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 170));
    });
    const snap = async (n) => {
      await p.waitForTimeout(120);
      await p.screenshot({ path: path.join(out, n + ".png") });
    };
    const click = (q) => p.locator(q).first().click(),
      role = (name) =>
        p.getByRole("button", { name, exact: true }).first().click();
    const gate = async () => {
      await click(".modeLabel");
      const nums = (await p.locator("dialog label").innerText())
        .match(/\d+/g)
        .map(Number);
      await p.locator("dialog input").fill("" + (nums[0] + nums[1]));
      await click("dialog .primary");
      await p.locator(".sources").waitFor();
    };
    await p.goto(origin);
    await role("Switch to Chinese");
    await snap("home");
    await click(".starterButton");
    await snap("remix");
    await role("小熊");
    await role("蓝色");
    await role("换边");
    await snap("bear");
    await click(".previewChoices .primary");
    await p.locator(".teacher").waitFor();
    await click(".stepTrack button:last-child");
    await p.waitForTimeout(1960);
    await snap("classroom");
    await p.reload();
    await p.locator(".modeLabel").waitFor();
    await gate();
    await snap("backends");
    await p.locator(".sourceRow").nth(2).click();
    await role("测试连接");
    await p.getByText(/已通过测试/).waitFor();
    await role("Close");
    await click(".voiceInput");
    await role("开始录音");
    await p.waitForTimeout(450);
    await role("停止录音");
    await p.getByText("转成文字", { exact: true }).waitFor();
    assert.equal(clips, 0);
    await snap("mic");
    await role("转成文字");
    await p.locator("dialog").waitFor({ state: "detached" });
    assert.equal(clips, 1);
    assert.equal(
      await p.locator(".idea input").inputValue(),
      "a kitten in a blue jersey dribbling a basketball on the left",
    );
    assert.equal(hits.length, 1);
    await click(".idea .primary");
    await role("生成课程");
    await p.locator(".previewArt").waitFor();
    await snap("result");
    assert.equal(hits.length, 2);
    assert(hits.every((e) => e.body.model === "test-2" && !e.auth));
    assert(!JSON.stringify(hits).includes("fixture-only"));
    await role("Close");
    await gate();
    assert.equal(cloudCalls.length, 0);
    await p.locator(".sourceRow").filter({ hasText: "Astra High" }).click();
    await role("测试连接");
    await p.getByText(/已通过测试/).waitFor();
    assert.equal(cloudCalls.length, 1);
    await role("Close");
    await p.reload();
    await p.locator(".modeLabel").filter({ hasText: "Astra High" }).waitFor();
    await p.setViewportSize({ width: 390, height: 844 });
    const skater = "黄色皮卡丘踩着蓝色的滑板，带着墨镜";
    await p.locator(".idea input").fill(skater);
    await click(".idea .primary");
    await p.getByText(/描述留在本机/).waitFor();
    assert.equal(cloudCalls.length, 1);
    await role("修改描述");
    assert.equal(await p.locator(".idea input").inputValue(), skater);
    const topic = "一只穿紫色球衣的小熊打篮球，球在右边";
    await p.locator(".idea input").fill(topic);
    await click(".idea .primary");
    await p.getByText(/Astra High · gpt-6.3-astra/).waitFor();
    assert.equal(cloudCalls.length, 1);
    await role("生成课程");
    await p.locator(".previewArt").waitFor();
    await p.getByText(/Astra High · 初级/).waitFor();
    await p.locator('button[aria-label="紫色"][aria-pressed="true"]').waitFor();
    assert.equal(cloudCalls.length, 2);
    assert.deepEqual(JSON.parse(cloudCalls[1].input), { subject: topic });
    assert.equal(hits.length, 2);
    await snap("astra-result");
    await role("Close");
    await gate();
    await snap("astra-menu");
    await p.locator(".sourceRow").first().click();
    await role("Close");
    await p.reload();
    await p.locator(".modeLabel").waitFor();
    assert.match(await p.locator(".modeLabel").innerText(), /离线/);
    const file = require("node:url").pathToFileURL(
      path.resolve("docs/index.html"),
    ).href;
    await p.goto(file);
    await role("Switch to Chinese");
    for (const [width, height] of [
      [820, 1030],
      [390, 844],
      [360, 780],
      [1280, 860],
    ]) {
      await p.setViewportSize({ width, height });
      await snap("screen" + width);
      await click(".starterButton");
      await p.locator(".previewArt").waitFor();
      await role("Close");
      await p.locator(".idea input").fill("我想画一只小兔打篮球");
      await click(".idea .primary");
      await p.locator(".previewArt").waitFor();
      await snap("art" + width);
      const overflow = await p.evaluate(() => [
        document.body.scrollWidth - innerWidth,
        document.querySelector("dialog").scrollWidth -
          document.querySelector("dialog").clientWidth,
      ]);
      console.log("width", width, "overflow", overflow);
      assert.deepEqual(overflow, [0, 0]);
      await role("Close");
      await p.locator(".idea input").fill("");
    }
    await click(".voiceInput");
    await p.locator("dialog").waitFor();
    await snap("voice");
    await role("Close");
    await p
      .locator(".idea input")
      .fill("我想画一只穿蓝色球衣的小猫打篮球，球在左边");
    await click(".idea .primary");
    await p.locator(".previewArt").waitFor();
    await p.locator('button[aria-label="蓝色"][aria-pressed="true"]').waitFor();
    await snap("blue-cat");
    await role("Close");
    await p.locator(".idea input").fill("星星和火箭");
    await click(".idea .primary");
    await p.getByText("离线课里没找到").waitFor();
    assert.equal(await p.locator(".duckOption").count(), 0);
    await role("修改描述");
    for (const width of [360, 390, 820, 1280]) {
      await p.setViewportSize({ width, height: 800 });
      await p.locator(".idea input").fill(skater);
      await click(".idea .primary");
      await p.getByText(/这是离线文件/).waitFor();
      await p.getByText("预览滑板小黄鸭").waitFor();
      assert.equal(await p.locator(".teacher").count(), 0);
      assert.equal(await p.locator(".planPreview").count(), 0);
      assert(
        await p
          .locator("dialog")
          .evaluate((d) => d.scrollWidth <= d.clientWidth),
      );
      await role("修改描述");
      assert.equal(await p.locator(".idea input").inputValue(), skater);
    }
    await click(".idea .primary");
    await role("预览滑板小黄鸭");
    await p
      .locator(".planPreview")
      .getByText("滑板小黄鸭", { exact: true })
      .waitFor();
    await role("开始跟画");
    await p.locator(".teacher").waitFor();
    await click(".stepTrack button:last-child");
    await p.waitForTimeout(1930);
    await p
      .getByText(/第 8 \/ 8/)
      .first()
      .waitFor();
    await snap("skater-color");
    assert.equal(cloudCalls.length, 2);
    assert.equal(hits.length, 2);
    console.log("issues", issues);
    assert.equal(issues.length, 0);
  } catch (e) {
    console.log("ERROR", String(e).slice(0, 2100));
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.closeAllConnections();
    llm.closeAllConnections();
    server.close();
    llm.close();
  }
})().catch((e) => {
  console.error(String(e).slice(0, 500));
  process.exit(1);
});
