# infovore · 测后分析与建议文案（草稿 v1）
# Post-Test Analysis & Advice Copy (Draft v1)

给 MZ 审的文案草稿，不是代码。逻辑：结果页按用户的五维分数自动拼装——每维按档位取一段解读（高 ≥65 / 中 45–64 / 低 <45，与地图的点亮阈值同一套），再从分数最低的两个维度各取行动，拼成「本周行动单」（最低维 2 条 + 次低维 1 条，共 3 条）。
Draft copy for MZ's review, not code. Logic: the result page assembles it from the user's five dimension scores — one interpretation per dimension by band (high ≥ 65 / mid 45–64 / low < 45, same thresholds as the map), plus actions drawn from the two lowest dimensions (2 from the lowest + 1 from the second-lowest = a 3-item weekly action list).

文案口径：解读说现象不贴标签；建议必须是「今天就能做的一次性小动作」，不写「多读书」「开阔视野」这类空话。每条行动带一个可核验的完成标准。
Tone: interpretations describe what is, without labeling the person; every action is a one-off small step doable today, with a checkable completion standard. No "read more books" filler.

> **2026-12-03 更新 / Update：** 行动已迁入干预库 `library.js`（每维 6 条，含原 2 条的入库版改写），本文件下方的「行动」与拼装规则为 v1 草稿存档；现行抽取规则：最低维 2 条 + 次低维 1 条，本轮之前完成的条目不再抽，某维抽完顺延到次弱维。逐条核对见 `INTERVENTIONS.md`。
> Actions now live in the intervention library `library.js` (6 per dimension, including entry-standard rewrites of the original 2). The actions and assembly rule below are the archived v1 draft; the live rule: 2 from the lowest + 1 from the second-lowest, items finished in an earlier round are not drawn again, and an exhausted dimension passes its slots to the next-weakest. Per-item review: `INTERVENTIONS.md`.

---

## 一、逐维解读 / Per-Dimension Interpretations

### 广度 breadth

- **高 ≥65**
  - ZH：你的食性很杂，主题、人群、媒介都跨得开。这是破茧最省力的底子——茧对你来说不是墙，是几扇还没推开的门。
  - EN: Your diet is genuinely varied — topics, people and media all span wide. That's the cheapest foundation for breaking out of a bubble: for you, the bubble isn't a wall, it's a few doors you haven't pushed open yet.
- **中 45–64**
  - ZH：你有几条固定的觅食路线，偶尔也会拐进小巷。广度不拖后腿，但你的地图上还有整片没去过的主题大陆。
  - EN: You have a few regular foraging routes, with occasional detours down side streets. Breadth isn't holding you back, but there are still whole topic continents on your map you've never visited.
- **低 <45**
  - ZH：你的信息世界很集中，几类内容占了绝大部分。这不是坏事——深耕需要集中——但代价是：你以为的「世界」其实只是你的那几条街。
  - EN: Your information world is concentrated — a few kinds of content take up most of it. That's not bad in itself; depth needs focus. But the cost is this: what you call "the world" is really just your few streets.
  - 行动 / Actions:
    1. ZH：这周关注一个你从没关注过的领域的账号，只看三天，三天后决定留不留。EN: This week, follow one account in a field you've never followed, read it for three days, then decide whether to keep it.
    2. ZH：打开你常去的平台，主动搜一个你从没搜过的词，翻完前 10 条结果。EN: Open the platform you use most, search a term you've never searched, and read through the first 10 results.

### 深度 depth

- **高 ≥65**
  - ZH：你肯花时间把一件事看到底：读完、查证、追到源头。这是全场最稀缺的能力，热闹带不走你。
  - EN: You're willing to see a thing through to the end — finish it, verify it, trace it to the source. That's the rarest ability in the room; hype can't carry you away.
- **中 45–64**
  - ZH：你会在感兴趣的东西上多停一会儿，但多数内容还是浅尝辄止。你的深度像潮水，来得看心情。
  - EN: You'll linger on things that interest you, but most content gets a taste and no more. Your depth comes and goes with the mood.
- **低 <45**
  - ZH：你吃信息像吃快餐：来得快、走得也快，很少停下来嚼。问题不一定是没耐心——是你很少给一样东西「值得停下」的机会。
  - EN: You eat information like fast food: in quickly, out quickly, rarely chewed. The problem may not be impatience — it's that you rarely give something the chance to be worth stopping for.
  - 行动 / Actions:
    1. ZH：从你的收藏夹里捞出存得最久的一篇，今天把它真读完，读完写一句话：它到底讲了什么。EN: Pull the oldest item from your saved list and actually finish it today; then write one sentence: what did it actually say?
    2. ZH：下次读到一个让你「原来如此」的结论，花 5 分钟查它的原始来源，看它到底从哪来。EN: Next time a conclusion makes you go "ah, so that's it," spend 5 minutes tracing it to its original source.

