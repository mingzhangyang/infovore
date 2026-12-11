# infovore · 信息动物测试

## 中文

**infovore 是什么**

infovore（info + -vore，如 carnivore 食肉 / herbivore 食草——专门吃信息的动物）是一个帮助人们看见并打破信息茧房的小产品。它的冷启动是一个测试：32 道情境题（不问立场，只问习惯），测出你是哪种「信息动物」——深海鲸、蜂鸟、猫头鹰、狐狸、蚂蚁、候鸟、井蛙学者、水獭，共 8 种。测试的 5 个计分维度（广度 / 深度 / 新奇耐受 / 异见耐受 / 远望）同时生成你的第一张认知地图：哪些区域亮着，哪些还是一片雾；结果页最后按你的动物盲区，给出为你定制的第一次探险。

完整设计方案见 `SPEC.md`（信息动物测试 · 完整方案 v1.0，中英双语）。

**架构**

- Cloudflare Pages 纯静态站，**没有后端、没有 Worker、没有任何网络请求**。
- 答题、计分、动物判定、地图生成、分享卡出图全部在本机浏览器完成。
- 语言（`infovore.locale`）、最近一次结果（`infovore.result`）、测量历史（`infovore.history`）、行动与探险进度（`infovore.done`）、探险感受（`infovore.notes`）、复测周期（`infovore.period`）只存 localStorage，不上传；结果页可一键清除。「你的茧只存在你自己的浏览器里」是这个产品的信任卖点，不是口号。
- 中英双语从第一天起：所有界面文案、题面、判词都在 `data.js` 里按 key 组织（zh / en 两套），计分表只有一份、与语言无关——切换语言只换文本，绝不换分。
- 计分有版本（`data.js` 的 `SCORING`，现为 v2，修订记录见 `SPEC.md` 文末）：每条修订逐项写明 from → to，旧计分表可原样重建；本机存的旧结果按自己的答案自动重算，结果页说明改了什么、原来是多少；迁徙报告在前后两次计分版本不同时注明。

**部署（Cloudflare Pages）**

1. 把本目录推入 GitHub 仓库，在 Cloudflare Pages 里连接该仓库。
2. 构建命令：**无**（留空）。构建输出目录：**根目录**（`.`）。
3. 推送即自动部署。`wrangler.toml` 已备好（`name = "infovore"`，`pages_build_output_dir = "."`），用 Wrangler 部署也可以：`npx wrangler pages deploy .`。
4. 正式域名 **infovore.orangely.xyz**：在 Pages 项目的 Custom domains 里添加；orangely.xyz 若在同一 Cloudflare 账号下，CNAME 会自动建好。分享链接、分享卡二维码、`og:url` / `og:image` / canonical 都写死这个域名（预览部署也指向正式站）。

**分享**

- 结果页首屏和页底各有「分享我的结果」：弹出分享卡大图（微信、小红书里长按即可保存），按环境给出「分享到…」「保存图片」「复制配文」；内置浏览器里只留长按保存与复制配文。
- 分享卡与迁徙卡底部印有「扫码测测」+ 域名 + 二维码。二维码指向 `?from=<动物>`：朋友打开后首页显示「你的朋友测出来是 X」，测完后结果页也会对照一句。
- 二维码矩阵预先生成在 `qr.js`，站点运行时零依赖；改域名后重跑 `npm i --no-save qrcode && node tools/make-qr.mjs > qr.js`。
- 链接预览图 `og.jpg`（1200×630）由 `tools/og.html` 渲染：`node tools/make-og.cjs`。

**预留的后端触发点（v1 不建，先写明）**

以下两件事真出现需求时，才照《此时，还有》gossip-service 的模式单开一个独立 Worker，静态站现拉现用，主站架构不动：

1. **真实稀有度统计**：现在的稀有度（9% / 18% / …）是文案占位数字，界面与分享卡上均标为「示意稀有度」。将来换成真实分布时，用一个极小的 Worker + KV 只收「我是哪只动物」的匿名计数，且必须用户可选、默认关。
2. **探险内容的时效性**：如果「今日一探」要与真实时事挂钩，再做一个内容聚合 Worker。

**文件布局**

