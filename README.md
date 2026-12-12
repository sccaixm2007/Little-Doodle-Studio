# Little Doodle Studio · 小小画画课堂

给 6–12 岁孩子使用的双语跟画课堂。默认直接使用 36 门原创课程，选择难度和风格后，程序在本机编排笔画。不需要视频服务。在线的自定义主题由另行配置的模型提供。

## Quick start

Little Doodle Studio teaches drawing one stroke at a time. Open `docs/index.html` in a browser for 36 lessons, bilingual instructions, a practice canvas, printable worksheets and local profiles. No account or API key is required for this static edition.

## GitHub 上传与演示

1. 解压源码包。把包含 `README.md`、`package.json`、`app/` 和 `docs/` 的这一层内容上传到仓库根目录。请保留 `.gitignore`。静态演示已生成，上传源码无需先安装 Node.js。
2. 仅分享源代码时，上传后就完成了。若想另外发布可操作的演示，打开 GitHub 仓库的 **Settings → Pages**，选择 **Deploy from a branch**，再选存放源码的分支（例如 `main`）及 `/docs`，保存。详情见 [GitHub Pages 设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
3. 静态版只使用内置及手动导入的课程。Pages 不会运行模型接口。不要把任何密钥、私人照片或孩子的作品放进仓库。草稿和作品保存在使用者的浏览器里。更换域名不会同步原来的数据。
4. 开发时在本机修改源码，运行 `npm run offline` 更新 `docs/index.html`，将改动和新生成的网页一起提交。如需自定义 AI 生成，请在有访问控制的环境中单独部署服务端。

## 五分钟使用

1. 点左上方的猫头鹰，或输入 a cute owl。先看老师把第一条 U 形线画完。老师会停下等你。
2. 拿纸笔可选 Paper mode。用屏幕时，在右侧画板上临摹。上方的细进度条可点选任意一步，右上速度菜单提供五档。点标题看成品，点扬声器开关讲解。语音取决于设备上的中英文语音包。
3. 点击 Save art 保存快照，PNG 导出白底高清图。点打印机图标可选彩色或节墨的 US Letter、A4 双页练习册。更多菜单可导出当前教学 JSON。
4. 头像菜单可切换 yc（初级）和 yt（中级）。点 EN 或中文切换语言。家长入口在头像菜单和页脚，可以管理导入课程、查看两人的画作、删除本机记录。完整服务端版本也提供使用限制和源码下载。
5. 作品和草稿保存在当前浏览器的 IndexedDB，设置、收藏、历史和导入课程保存在 localStorage。新设备、文件版和网站不会同步。清空站点数据或使用无痕浏览可能丢失作品，定期导出珍贵的画。草稿按孩子、课程、风格、难度区分。同一个组合再次打开会恢复进度。要重新画时可从头演示并清空自己的画板，先点保存可以保留旧作。

## 本地运行

使用 Node.js 24、npm 和普通浏览器。建议在 Linux、macOS 或 WSL 环境运行。项目使用 React、TypeScript、Vinext、Vite 及 Cloudflare Worker。依赖由 package-lock.json 固定。

```sh
npm ci
npm test
npm run typecheck
npm run offline
npm run bundle
npm run dev
```

开发服务器地址以终端打印为准。离线单文件在 public/Little-Doodle-Offline.html，可下载后用浏览器打开，图片、字形和脚本已内嵌。文件模式下不会请求绘画模型。某些浏览器对本地文件的数据库读写有限制。打包源码的命令依赖 zip，可选。修改应用后重新运行 offline 和 bundle 以更新两个下载。只启动开发站点时可跳过两个打包步骤，下载链接届时需要先生成文件。

## 部署与模型设置

执行 npm run build 后运行 npm start 进行本地生产预览。Worker 构建入口为 dist/server/index.js，前端静态资源在 dist/client。部署到自己的 Cloudflare Workers 环境时，先为项目设定自己的部署名、访问边界与密钥，在审阅构建配置后执行 npx wrangler deploy --config dist/server/wrangler.json。保留私人访问。源码下载包移除了原项目标识，在 Sites 独立部署时使用新项目的 .openai/hosting.json。

本地可将 .dev.vars.example 复制为项目根目录下的 .dev.vars，每行写一个 KEY="value"。线上在服务端密钥和环境设置中配置。更改后重启或重新部署。浏览器和课程 JSON 中都不放密钥。

| 变量 | 用途 |
| --- | --- |
| DRAW_API_KEY | 独立 API 密钥，作为服务端 secret 保存 |
| DRAW_MODEL | 选择支持 JSON object 模式的对话模型 ID |
| DRAW_BASE_URL | 可选的 HTTPS 接口根路径，默认 https://api.openai.com/v1，服务端会追加 /chat/completions |
| DRAW_VISION_MODEL | 可选的视觉模型 ID，要求接受 JPEG 数据和 JSON 输出 |

只在自己信任的服务端使用密钥。ChatGPT 订阅不提供这里所需的 API 额度。配置后先到家长设置检查状态，再用自定义题目生成课程。连接状态只检查配置项，不能证明上游可用。图像点评还需要显式打开上传开关，并由家长确认发送图片。应用会缩放后重新编码照片。不要发送孩子的脸、姓名等个人信息。语音由系统朗读服务提供，个别语音包可能联网。

每天的次数上限和简单算术家长入口只在当前浏览器内生效。一次生成如果未通过检查，最多会额外重试一次。请在提供商设置独立的账单上限。面向更多家庭公开前需要增加服务端用户隔离、配额、内容审查和监护人授权机制。

## 实现与验证

- lib/lessons.ts 包含 36 门手工设计的原创课程。lib/planner.ts 提供精确别名、比例、曲线、装饰、像素网格和难度拆分。风格为同一构图的矢量变体。水彩使用轻透色块，素描保留单色。
- lib/plan.ts 是协议、路径校验、渲染属性和时间轴。app/player.tsx 负责动画和朗读，app/board.tsx 采集指针与笔压。app/art.tsx 负责预览。lib/book.ts 将路径写成 PDF 绘制命令，中文说明由本机字形转成小图嵌入。
- app/api/plan/route.ts 和 lib/provider.ts 提供服务端接口。仅向模型传递所需主题、难度和风格或明确提交的画作。输出经结构、坐标和基础遮挡规则检查。遇到不合格数据会重新请求一次，连续失败会提示用户。检查无法判断所有画面语义错误。
- docs/Drawing-Plan.md 说明协议，docs/owl.json 可直接在家长设置导入。tests/studio.test.mjs 包含失败样例和模拟上游请求，运行测试不需要网络密钥。
- 手动回归流程见 docs/QA.md。真实触控笔、语音包、打印机及模型服务依赖运行设备，应分别验证。
- 运行时使用 Fredoka 与 Nunito，许可在 public 中。保留随包含的上游许可。