### 新奇耐受 novelty

- **高 ≥65**
  - ZH：陌生的东西吓不到你，你甚至有点喜欢被新东西撞一下。这是天生的破茧体质，别浪费它。
  - EN: The unfamiliar doesn't scare you — you even enjoy being bumped by something new. That's a born bubble-breaking constitution. Don't waste it.
- **中 45–64**
  - ZH：新东西你不排斥，有时会直接凑过去，有时要先找到一点熟悉的东西才肯靠近。你的好奇心常常需要一座桥。
  - EN: You don't reject new things: sometimes you go straight in, sometimes you need something familiar to hold on to first. Your curiosity often needs a bridge.
- **低 <45**
  - ZH：你的答案里，往陌生东西那边凑的时候不多。这不是封闭，是大脑在省电——但省电省久了，世界就只剩你家门口那一小圈。
  - EN: Your answers don't often lean toward the unfamiliar. That's not closed-mindedness — it's your brain saving energy. But save energy long enough, and the world shrinks to your own doorstep.
  - 行动 / Actions:
    1. ZH：今天点开一个你平时绝不会点的题材，看满 5 分钟再决定走不走。EN: Today, open one topic you'd normally never tap, and give it a full 5 minutes before deciding to leave.
    2. ZH：去一个和你行业完全无关的讲座或展览，哪怕只待 20 分钟。EN: Go to a talk or exhibition totally unrelated to your field, even if you only stay 20 minutes.

### 异见耐受 dissent

> **2026-12-10 修订 / Revision：** 同日也改了另外几维里同类的句子（原则：档位文案说这一维的整体情形，不把某一道题的某个选项当成所有人的事实，不用答案能推翻的绝对说法）——新奇耐受低档「本能反应是划走」是 1C 的原话，中档改为「有时直接凑过去，有时要先找到熟悉的东西」；深度低档的「快、广」会对广度也低的人说错；远望中档「远方的普通人你很少想起」会被 25B（小历史：普通人的吃穿住行）推翻，低档的「基本就是」「根本没有入口」改为「多半」「很少」。
> The same day, similar lines in other dimensions were revised under one rule — band copy describes the dimension as a whole, never restates one option as a fact about everyone, and avoids absolutes an answer can refute: low novelty ("instinct is to swipe past" = option 1C), mid novelty, low depth ("broad" claimed breadth), mid reach (refuted by 25B), low reach ("no door at all").
>
> 异见耐受这一维：中、低两档改写。旧文案「看是为了找漏洞」「基本不看，或者看了就关」其实是第 2 题 B、C 两个选项的原话，而分数来自 10 道题——邀请测试里有人选了 2A（读完、想想它哪里有道理），却被告知「基本不看」。新文案只说这一维的整体情形，具体是哪几道题拉低了分数，由结果页每一维下的「这个分数从哪来」逐题列出。高档不变。
> The mid and low lines were rewritten. The old lines ("mostly to find their holes", "you mostly don't read — or close at once") restated options 2B and 2C, while the score comes from 10 questions; an invite tester who picked 2A was told they "mostly don't read" dissent. The new lines describe the dimension as a whole; the result page's per-dimension "Where this score comes from" lists the exact questions. High band unchanged.

- **高 ≥65**
  - ZH：你能把反对自己的话听完，而且听得进去。这不是没立场，是立场经得起风——全场最难得的一种耐受。
  - EN: You can hear out the people who disagree with you — and actually take it in. That's not having no position; it's a position that can stand wind. The rarest tolerance in the room.
- **中 45–64**
  - ZH：反对的声音你能看，有时也听得进去，但还不是习惯：有些场景你让另一边进来了，有些没有。你的耳朵开着，门还半掩着。
  - EN: You can read dissenting voices, and sometimes take them in — but it isn't a habit yet: in some situations you let the other side in, in others you don't. Your ears are open, the door only half so.