| 文件 | 说明 |
|---|---|
| `index.html` | 单页入口：intro / quiz / teaser / result 四个视图 |
| `style.css` | 暖色编辑风，移动优先，系统字体，完全离线 |
| `data.js` | UI 文案（zh/en）、32 题（双语题面 + 逐项计分）、8 种动物（双语判词）；UMD 格式，浏览器与 Node 共用 |
| `scoring.js` | 计分、分数来源（逐题拆解）、动物判定、地图明暗、行动单拼装、断句——唯一实现，浏览器与 `test.mjs` 共用；UMD |
| `library.js` | 干预库：30 条行动 + 15 条探险（双语，带距离/形式/时长/完成标准/桥）；UMD |
| `map.js` | 群岛海图：五岛认知地图的 SVG 渲染与点亮动画；插画素材缺失时逐项退回矢量画法 |
| `art/map/` | 地图插画：海图底、五座岛、雾纹理、小旗（WebP；出图提示词见 `art/map/PROMPTS.md`） |
| `app.js` | 答题流程、结果页、探险与行动单、复测与迁徙报告、分享卡与迁徙卡、双语切换、localStorage |
| `INTERVENTIONS.md` | 干预库入库核对表（`node tools/library-report.mjs > INTERVENTIONS.md` 生成） |
| `qr.js` | 分享卡二维码矩阵（`tools/make-qr.mjs` 生成，勿手改） |
| `og.jpg` | 链接预览图（`tools/og.html` + `tools/make-og.cjs` 生成） |
| `privacy.html` | 隐私说明页（双语、纯静态，页脚链接）：零上传、零 Cookie、零统计，本地存什么、怎么删 |
| `favicon.svg` | 站点图标 |
| `test.mjs` | `node test.mjs`：直接测 `scoring.js`——题量/双语完整性、2000 组 Monte Carlo、井蛙学者定向答案组、行动单、地图点亮、断句、稀有度占位标注、分数来源拆解、计分版本与旧结果重算、文案与分数不矛盾 |
| `SPEC.md` | 设计方案原文（内容与计分的唯一事实来源） |
| `wrangler.toml` | Cloudflare Pages 配置 |

---

## English

**What infovore is**

infovore (info + -vore, as in carnivore / herbivore — an animal that feeds on information) is a small product that helps people see, and then break, their filter bubble. Its cold start is a test: 32 scenario questions (habits, never positions) that reveal which "information animal" you are — Deep-Sea Whale, Hummingbird, Owl, Fox, Ant, Migrant Bird, Frog Scholar, or Otter. The test's five scoring dimensions (Breadth / Depth / Novelty tolerance / Dissent tolerance / Reach) also generate your first cognitive map: which regions are lit, and which are still fog. The result ends with a first expedition tailored to your animal's blind spot.

The full design spec lives in `SPEC.md` (bilingual, v1.0).

**Architecture**

- A pure static site on Cloudflare Pages. **No backend, no Worker, no network calls at all.**
- Answering, scoring, animal assignment, map generation and share-card rendering all happen in the visitor's browser.
- Locale (`infovore.locale`), the last result (`infovore.result`), test history (`infovore.history`), action/expedition progress (`infovore.done`), expedition notes (`infovore.notes`) and the retest period (`infovore.period`) are stored only in localStorage, never uploaded; the result page can clear them all. "Your bubble lives only in your browser" is the product's trust promise, not a slogan.
- Bilingual from day one: all interface copy, questions and verdicts sit behind keys in `data.js` (zh / en); there is exactly one scoring table and it is locale-independent — switching language changes text only, never scores.
- Scoring is versioned (`SCORING` in `data.js`, now v2; revision log at the end of `SPEC.md`): every revision lists its edits as from → to, so older tables can be rebuilt exactly; saved results are re-scored from their own answers, with the change explained on the result page; the migration report notes when two tests used different versions.

**Deploy (Cloudflare Pages)**

1. Push this directory to a GitHub repo and connect it in Cloudflare Pages.
2. Build command: **none** (leave empty). Build output directory: **root** (`.`).
3. Every push auto-deploys. `wrangler.toml` is included (`name = "infovore"`, `pages_build_output_dir = "."`); Wrangler works too: `npx wrangler pages deploy .`

**Reserved backend triggers (not built in v1, documented in advance)**

Only when a real need appears, add a separate standalone Worker — the static site stays untouched:

1. **Real rarity statistics**: today's rarity figures (9% / 18% / …) are copy placeholders, labelled "illustrative rarity" in the UI and on the share card. Replacing them with a real distribution needs a tiny Worker + KV that receives nothing but an anonymous "which animal" count — opt-in only, off by default.
2. **Timely expedition content**: if a future "daily expedition" must hook into real current events, add a content-aggregation Worker then.

**File layout**

