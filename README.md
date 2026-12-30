# Little Doodle Studio · 小小画画课堂 V2

孩子说出或写下一个画面，先看一眼成品，再跟着虚拟铅笔一笔一笔画。家长决定使用离线课、自托管模型或 OpenAI。V2 家庭原型保留了 V1 的中英文课堂、37 个主题、三档难度、九种风格、练习册和本地作品。孩子自己注册昵称和数字密码，账号只保存在当前浏览器里。

![浏览器实测 · 离线模板生成的小猫](docs/blue-cat.png)

## 先试一节课

下载源码并解压，用桌面浏览器打开 `docs/index.html`，右上角点 EN 可切到中文。输入「我想画一只穿蓝色球衣的小猫打篮球，球在左边」，点「看一看」。试试切换角色和球的位置，再点「开始跟画」。也可以点首页「小动物打篮球」直接选。初级共八步，最后一步上色。

单文件和 GitHub Pages 提供离线课程与有限的中英文模板。自定义文字生成、应用内录音需要运行下方的家庭服务。系统键盘听写可作为文字输入，是否联网由系统设置决定。

## 输入新主题后没有生成课程

单独打开 HTML 只会查找已有课程和可调模板。试试「滑板小黄鸭」，初级有八步。找不到课程时会说明原因，提供修改描述或浏览课程的入口。课堂使用原创角色。对于不支持的指定角色，滑板主题可能提供另一节可选课程，需要你主动选择才会进入预览。原话不会被替换。若需自定义新主题，请按下面的方法配置家庭版。

## 使用 OpenAI 模型（Astra / Sol / Luna）

本版的 OpenAI 预设是 GPT-6.3 Astra、GPT-6.2 Sol 和 GPT-6 Luna，每个模型都有 High、Medium、Light 三档推理强度（对应 API 的 high、medium、low）。High 想得最久、效果最稳，Light 最快也最便宜。家长启用前保持离线。可同时保留本地服务，无需在电脑上安装模型权重。

1. 在 Node.js 24 下解压并进入项目目录。第一次安装时，Windows PowerShell 运行 `Copy-Item .dev.vars.example .dev.vars`，macOS 或 Linux 运行 `cp .dev.vars.example .dev.vars`。旧版用户直接编辑已有的 `.dev.vars`，保留本地配置。
2. 更新下列几行。在本机把空的 DRAW_API_KEY 填为有模型访问权限的 OpenAI API 密钥。不要在网页里填写或提交到仓库。

```dotenv
DRAW_ENABLE_OPENAI="yes"
DRAW_MODEL="gpt-6.3-astra,gpt-6.2-sol,gpt-6-luna"
DRAW_EFFORTS="high,medium,low"
DRAW_API_KEY=""
```

3. 运行 `npm run home`，用同一台电脑访问 <http://127.0.0.1:4317>，打开「家长设置 → 课程来源」，选一个选项，比如「OpenAI · Astra High」或「OpenAI · Sol Light」。只想保留部分模型或档位，就从 `DRAW_MODEL`、`DRAW_EFFORTS` 里删掉对应项，书写顺序就是菜单顺序。点击「测试连接」，确认测试通过后再试一个新画题。已启动的服务需重启并刷新浏览器。
4. 可用「小浣熊坐在月牙左端，右手拿着两颗星星」测试。确认提交前检查主题和模型，预览时核对角色位置、星星数量和每步新线条。精确命中内置课或已保存课会直接复用，小动物拍篮球可能套用可调模板。建议用未保存的开放画题比较模型效果。

连接测试也会产生 API 用量。按请求启用严格结构化输出，服务端会再检查路径和笔画，格式不合格最多在同一模型重试一次。课件只用文字描述，录音和作品不会传给 OpenAI。请由家长检查描述并删除个人信息。静态 HTML 无法使用云端功能。