- **低 <45**
  - ZH：你的答案里，让另一边进来的时候不多：反对的声音也许读得到，却很少走进你的判断。未必是在保护心情——也可能你更信自己查证过的东西。但茧最厚的地方，往往就是这里。
  - EN: Your answers don't often let the other side in: opposing voices may reach you, but they rarely make it into your judgement. It may not be about protecting your mood — you may simply trust what you've checked yourself more. But the thickest part of the bubble is usually right here.
  - 行动 / Actions:
    1. ZH：找一篇你反对的文章，只做一件事：把它的核心论点复述到支持它的人会点头说「对，就是这个意思」为止。EN: Find an article you disagree with and do one thing only: restate its core argument until a supporter would nod and say "yes, that's exactly it."
    2. ZH：这周在一个你不同意的群里，先不发言，只看三天，记下群里说得最有道理的一句话。EN: This week, in a group where you disagree, say nothing for three days — just watch, and write down the single most reasonable sentence anyone says there.

### 远望 reach

- **高 ≥65**
  - ZH：你的关心半径很大：远方、过去、未来、陌生人，都在你的视野里。这是候鸟和深海鲸的共同点——世界对你来说是真的很大。
  - EN: Your radius of concern is wide: faraway places, the past, the future, strangers — all in view. That's what migrant birds and deep-sea whales share: the world is genuinely big to you.
- **中 45–64**
  - ZH：远方你看得见，但还不是常态：地理上的远、时间上的远、和你不一样的人，你只走到了其中一部分。你的关心已经出了门，还没走远。
  - EN: You can see the faraway, but not as a habit yet: of the three kinds of distance — places, times, and people unlike you — you've gone only part of the way. Your concern has left the house; it hasn't gone far.
- **低 <45**
  - ZH：你的信息世界多半落在身边这一圈：本地、熟人、今天。不是你不关心远方，是远方在你的信息流里很少有入口。
  - EN: Your information world mostly sits in the circle around you: local, familiar, today. It's not that you don't care about the faraway — it's that the faraway rarely has a door into your feed.
  - 行动 / Actions:
    1. ZH：关注一个外国城市的本地媒体账号，只看三天，看看那里的人今天在为什么事烦恼。EN: Follow a local news account from a foreign city for three days, and see what people there are worrying about today.
    2. ZH：找一个职业离你很远的人（渔民、法医、夜班司机都行），看一篇讲他一天的文章或视频。EN: Find one article or video about a day in the life of someone whose job is far from yours — a fisher, a forensic examiner, a night-shift driver.


---

## 二、最强维 / 最弱维 专属评语 / Strongest & Weakest Dimension Verdicts

结果页自动挑出分数最高维与最低维，各给一段。并列时全部点名（「你的深度、远望并列全场最亮（都是 70 分）」），英文同步改用复数；五维同分时只给一句「五个维度同分」。措辞跟着这一维的真实岛屿状态走，不说分数不支持的话〔2026-12-11 修订：原先并列时只取先达到者；最弱维即使已半亮、甚至五维全亮，也一律说「地图上雾最浓的地方」；最强维即使还在雾里，也一律说「你已经有了一块高地」〕。完整文案在 `data.js` 的 `ANALYSIS.templates`，由 `scoring.extremeLines` 选用；低档水獭的最强维另用 `LOW_OTTER.strongest`（「相对较高」）。`test.mjs` 在 9⁵ 组分数上逐条核对。

The page picks the highest- and lowest-scoring dimensions. Ties are all named (plural in English); if all five tie, a single "all five score the same" line replaces both. Wording follows the island's real state (revised 2026-12-11: ties used to name only the first dimension; the weakest was always "the foggiest part of the map" even when half-lit or lit, and the strongest always "high ground" even in fog).

- **最强维 / Strongest**（以单数为例 / singular shown）:
  - 点亮（≥ 65）/ lit — ZH：「你的 {维度名} 是全场最亮的一盏灯（{分数} 分）。这是你的底气——破茧不是从零开始，你已经有了一块高地。」EN: "Your {dimension} is the brightest light in the room ({score}). That's your strong ground — breaking out doesn't start from zero; you already hold high ground."
  - 半亮（45–64）/ half-lit — ZH：「你的 {维度名} 是你地图上最亮的一处（{分数} 分）：已经半亮，还没点亮。离点亮线最近的地方，是最省力的起点。」EN: "Your {dimension} is the brightest spot on your map ({score}): half-lit, not yet lit. The place closest to the line is the easiest place to start."
  - 雾（< 45）/ fog — ZH：「你的 {维度名} 是你地图上相对最亮的一处（{分数} 分），虽然还在雾里。破茧不必从零开始：这就是你现成的起点。」EN: "Your {dimension} is the relatively brightest spot on your map ({score}), though still in fog. Breaking out needn't start from zero: this is the start you already have."