| File | What it is |
|---|---|
| `index.html` | Single-page entry: intro / quiz / teaser / result views |
| `style.css` | Warm editorial style, mobile-first, system fonts, fully offline |
| `data.js` | UI strings (zh/en), the 32 questions (bilingual text + per-option scoring), the 8 animals (bilingual verdicts); UMD, shared by browser and Node |
| `scoring.js` | Scoring, per-question score breakdown, animal assignment, map states, action-list assembly, sentence splitting — the single implementation, shared by the browser and `test.mjs`; UMD |
| `library.js` | Intervention library: 30 actions + 15 expeditions (bilingual, with distance/form/time/completion standard/bridge); UMD |
| `map.js` | Archipelago chart: SVG rendering and brighten animation of the five-island cognitive map; falls back to vector per missing art piece |
| `art/map/` | Map illustrations: sea chart, five islands, fog texture, flag (WebP; prompts in `art/map/PROMPTS.md`) |
| `app.js` | Quiz flow, result page, expedition & action list, retest & migration report, share and migration cards, language switching, localStorage |
| `INTERVENTIONS.md` | Intervention-library entry checklist (generated by `node tools/library-report.mjs > INTERVENTIONS.md`) |
| `favicon.svg` | Site icon |
| `test.mjs` | `node test.mjs`: tests `scoring.js` directly — structure/bilingual completeness, a 2000-run Monte Carlo, a targeted Frog Scholar set, action lists, map brightening, sentence splitting, rarity placeholder labelling, score breakdowns, scoring versions and re-scoring saved results, copy that must not contradict the scores |
| `SPEC.md` | The design spec, verbatim (single source of truth for content and scoring) |
| `wrangler.toml` | Cloudflare Pages config |

## 动物插画 / Animal illustrations

每只动物一张方形插画，由 MZ 制作，放入 repo 的 `art/` 目录，命名严格对应动物 key：
One square illustration per animal, made by MZ, placed in the repo's `art/` folder, named exactly by animal key:

`art/whale.webp` · `art/hummingbird.webp` · `art/owl.webp` · `art/fox.webp` · `art/ant.webp` · `art/migrant.webp` · `art/frog_scholar.webp` · `art/otter.webp`

规格 / Spec：WebP，正方形，当前为 1254×1254，主体居中、四边留白，背景安静（卡面文字区在插画之外，不压图）。PNG 原稿存放在 repo 之外，不作为运行时素材追踪。`art/curious-readers/` 下的四张陪伴场景图（刺猬、翠鸟、章鱼、小熊猫）同样只保留 WebP。
WebP, square, currently 1254×1254, subject centered with margins, quiet background (card text lives outside the illustration). PNG masters are archived outside the repo and are not tracked as runtime assets. The four companion scenes in `art/curious-readers/` (hedgehog, kingfisher, octopus, red panda) are likewise WebP only.

站点会自动在结果页与分享卡中加载对应插画；缺图时自动回退为排版占位，不报错、不用等齐 8 张。
The site loads each illustration automatically on the result page and the share card; missing art falls back to a typographic placeholder — no need to wait for all 8.

分享 / Sharing：结果页提供系统分享（移动端分享面板，带图带配文）、下载分享卡（1080×1350 PNG）、复制配文（中英双语模板，含动物名、稀有度、盲区与站点链接）三个动作。
The result page offers system share (mobile share sheet, image + caption), share-card download (1080×1350 PNG), and copy-caption (bilingual template with animal, rarity, blind spot, and site URL).

## 测后分析与行动单 / Post-test analysis & action list

结果页按用户自己的五维分数拼装（文案全文见 ANALYSIS.md）：每维按高/中/低档给一段解读，下面附「这个分数从哪来」——计入这一维的每道题、你的选择得了几分、算进了哪一维、哪几道是与别的维度二选一（不点名满分选项，免得成了复测的答案表；答案只在本机重算，不上传）；自动评出最强维与最弱维（并列时全部点名，措辞跟着真实的岛屿状态走）；再从干预库（`library.js`）按最低的两个维度抽 3 条「本周行动单」（全高时改为「守成单」），并配一次「本周探险」。行动与探险可打勾，只存本机（初始键为 `infovore.done`，清除后使用新的本地记录代号隔离旧标签页），打勾后地图上对应的岛会散开一圈雾、插上旗；每个测量日开始的七天为一周：已完成的干预本周保留勾选，下周不再抽取；未完成的延续，守成单每周可重新完成。第二次测量起，结果页顶部出现「迁徙报告」。
The result page assembles analysis from the user's own five scores (full copy in ANALYSIS.md): a per-dimension interpretation by band, each with a "Where this score comes from" panel — every question that counts toward the dimension, what the chosen option earned and where else it counted, and which questions trade this dimension against another (the full-marks option is not named, so it can't serve as an answer key for retests; recomputed locally from the saved answers, never uploaded); strongest/weakest verdicts (ties all named, wording follows the island's real state), and a 3-item weekly action list from the two lowest dimensions (a "keep it bright" list when all are high). Items come from the intervention library (`library.js`), together with one weekly expedition. Ticking an action or expedition — stored locally only, with a new record generation after clearing to isolate stale tabs — clears fog around the matching island and plants a flag; each seven-day window starts at the assessment: completed library items stay checked until the next week, unfinished items carry over, and keep tasks can be completed anew each week. From the second test on, a migration report opens the result page.
