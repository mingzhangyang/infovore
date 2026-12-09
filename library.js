/* infovore — library.js
 * The intervention library (METHODOLOGY §4): actions and expeditions,
 * each filed by dimension × distance × form, each written to the entry
 * criteria — one sitting (actions ≤ 20 min, expeditions ≤ 10 min), a
 * completion standard the user can judge alone, a stated distance, and a
 * "bridge" for anything two steps away. No stance is pushed anywhere.
 *
 * Expeditions carry no external links on purpose (decision 2026-12-03):
 * each gives a search recipe for evergreen material instead, so nothing
 * rots. Concrete links can replace a recipe later, item by item.
 *
 * Item ids are stable and stored in the user's browser — never renumber.
 * `legacy` marks the two v1 actions per dimension (index 0/1 in the old
 * list) so earlier check-offs carry over.
 */
(function (root, factory) {
  var lib = factory();
  if (typeof module !== "undefined" && module.exports) { module.exports = lib; }
  root.INFOVORE_LIBRARY = lib;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var FORMS = ["read", "watch", "listen", "talk", "do"];

  var ACTIONS = {
    breadth: [
      { id: "a:breadth:1", legacy: 0, step: 1, form: "read", minutes: 15,
        zh: "找一个你从没关注过的领域的账号，现在就把它最近的 10 条内容翻完，翻完再决定关不关注。",
        en: "Find an account in a field you've never followed and read its latest 10 posts right now; then decide whether to follow it.",
        done: { zh: "翻完 10 条并做出决定——关注或不关注都算完成。", en: "You've read all 10 and decided — following or not both count." } },
      { id: "a:breadth:2", legacy: 1, step: 1, form: "do", minutes: 10,
        zh: "打开你最常用的平台，主动搜一个你从没搜过的词，翻完前 10 条结果。",
        en: "Open the platform you use most, search a term you've never searched, and read through the first 10 results.",
        done: { zh: "翻完 10 条，记下一件你之前完全不知道的事。", en: "You've read the 10 and noted one thing you didn't know before." } },
      { id: "a:breadth:3", step: 1, form: "read", minutes: 15,
        zh: "在你常看的主题里找一篇「顺带提到了另一个领域」的文章，顺着那个领域再读一篇。",
        en: "In a topic you already read, find a piece that mentions another field in passing — then follow that field for one more article.",
        done: { zh: "读完第二篇，能说出两个领域之间的一个连接点。", en: "You've finished the second piece and can name one link between the two fields." } },
      { id: "a:breadth:4", step: 1, form: "do", minutes: 10,
        zh: "去书店或电子书平台一个你从没逛过的分类，翻 3 本书的目录。",
        en: "Visit a bookshop or e-book category you've never browsed and skim the contents pages of 3 books.",
        done: { zh: "写下 3 个书名，圈出最想读的一本。", en: "You've written down 3 titles and circled the one you'd most like to read." } },
      { id: "a:breadth:5", step: 2, form: "listen", minutes: 20,
        zh: "听一期和你的工作、爱好都不沾边的播客（园艺、航海、古钱币都行），听满 20 分钟。",
        en: "Listen to a podcast episode unrelated to both your work and your hobbies — gardening, sailing, old coins — for a full 20 minutes.",
        bridge: { zh: "从一个和日常有一点交集的入口进：爱做饭就从「香料贸易史」进，爱跑步就从「马拉松的起源」进。", en: "Enter through something that touches your day: if you cook, start with the history of the spice trade; if you run, with the origins of the marathon." },
        done: { zh: "听满 20 分钟，写一句最让你意外的内容。", en: "You've listened 20 minutes and written one sentence on what surprised you most." } },
      { id: "a:breadth:6", step: 2, form: "talk", minutes: 15,
        zh: "问一个熟人：「你最近在看什么我肯定不会看的东西？」然后照对方说的看一条。",
        en: "Ask someone you know: \"What are you into lately that I'd never look at?\" Then look at one thing they name.",
        bridge: { zh: "人是桥——话题陌生，但推荐它的人你熟。", en: "The person is the bridge — the topic is strange, but you know who's recommending it." },
        done: { zh: "看完一条，并回对方一句感想。", en: "You've looked at one and sent them a line about it." } }
    ],
    depth: [
      { id: "a:depth:1", legacy: 0, step: 1, form: "read", minutes: 20,
        zh: "从你的收藏夹里捞出存得最久的一篇，今天把它真读完，读完写一句话：它到底讲了什么。",
        en: "Pull the oldest item from your saved list and actually finish it today; then write one sentence: what did it actually say?",
        done: { zh: "读完全文，写下那一句话。", en: "You've read it to the end and written that sentence." } },
      { id: "a:depth:2", legacy: 1, step: 1, form: "read", minutes: 5,
        zh: "下次读到一个让你「原来如此」的结论，花 5 分钟查它的原始来源，看它到底从哪来。",
        en: "Next time a conclusion makes you go \"ah, so that's it,\" spend 5 minutes tracing it to its original source.",
        done: { zh: "找到原始来源（或确认找不到），写下它和转述有什么不同。", en: "You've found the original (or confirmed you can't) and noted how it differs from the retelling." } },
      { id: "a:depth:3", step: 1, form: "read", minutes: 15,
        zh: "挑今天看到的一条短消息，找一篇讲同一件事的长报道读完。",
        en: "Take one short news item you saw today and read a long-form report on the same story.",
        done: { zh: "读完长文，写下短消息漏掉的一个细节。", en: "You've finished it and written down one detail the short item left out." } },
      { id: "a:depth:4", step: 1, form: "do", minutes: 20,
        zh: "在你最熟的主题里，写 5 行字向外行解释一个核心概念——写不下去的地方，就是该去查的地方。",
        en: "In the topic you know best, write 5 lines explaining one core idea to an outsider — wherever you get stuck is where to look things up.",
        done: { zh: "写满 5 行，并标出至少一处你不确定的地方。", en: "You've written 5 lines and marked at least one point you're unsure of." } },
      { id: "a:depth:5", step: 2, form: "watch", minutes: 20,
        zh: "找一个你感兴趣主题的完整讲座或讲解视频（20 分钟左右），不倍速、不跳过，看完。",
        en: "Find a full lecture or explainer (about 20 minutes) on a topic you like, and watch it through — no speed-up, no skipping.",
        bridge: { zh: "主题就选你常刷短视频的那一个——从短到长，题材不变。", en: "Pick the topic you already watch in short clips — same subject, just longer." },
        done: { zh: "看完，写下一个短视频里从没讲到的点。", en: "You've watched it and written one point the short clips never covered." } },
      { id: "a:depth:6", step: 2, form: "read", minutes: 20,
        zh: "读一节教科书或综述的第一节（不是新闻，不是评论），主题选你最近转发过的话题背后的基础概念。",
        en: "Read the first section of a textbook chapter or review article — not news, not opinion — on the basic idea behind something you shared recently.",
        bridge: { zh: "从你已经在乎的话题往下挖一层：先有「为什么吵」，再看「它到底是什么」。", en: "Dig one layer under a topic you already care about: you know why people argue about it — now see what it actually is." },
        done: { zh: "读完一节，用一句话写出这个概念的定义。", en: "You've read the section and written the idea's definition in one sentence." } }
    ],
    novelty: [
      { id: "a:novelty:1", legacy: 0, step: 1, form: "watch", minutes: 5,
        zh: "今天点开一个你平时绝不会点的题材，看满 5 分钟再决定走不走。",
        en: "Today, open one topic you'd normally never tap, and give it a full 5 minutes before deciding to leave.",
        done: { zh: "看满 5 分钟后做决定——走也算完成。", en: "You gave it 5 minutes and decided — leaving counts too." } },
      { id: "a:novelty:2", legacy: 1, step: 2, form: "do", minutes: 20,
        zh: "去一个和你行业完全无关的讲座或展览，哪怕只待 20 分钟。",
        en: "Go to a talk or exhibition totally unrelated to your field, even if you only stay 20 minutes.",
        bridge: { zh: "选一个和你有一个交集的场合：喜欢摄影就去看建筑展，喜欢做饭就去听植物学讲座。", en: "Pick one with a single point of contact: if you like photography, an architecture show; if you cook, a botany talk." },
        done: { zh: "待满 20 分钟，记下一件你在别处不会看到的东西。", en: "You stayed 20 minutes and noted one thing you wouldn't have seen elsewhere." } },
      { id: "a:novelty:3", step: 1, form: "do", minutes: 15,
        zh: "换一个媒介：平时看视频的，今天读一篇长文；平时读文字的，今天听一段播客。",
        en: "Switch medium: if you usually watch, read a long article today; if you usually read, listen to a podcast segment.",
        done: { zh: "用新媒介完整吃完一条内容。", en: "You've finished one piece in the other medium." } },
      { id: "a:novelty:4", step: 1, form: "read", minutes: 10,
        zh: "在维基百科或百科网站点「随机条目」，连点 5 次，挑一条读完。",
        en: "Hit \"random article\" on Wikipedia or another encyclopedia five times, and read one of them through.",
        done: { zh: "读完一条，写下它和你生活的一个关联。", en: "You've read one and written down one way it connects to your life." } },
      { id: "a:novelty:5", step: 1, form: "listen", minutes: 15,
        zh: "听一种你从没主动听过的音乐类型，或一个陌生语言的电台，听满 15 分钟。",
        en: "Listen to a music genre you've never chosen, or a radio station in an unfamiliar language, for 15 minutes.",
        done: { zh: "听满 15 分钟，写下一个形容它的词。", en: "You've listened 15 minutes and written one word that describes it." } },
      { id: "a:novelty:6", step: 2, form: "talk", minutes: 15,
        zh: "问一个比你大或小十岁以上的人最近迷上了什么，请对方讲给你听 10 分钟。",
        en: "Ask someone at least ten years older or younger than you what they're hooked on lately, and let them explain it for 10 minutes.",
        bridge: { zh: "人是你认识的，东西是陌生的——熟人替你把门打开。", en: "You know the person; the thing is new — they hold the door open." },
        done: { zh: "听完，能说出它好玩在哪。", en: "You've listened and can say what makes it fun." } }
    ],
    dissent: [
      { id: "a:dissent:1", legacy: 0, step: 1, form: "read", minutes: 20,
        zh: "找一篇你反对的文章，只做一件事：把它的核心论点复述到支持它的人会点头说「对，就是这个意思」为止。",
        en: "Find an article you disagree with and do one thing only: restate its core argument until a supporter would nod and say \"yes, that's exactly it.\"",
        done: { zh: "写出 3 句复述，自问支持者会不会点头。", en: "You've written a 3-sentence restatement and asked yourself whether a supporter would nod." } },
      { id: "a:dissent:2", legacy: 1, step: 2, form: "read", minutes: 15,
        zh: "去一个你不同意的群或评论区，只看不发言 15 分钟，记下说得最有道理的一句话。",
        en: "Spend 15 minutes in a group or comment thread you disagree with — reading only, not posting — and write down the single most reasonable sentence there.",
        bridge: { zh: "先选只在一个点上和你分歧的社区，不选立场完全对立的。", en: "Start with a community that differs from you on one point, not one that opposes you on everything." },
        done: { zh: "记下那一句话。", en: "You've written that sentence down." } },
      { id: "a:dissent:3", step: 1, form: "read", minutes: 15,
        zh: "把你最近转发或点赞的一条观点，搜一下「反驳」「批评」，读最认真的一篇。",
        en: "Take a view you recently shared or liked, search for criticism or rebuttals of it, and read the most careful one.",
        done: { zh: "读完，写下它说中了你没想到的一点（没有就写「没有」）。", en: "You've read it and written one point it made that you hadn't considered (or \"none\")." } },
      { id: "a:dissent:4", step: 1, form: "do", minutes: 10,
        zh: "写下你对一个问题的看法，再写下：「什么证据会让我改变想法？」",
        en: "Write down your view on one question, then write: \"What evidence would change my mind?\"",
        done: { zh: "写出至少一条具体的证据。", en: "You've written at least one specific piece of evidence." } },
      { id: "a:dissent:5", step: 2, form: "talk", minutes: 20,
        zh: "和一个立场不同的熟人聊 10 分钟：只提问、不反驳，最后复述对方的观点，请对方确认。",
        en: "Talk for 10 minutes with someone you know who sees it differently: ask, don't argue, then restate their view and ask if you got it right.",
        bridge: { zh: "选关系好的人、选不那么烫的话题——先练「听完」，不练「说服」。", en: "Pick someone you get on with and a topic that isn't too hot — practise hearing out, not persuading." },
        done: { zh: "对方确认「对，就是这个意思」。", en: "They confirm: \"yes, that's what I mean.\"" } },
      { id: "a:dissent:6", step: 1, form: "watch", minutes: 15,
        zh: "看一场辩论或对谈视频，专门盯着你不同意的那一方，记下这一方最强的一个论点。",
        en: "Watch a debate or conversation and follow only the side you disagree with; note their strongest argument.",
        done: { zh: "写下这个论点。", en: "You've written that argument down." } }
    ],
    reach: [
      { id: "a:reach:1", legacy: 0, step: 2, form: "read", minutes: 15,
        zh: "找一个外国城市的本地媒体，读它今天的前 5 条新闻，看看那里的人在为什么事烦恼。",
        en: "Find a local news outlet in a foreign city and read its top 5 stories today — see what people there are worrying about.",
        bridge: { zh: "选一个你吃过它的菜、看过它的电影或去过的城市。", en: "Pick a city whose food, films or streets you already know a little." },
        done: { zh: "说出一件当地人今天在烦的事。", en: "You can name one thing people there are worried about today." } },
      { id: "a:reach:2", legacy: 1, step: 1, form: "read", minutes: 15,
        zh: "找一个职业离你很远的人（渔民、法医、夜班司机都行），看一篇讲这个人一天的文章或视频。",
        en: "Find one article or video about a day in the life of someone whose job is far from yours — a fisher, a forensic examiner, a night-shift driver.",
        done: { zh: "说出这个人一天里最让你意外的一件事。", en: "You can name the one thing in their day that surprised you most." } },
      { id: "a:reach:3", step: 1, form: "read", minutes: 15,
        zh: "读一篇讲 50 年前你所在城市日常生活的文章，或翻一组老照片。",
        en: "Read a piece about everyday life in your city 50 years ago, or browse a set of old photos of it.",
        done: { zh: "找出一样今天已经消失的东西。", en: "You've found one thing that has since disappeared." } },
      { id: "a:reach:4", step: 1, form: "do", minutes: 10,
        zh: "查一样你今天吃的、穿的或用的东西：它是在哪里、由谁做出来的？",
        en: "Look up one thing you ate, wore or used today: where was it made, and by whom?",
        done: { zh: "写下它的产地和一个生产环节。", en: "You've written down where it's from and one step in making it." } },
      { id: "a:reach:5", step: 2, form: "watch", minutes: 20,
        zh: "看一段冷门地区导演拍的普通人生活短片或纪录片片段——不是新闻。",
        en: "Watch a short film or documentary excerpt about ordinary life, by a filmmaker from a less-covered part of the world — not news.",
        bridge: { zh: "从你熟悉的题材进（家庭、上学、工作）：换地方，不换题材。", en: "Enter through a familiar subject — family, school, work: change the place, not the theme." },
        done: { zh: "看完，写下一个和你生活一样的细节。", en: "You've watched it and written one detail that's the same as in your life." } },
      { id: "a:reach:6", step: 2, form: "read", minutes: 15,
        zh: "读一篇关于未来 30 年某个日常变化的长期展望（人口、气候、职业都行），想想它落到你身边会是什么样。",
        en: "Read a long-range outlook on how something ordinary may change over 30 years — population, climate, work — and picture it arriving where you live.",
        bridge: { zh: "选和你自己的行业或城市有关的那一篇。", en: "Choose one about your own industry or city." },
        done: { zh: "写一句「到那时，我身边会……」。", en: "You've written one sentence: \"By then, around me…\"" } }
    ]
  };

  /* Expeditions: one step away, read or watch, ≤ 10 minutes. */
  var EXPEDITIONS = {
    breadth: [
      { id: "x:breadth:1", step: 1, form: "read", minutes: 10,
        title: { zh: "一个陌生行业的「行话词典」", en: "A strange industry's jargon" },
        how: { zh: "搜「<一个你完全不了解的行业> 行话」或「<行业> 术语 入门」，例如「航运 行话」「酿酒 术语」，挑一篇入门向的读。", en: "Search \"<an industry you know nothing about> jargon explained\" — shipping, brewing, theatre lighting — and read a beginner-level piece." },
        why: { zh: "你的主题大陆还不多，行话是进入一个领域最便宜的门票。", en: "You range across few topic continents; jargon is the cheapest ticket into a new one." },
        bridge: { zh: "词是你每天都在用的东西——从听过但不懂的词进。", en: "Words are something you use every day — start from words you've heard but never understood." },
        done: { zh: "学会 3 个词，各用一句话解释。", en: "You've learned 3 terms and can explain each in a sentence." } },
      { id: "x:breadth:2", step: 1, form: "read", minutes: 10,
        title: { zh: "手边一样东西的来历", en: "The history of something on your desk" },
        how: { zh: "搜「<你桌上任意一样东西> 的历史」，比如「回形针的历史」「拉链 发明」。", en: "Search \"history of the <anything on your desk>\" — the paper clip, the zip, the pencil." },
        why: { zh: "新主题从手边长出来，最不费力。", en: "A new topic that grows out of what's at hand costs the least effort." },
        bridge: { zh: "物件你熟，它的历史是新的。", en: "You know the object; its history is new." },
        done: { zh: "说出它诞生的年代和一个转折。", en: "You can name when it appeared and one turning point." } },
      { id: "x:breadth:3", step: 1, form: "watch", minutes: 10,
        title: { zh: "一项冷门运动的规则", en: "The rules of an unfamiliar sport" },
        how: { zh: "在视频平台搜「<冷门运动> 规则 讲解」，比如「板球 规则」「冰壶 规则」「卡巴迪」。", en: "Search a video site for \"<sport> rules explained\" — cricket, curling, kabaddi." },
        why: { zh: "规则讲解短、结构清楚，适合低成本开一片新大陆。", en: "Rules explainers are short and well structured — a low-cost way to open a new continent." },
        bridge: { zh: "你懂至少一种运动的「得分—犯规—输赢」，这副骨架是通用的。", en: "You know at least one sport's scoring–fouls–winning skeleton; it carries over." },
        done: { zh: "能说出怎样算赢。", en: "You can say how a side wins." } }
    ],
    depth: [
      { id: "x:depth:1", step: 1, form: "read", minutes: 8,
        title: { zh: "一个常用词的词源", en: "The origin of a word you use" },
        how: { zh: "选一个你今天说过的专业词或流行词，搜「<词> 词源」或「<词> 最早的意思」。", en: "Pick a technical or trendy word you used today and search \"etymology of <word>\"." },
        why: { zh: "你的亮处偏浅，词源是在熟地上往下挖的最短竖井。", en: "Your lit areas are shallow; an etymology is the shortest shaft down from familiar ground." },
        bridge: { zh: "就在你已经点亮的地方往下挖，不用去别处。", en: "Dig right where you're already lit — no need to go anywhere else." },
        done: { zh: "说出它最早的意思和现在有什么不同。", en: "You can say how its first meaning differs from today's." } },
      { id: "x:depth:2", step: 1, form: "read", minutes: 10,
        title: { zh: "一条新闻里那个数字的出处", en: "Where a headline number comes from" },
        how: { zh: "挑今天一条带数字的新闻，搜数字对应的原始报告或统计公报（「<机构> 报告 原文」），读它的摘要。", en: "Take a news item with a number in it, search for the original report or statistical release behind it (\"<organisation> report\"), and read its summary." },
        why: { zh: "深度就是把一条消息追到底的能力，从一个数字练起最简单。", en: "Depth is the habit of following a claim to the bottom; a single number is the easiest place to practise." },
        bridge: { zh: "新闻是你本来就在看的，只是往源头多走一步。", en: "You already read the news — this is one step further upstream." },
        done: { zh: "找到原文摘要，核对数字是否一致。", en: "You've found the summary and checked whether the number matches." } },
      { id: "x:depth:3", step: 1, form: "watch", minutes: 10,
        title: { zh: "一个说不清的概念，看一次完整讲解", en: "One fuzzy concept, explained properly" },
        how: { zh: "在你最常刷的主题里，选一个反复出现但你说不清的概念，搜「<概念> 讲解」，挑一个 10 分钟左右、带图示的视频，不倍速看完。", en: "In the topic you scroll most, pick a concept that keeps coming up but you can't explain; search \"<concept> explained\" and watch a ~10-minute illustrated video at normal speed." },
        why: { zh: "常见却说不清的概念，就是你地图上「亮而不细」的地方。", en: "A familiar concept you can't explain is exactly where your map is bright but not detailed." },
        bridge: { zh: "主题是你天天在看的，只是换成完整版。", en: "Same subject you see daily — just the full version." },
        done: { zh: "不看视频，用三句话讲给别人听。", en: "Without the video, you can explain it to someone in three sentences." } }
    ],
    novelty: [
      { id: "x:novelty:1", step: 1, form: "watch", minutes: 5,
        title: { zh: "一种没听过的表演艺术", en: "A performance art you've never heard of" },
        how: { zh: "搜一种你没看过的传统表演，比如「呼麦」「皮影戏」「弗拉门戈」，看一段 5 分钟以内的现场。", en: "Search for a traditional performance you've never seen — throat singing, shadow puppetry, flamenco — and watch under 5 minutes of it live." },
        why: { zh: "你对陌生内容的第一反应是划走；5 分钟、只看不评，是最轻的一次撞击。", en: "Your first reflex with the unfamiliar is to swipe away; five minutes of watching without judging is the gentlest collision." },
        bridge: { zh: "音乐和身体动作是谁都能直接感受的，不需要先懂。", en: "Music and movement can be felt directly — no background needed." },
        done: { zh: "看完一段，说出最让你意外的一点。", en: "You've watched one and can name what surprised you most." } },
      { id: "x:novelty:2", step: 1, form: "read", minutes: 10,
        title: { zh: "一门离你最远的学科，外行版", en: "The field furthest from you, for outsiders" },
        how: { zh: "搜「<离你最远的学科> 通俗」「<学科> 给外行的」，比如「拓扑学 通俗」「真菌学 入门」。", en: "Search \"<the field furthest from yours> for non-specialists\" — topology, mycology, phonetics." },
        why: { zh: "写给外行的东西把门槛降到最低，正适合给新奇耐受热身。", en: "Writing for outsiders lowers the bar as far as it goes — the right warm-up for novelty." },
        bridge: { zh: "好的科普总从日常现象讲起，那个现象就是你的桥。", en: "Good popular writing starts from an everyday phenomenon — that phenomenon is your bridge." },
        done: { zh: "说出一个你之前不知道的事实。", en: "You can state one fact you didn't know before." } },
      { id: "x:novelty:3", step: 1, form: "watch", minutes: 10,
        title: { zh: "一道没吃过的家常菜", en: "A home dish you've never eaten" },
        how: { zh: "搜「<你没吃过的国家或地区> 家常菜 做法」，看一道菜从头做到尾。", en: "Search \"<a country or region whose food you've never had> home cooking\" and watch one dish made start to finish." },
        why: { zh: "陌生文化最近的一扇门，往往在厨房。", en: "The nearest door into an unfamiliar culture is usually the kitchen." },
        bridge: { zh: "吃是每个人的共同经验。", en: "Eating is everyone's shared experience." },
        done: { zh: "说出它的两种主要食材。", en: "You can name its two main ingredients." } }
    ],
    dissent: [
      { id: "x:dissent:1", step: 1, form: "read", minutes: 10,
        title: { zh: "一个争议的双方最强论证", en: "Both sides of a dispute, at their strongest" },
        how: { zh: "选一个你有看法但不烫手的争议（如「远程办公好不好」「城市该不该限车」），搜「<问题> 正反方 论点」，找一篇平衡列出双方的文章。", en: "Pick a dispute you have a view on but that isn't too heated — remote work, car limits in cities — and search \"<issue> arguments for and against\" for a piece that sets out both fairly." },
        why: { zh: "听完对面，先从不伤感情的题目练。", en: "Practise hearing the other side on a topic that doesn't sting." },
        bridge: { zh: "平衡的文章替你把对岸的论点摆在了你这边的论点旁边。", en: "A balanced piece lays the other shore's case right next to yours." },
        done: { zh: "写出你不同意那一方最有说服力的一条。", en: "You've written down the most convincing point of the side you disagree with." } },
      { id: "x:dissent:2", step: 1, form: "watch", minutes: 10,
        title: { zh: "你反对的立场，最好的那个版本", en: "The best version of a view you oppose" },
        how: { zh: "搜你反对立场中以讲理著称的倡导者的演讲或访谈（不是吵架片段），看 10 分钟。", en: "Search for a talk or interview by a well-regarded, reasonable advocate of a view you oppose — not a shouting clip — and watch 10 minutes." },
        why: { zh: "茧最厚的地方往往是对岸；先看对岸讲得最好的人。", en: "The bubble is thickest facing the opposite shore; start with the best speaker over there." },
        bridge: { zh: "先找你们共同在乎的东西（安全、公平、效率），从共同的价值进。", en: "Look first for what you both care about — safety, fairness, efficiency — and enter through that." },
        done: { zh: "说出你们共同在乎的一个价值。", en: "You can name one value you share." } },
      { id: "x:dissent:3", step: 1, form: "read", minutes: 8,
        title: { zh: "你喜欢的作品，最认真的差评", en: "The most careful bad review of something you love" },
        how: { zh: "打开你喜欢的一本书或一部电影的评分页，按最低分排序，读三条最认真的差评。", en: "Open the ratings page of a book or film you love, sort by lowest score, and read the three most careful negative reviews." },
        why: { zh: "在没有立场风险的题目上，练「听完反对」的肌肉。", en: "Build the hear-them-out muscle on a subject with no political stakes." },
        bridge: { zh: "作品是你熟的，只是换一双眼睛看。", en: "You know the work well — this is just another pair of eyes on it." },
        done: { zh: "找到一条你部分同意的差评。", en: "You've found one bad review you partly agree with." } }
    ],
    reach: [
      { id: "x:reach:1", step: 1, form: "read", minutes: 10,
        title: { zh: "一个远方城市的日常账本", en: "Everyday prices in a faraway city" },
        how: { zh: "选一个你从没想过的城市（阿拉木图、达喀尔、利马……），搜「<城市> 生活成本 日常」。", en: "Pick a city you've never thought about — Almaty, Dakar, Lima — and search \"cost of living <city> everyday\"." },
        why: { zh: "远方在你的信息流里没有入口；一张日常账本就是最小的入口。", en: "Faraway places have no way into your feed; an everyday price list is the smallest way in." },
        bridge: { zh: "柴米油盐是你每天都在算的东西。", en: "Groceries and rent are sums you already do every day." },
        done: { zh: "说出那里一样东西的价格，并和你那里比一比。", en: "You can give the price of one thing there and compare it with yours." } },
      { id: "x:reach:2", step: 1, form: "read", minutes: 10,
        title: { zh: "一位普通人的口述史", en: "One ordinary person's oral history" },
        how: { zh: "搜「口述史 <某个职业或年代>」，读一段普通人讲自己经历的口述。", en: "Search \"oral history <an occupation or decade>\" and read one ordinary person telling their own story." },
        why: { zh: "口述史是远方最近的声音——一个人在直接对你说话。", en: "Oral history is the nearest voice from far away — one person speaking straight to you." },
        bridge: { zh: "从你父母那一代熟悉的职业或年代选起。", en: "Start with an occupation or decade your parents' generation knew." },
        done: { zh: "记下对方说的一句原话。", en: "You've written down one sentence in their own words." } },
      { id: "x:reach:3", step: 1, form: "watch", minutes: 10,
        title: { zh: "远方的一条街", en: "A street far away" },
        how: { zh: "搜「<远方城市> 街头 漫步」，看 10 分钟不加解说的街景漫步视频。", en: "Search \"<faraway city> walking tour\" and watch 10 minutes of an unnarrated street walk." },
        why: { zh: "不经过新闻，直接看见远方的普通一天。", en: "See an ordinary day somewhere far away, without going through the news." },
        bridge: { zh: "街道、店铺、行人——全世界的街都有点像，从相似处看差异。", en: "Streets, shops, passers-by — streets everywhere look a bit alike; look for differences from the likenesses." },
        done: { zh: "说出一处和你家附近一样、一处不一样的地方。", en: "You can name one thing like your neighbourhood and one thing unlike it." } }
    ]
  };

  return { FORMS: FORMS, ACTIONS: ACTIONS, EXPEDITIONS: EXPEDITIONS };
});