- **最弱维 / Weakest**（以单数为例 / singular shown）:
  - 雾（< 45）/ fog — ZH：「你的 {维度名} 是最薄的一处（{分数} 分）。这不是你的短板，是你的下一个入口——地图上雾最浓的地方，往往就是最好玩的地方。」EN: "Your {dimension} is the thinnest spot ({score}). That's not a weakness — it's your next entrance. The foggiest part of the map is usually where the fun is."
  - 半亮（45–64）/ half-lit — ZH：「你的 {维度名} 是最薄的一处（{分数} 分），不过已经半亮——你的地图上没有雾。这不是你的短板，是你的下一个入口：最暗的地方，往往藏着最多还没看过的东西。」EN: "Your {dimension} is the thinnest spot ({score}), though already half-lit — there's no fog on your map. That's not a weakness — it's your next entrance: the dimmest part of a map usually hides the most you haven't seen."
  - 点亮（五维全亮）/ lit (all five lit) — ZH：「你的 {维度名} 是五座岛里最暗的一处（{分数} 分），但也已经点亮。这里不缺入口，缺的是保持：别让它慢慢暗回去。」EN: "Your {dimension} is the dimmest of your five ({score}), but lit too. It doesn't need an entrance; it needs keeping — don't let it slowly dim."

---

## 三、行动单拼装规则 / How the Action List Assembles

1. 取分数最低的两个维度：最低维取其 2 条行动，次低维取其第 1 条行动，共 3 条。
   Take the two lowest dimensions: 2 actions from the lowest, 1 from the second-lowest — 3 actions total.
2. 若最低维分数 ≥ 65（五维全高，罕见）：行动单改为「守成单」——高档位里各取 1 条「保持」提示（见第四节），文案开头改为「你的五维都很亮，行动单是用来守住这片亮的。」
   If even the lowest dimension is ≥ 65 (rare, all bright): the list becomes a "keep it bright" list using the keep-notes in Section 4.
3. 行动单不随动物变，只随分数变——同一只水獭，低在异见和低在远望，拿到的是两张不同的单。这是本模块存在的意义。
   The list follows the scores, not the animal — two Otters, one low on dissent and one low on reach, get two different lists. That's the point of this module.
4. 每条行动在页面上可打勾「做完了」，勾选只存本机（localStorage `infovore.actions`），不上传。打勾后对应地图区域亮一点点——行动与地图长大挂钩。
   Each action can be ticked "done" on the page; ticks live locally only (`infovore.actions`). Ticking one brightens the matching map region slightly — actions feed the map.

---

## 四、高档位的「保持」提示 / Keep-Notes for High Bands

- **广度高：** ZH：别让算法替你收窄——每月手动加一个「不一样的声音」。EN: Don't let the algorithm narrow you — add one "different voice" by hand every month.
- **深度高：** ZH：深是你的护城河，但记得定期浮上来透口气，看看水面变了什么。EN: Depth is your moat — but surface regularly to see what changed up top.
- **新奇高：** ZH：新奇是你的燃料，记得留一点给「旧东西的新看法」。EN: Novelty is your fuel — save some of it for new views of old things.
- **异见高：** ZH：听得进反对意见的人，最容易被「什么都懂一点」绊住——定期为一个立场站一次队。EN: People who hear dissent well get tripped by "knowing a little of everything" — take a stand on something, on a schedule.
- **远望高：** ZH：远方看得清的人，最容易忘了低头——每月留一天给身边和本地。EN: People who see far clearly forget to look down — keep one day a month for the nearby and the local.

---

## 五、落地清单（代码侧）/ Implementation Notes

- 文案走 key：`analysis.<dim>.high|mid|low`、`analysis.action.<dim>.<1|2>`、`ANALYSIS.templates.strongest|weakest.<lit|half|fog>.<one|many>`、`ANALYSIS.templates.even`、`analysis.keep.<dim>`；计分与判定逻辑不动，行动单由现有 5 维分数直接生成，不加新题。
- 结果页新增一节「你的分析」+ 一节「本周行动单（3 条）」；行动单与分享卡无关，不上卡面（卡面保持动物 + 判词 + 盲区）。
- 待 MZ 审：逐维解读的语气（现在偏温和直接）、行动的难度（现在都控制在 5–20 分钟内）、「守成单」是否需要。

*草稿 v1 · 2026-11-23 · 待审后进代码*