[模型说明](https://developers.openai.com/api/docs/models/gpt-6.3-astra) · [Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create) · [结构化输出](https://developers.openai.com/api/docs/guides/structured-outputs)

## 可爱的朗读声音

家庭版可以用微软神经网络童声朗读步骤：中文是晓伊（`zh-CN-XiaoyiNeural`，活泼的小女孩），英文是 Ana（`en-US-AnaNeural`，小朋友的声音）。

1. 安装或升级 edge-tts：`pip install --user --upgrade edge-tts`。旧版本会被微软拒绝（403），需要升级。
2. 在 `.dev.vars` 里设 `DRAW_TTS="edge"`，重启 `npm run home`。
3. 打开课堂里的扬声器开关。每句第一次生成约 1–2 秒，之后存在 `.voice-cache/` 里，重复播放不用联网。

想换声音就改 `DRAW_TTS_VOICE_ZH`、`DRAW_TTS_VOICE_EN`，可选的声音用 `edge-tts --list-voices` 查看，比如 `zh-CN-YunxiaNeural`（可爱男孩）、`zh-CN-XiaoxiaoNeural`（温柔姐姐）、`en-US-JennyNeural`。`DRAW_TTS_RATE` 调语速，例如 `-10%`；`DRAW_TTS_PITCH` 调音高，例如 `+5Hz`。

这项功能把步骤文字发给微软 Edge 的朗读服务。它不是正式的付费接口，以后可能失效。没开启、没装 edge-tts 或服务失败时，会自动改用浏览器自带的声音，并优先挑设备上最自然的那个。Windows 上用 Edge 浏览器打开，自带晓伊和 Ana 的在线版，效果也很好。

## 使用自托管模型

使用 Node.js 24，在包含 package.json 的目录打开终端。预编译页面已随包附带，首次运行家庭服务无需安装 npm 依赖。

1. 已有配置的用户请保留现有文件。首次使用时复制配置样本。Windows PowerShell 用 `Copy-Item .dev.vars.example .dev.vars`，macOS 或 Linux 用 `cp .dev.vars.example .dev.vars`。
2. 打开 `.dev.vars`，填写推理服务的根地址和模型 ID。模型服务必须已启动并提供 Chat Completions 接口。下例的模型名须换成自己的服务实际返回的 ID。

```dotenv
DRAW_LOCAL_BASE_URL="http://127.0.0.1:8000/v1"
DRAW_LOCAL_MODELS="your-served-model-id"
DRAW_LOCAL_JSON="prompt"
DRAW_ENABLE_OPENAI="no"
```

3. 运行 `npm run home`。在同一台电脑打开 <http://127.0.0.1:4317>，点顶部的「离线课程」或底部「家长设置」，完成算术题，选「自托管模型」并点「测试连接」。每次改动服务端配置都要重启进程并刷新页面。
4. 用一条未保存的描述测试，例如「一只穿紫色球衣的小熊打篮球，球在右边」。核对请求中的模型和画题，点「生成课程」。测试连接只检查固定 JSON。请另试「一艘载着两颗星星的小帆船」来判断自由生成的质量。

### 连接不同服务

| 服务 | 示例根地址 | 核对方式 |
| --- | --- | --- |
| vLLM 或 SGLang | `http://127.0.0.1:8000/v1` | 使用实际启动端口和 served model name |
| Ollama | `http://127.0.0.1:11434/v1` | 填完整的模型名和标签 |
| LM Studio | `http://127.0.0.1:1234/v1` | 开启本地服务，填已加载的模型 ID |
| OpenAI | 固定为官方 API | 服务端显式启用并填写独立密钥和模型 |

以上为协议配置示例，各服务的版本、默认端口和模型能力可能不同。根地址末尾写 `/v1`，应用会补上 `/chat/completions`。支持列举模型的服务可以用 `curl http://127.0.0.1:8000/v1/models` 查看 ID。Windows PowerShell 用 `Invoke-RestMethod http://127.0.0.1:8000/v1/models`。用逗号分隔多个模型 ID，可在家长页切换。同一进程支持一套自托管地址和一套 OpenAI 地址。如有多台推理服务器，可在内网接一个统一入口，以不同模型名区分。

- 需要鉴权的自托管服务填 `DRAW_LOCAL_KEY`。初次联调用默认 `prompt`，确认服务支持 JSON mode 后可设 `DRAW_LOCAL_JSON="object"`。
- 可选 OpenAI 配置见上文。若沿用旧配置里的 `gpt-5.4-mini`，需要手动修改 DRAW_MODEL。显式指定的其他 OpenAI 模型继续使用 Chat Completions 和 JSON mode。API 费用单独计量。密钥只放在运行服务的电脑。避免给未成年人的请求附带个人信息。
- 自托管模型挂掉时不会转给 OpenAI。若想强制只用本地服务，保留 `DRAW_ENABLE_OPENAI="no"`，并确认本地推理服务本身不调用外部服务。
- 语音可另填 `DRAW_SPEECH_BASE_URL="http://127.0.0.1:8178/v1"` 和 `DRAW_SPEECH_MODEL`，需要鉴权时填 `DRAW_SPEECH_KEY`。服务需支持 multipart 的 `POST /v1/audio/transcriptions`。仅在家庭版选中自托管模型且浏览器支持安全录音时提供录音按钮。点「转成文字」后录音才会发给该服务，文字可以修改。
- 自托管图片点评需要同一推理服务提供视觉模型，另设 `DRAW_LOCAL_VISION_MODEL` 并在家长页勾选作品发送权限。默认关闭。

## iPad 和私有部署

电脑的 127.0.0.1 仅限本机。家里 iPad 使用同一台电脑上的**带认证的私有 HTTPS 反向代理**访问课堂。代理转发到 `http://127.0.0.1:4317`，保留原 Host 与 Origin。将 `STUDIO_ORIGIN` 设为 iPad 打开的完整 HTTPS 来源，例如 `https://doodle.example.net`，不带末尾斜杠。示例域名须替换，iPad 需信任证书。电脑上的网关再连接推理服务。请勿公开模型端口或将本原型作为无需鉴权的公网服务。家长算术题仅防误触。

家庭版和 V1 网站的浏览器存储按来源隔离。切换域名或设备前，先在旧版保存作品 PNG 并导出要保留的课程 JSON。页面不会跨站搬运儿童记录。

## 开发与检查

```sh
npm ci
npm run offline
npm test
npm run typecheck
npm run build
npm run bundle
```

- 前端变更后先执行 `npm run offline` 并重启家庭服务。它读取 `docs/index.html`。前端开发另可用 `npm run dev`。保留的 Worker 构建支持课程 API，家庭网关的录音、私网连接和进程内额度请用 `npm run home`。
- `npm run bundle` 需要 zip 命令，生成 `public/Little-Doodle-Studio.zip`。发布到 GitHub 时提交源码和 docs，绝不要提交 `.dev.vars`。只开放静态 Pages 可选择主分支的 /docs。
- Playwright 复测可执行 `npm install --no-save --package-lock=false playwright`、`npx playwright install chromium`、`node --experimental-strip-types tests/browser.cjs`。可指定 `CHROMIUM_PATH`。测试使用本机临时 HTTP 服务、合成麦克风和模拟模型响应，不需要 API Key。
- [设计与边界](docs/V2-Design.md) · [绘画协议](docs/Drawing-Plan.md) · [示例课](docs/owl.json) · [验收清单](docs/QA.md)

## 接口参考

[vLLM](https://docs.vllm.ai/en/stable/serving/openai_compatible_server/) · [SGLang](https://docs.sglang.io/) · [Ollama](https://docs.ollama.com/api/openai-compatibility) · [LM Studio](https://lmstudio.ai/docs/developer/openai-compat) · [OpenAI 未成年人应用指引](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance)
