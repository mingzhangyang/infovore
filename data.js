/* infovore — data.js
 * All copy behind keys (zh / en), scoring locale-independent.
 * Generated from SPEC.md (v1.0, 2026-11-23). No network, no backend.
 * UMD-style: works in the browser (window) and in Node (module.exports) for tests.
 */
(function (root, factory) {
  var data = factory();
  if (typeof module !== "undefined" && module.exports) { module.exports = data; }
  root.INFOVORE = data;
  root.UI = data.UI; root.QUESTIONS = data.QUESTIONS; root.ANIMALS = data.ANIMALS;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var UI = {
    "zh": {
      "app": {
        "title": "infovore · 信息动物测试",
        "brand": "infovore",
        "tagline": "测测你是哪种信息动物"
      },
      "intro": {
        "title": "你是哪种信息动物？",
        "body": "32 道情境题，3 分钟左右。不问立场，只问习惯——你平时怎么吃信息，就会测出你是哪种动物。结果还会生成你的第一张认知地图：哪里亮着，哪里还是一片雾。",
        "start": "开始测试",
        "note": "这是一个信息食性小测，不是科学诊断。所有答案只存在你自己的浏览器里，不上传。",
        "resume": "查看上次结果",
        "meta": "32 题 · 约 3 分钟 · 中英双语"
      },
      "quiz": {
        "progress": "第 {current} / {total} 题",
        "teaser10": "已确认一项：到目前为止，你最亮的一维是{dims}。",
        "teaser10Tie": "已确认一项：到目前为止，{dims}并列最亮。",
        "teaser10None": "前 10 题还看不出哪一维最亮——它可能藏在后面的题里。",
        "teaser20": "你的动物轮廓已经出现了，它有一个很明显的盲区……",
        "teaserContinue": "继续",
        "back": "上一题"
      },
      "result": {
        "youAre": "你的信息动物是",
        "rarity": "示意稀有度 {pct}%（占位数字，待真实数据校准）",
        "rescoredNote": "计分规则修订过：{notes}这次结果已按新规则重算：{changes}。",
        "rescoredRev": "（{date}）{note}",
        "rescoredAnimal": "类型由{from}变为{to}",
        "lowProfileNote": "说明：水獭是此处的暂时归类。测量时五维平均不到 45 分，没有岛屿完全点亮；先从行动单里最弱的一维开始。",
        "verdictTitle": "判词",
        "strengthsTitle": "你的强项",
        "blindspotTitle": "你的盲区",
        "dimsTitle": "你的五维食性",
        "share": "生成分享卡",
        "retake": "重新测试",
        "firstStepTitle": "为你定制的第一探"
      },
      "dims": {
        "breadth": "广度",
        "depth": "深度",
        "novelty": "新奇耐受",
        "dissent": "异见耐受",
        "reach": "远望"
      },
      "map": {
        "title": "你的认知地图",
        "cta": "看看你的茧长什么样",
        "hint": "亮处是你常去的地方，雾里是你还没走到的世界。每完成一条行动或探险，对应的岛就会亮一点。",
        "footTitle": "地图底下的数：五维分数",
        "actedMark": "本轮已点亮",
        "aria": "认知地图：五座岛分别代表五个维度，越亮代表分数越高",
        "shapeTitle": "这一型地图的典型形状",
        "shapeTitleYours": "你测评时的地图形状（行动点亮前）",
        "lit": "已点亮",
        "half": "半亮 · 雾薄",
        "fog": "全雾",
        "regions": {
          "breadth": {
            "name": "主题大陆",
            "desc": "你涉猎的主题有多少片大陆"
          },
          "depth": {
            "name": "亮度与细节",
            "desc": "已亮区域挖得有多深、看得多细"
          },
          "novelty": {
            "name": "边缘地带",
            "desc": "地图边缘的雾有多薄，陌生事物离你多近"
          },
          "dissent": {
            "name": "对岸",
            "desc": "和你观点相反的那片陆地，是否看得见轮廓"
          },
          "reach": {
            "name": "可见范围",
            "desc": "你的关心能到达多远——地理、时间与人群的距离"
          }
        }
      },
      "expedition": {
        "title": "本周探险",
        "start": "这就是你的第一探",
        "why": "为什么推给你",
        "bridge": "它的桥",
        "how": "怎么找",
        "done": "完成标准",
        "lights": "完成后点亮：{region}",
        "markDone": "我完成了",
        "undo": "撤销",
        "doneTag": "已完成 · 已点亮",
        "noteLabel": "一句话感受（选填，只存本机）：有没有什么「没想到」？",
        "notePlaceholder": "比如：没想到……",
        "exhausted": "这一轮的探险你都走过了。复测一次，看看地图变成了什么样。",
        "noLinks": "我们不放链接，只给找法——找到哪一篇都算数。"
      },
      "library": {
        "meta": "距离 {step} 步 · 约 {min} 分钟 · {form}",
        "doneLabel": "完成标准：",
        "bridgeLabel": "桥：",
        "assessmentFog": "测评时，你的地图在{regions}雾最浓。",
        "assessmentDim": "测评时，你的地图在{regions}最暗。",
        "assessmentEven": "测评时，你的五座岛分数相同，没有哪一处更暗。",
        "actionTargets": "本周从仍可用的行动中，安排了{regions}的练习。",
        "actionsEmpty": "本周已没有可选行动。",
        "forms": {
          "read": "读",
          "watch": "看",
          "listen": "听",
          "talk": "对话",
          "do": "动手"
        }
      },
      "retest": {
        "title": "复测与记录",
        "due": "距上次测量已经 {days} 天了。想看看地图有没有变？不急，有空再测。",
        "notDue": "上次测量是 {days} 天前。建议 {period} 天左右复测；想现在测也可以，报告会标注间隔。",
        "today": "今天刚测过。建议 {period} 天左右再测一次。",
        "periodLabel": "复测提醒周期",
        "periodOption": "{n} 天",
        "retakeNow": "现在复测",
        "historyTitle": "测量记录（只存本机）",
        "historyItem": "{date} · {animal}",
        "clear": "清除全部本地记录",
        "clearConfirm": "确定清除本机上的全部测量记录、行动与探险进度吗？这无法撤销。",
        "introDue": "距你上次测量已经 {days} 天——想看看地图变了没有？"
      },
      "migration": {
        "title": "迁徙报告",
        "changed": "从{from}，迁徙成了{to}。",
        "same": "你仍是{animal}。",
        "sameBody": "类型没变。动物类型变得慢，地图上的细小变化都在下面。",
        "sameBodyActive": "类型没变，不代表这段时间什么都没发生。先看看你走过的路。",
        "interval": "两次测量间隔 {days} 天。",
        "rulesChanged": "两次测量之间计分规则修订过（{date}），上一次的分数按旧规则计，前后差别里有一部分来自规则，不全是你的变化。",
        "rulesAligned": "上一次测量用的是 {date} 修订前的计分规则。为了前后可比，这份报告把这一次也按旧规则算了一遍；页面其余部分用的是新规则。",
        "cardLegendAligned": "浅色：上一次　深色：这一次（均按上次规则）",
        "cardLegendMixed": "浅色：上一次　深色：这一次（计分规则不同）",
        "intervalShort": "间隔短于建议的 {period} 天，变化里有一部分可能来自答题时的状态，看个大概就好。",
        "dimsTitle": "五维前后",
        "litTitle": "点亮了什么",
        "litNone": "这一轮还没有区域跨过点亮线。",
        "litNoneActive": "还没有区域跨过点亮线——雾是一圈一圈散的，你走过的路已经算数。",
        "keptTitle": "守住了什么",
        "keptNone": "这一轮的亮处还不多——下一轮从一条行动开始就好。",
        "activityTitle": "这段时间你做了",
        "activity": "{a} 条行动 · {e} 次探险",
        "activityNone": "这段时间没有勾选的行动或探险。",
        "share": "生成迁徙卡",
        "cardTitle": "我的信息迁徙",
        "cardDays": "{days} 天",
        "cardLegend": "浅色：上一次　深色：这一次"
      },
      "analysis": {
        "title": "你的分析",
        "actionsTitle": "本周行动单",
        "keepIntro": "你的五维都很亮，这张单是用来守住这片亮的。",
        "actedTag": "已行动",
        "whySummary": "这个分数从哪来：{n} 道题计分，你拿到 {got} / {max} 分",
        "whyMost": "；丢分最多的是第 {list} 题{more}，各丢 {k} 分。",
        "whyMostOne": "；丢分最多的是第 {list} 题，丢了 {k} 分。",
        "whyMore": "等 {n} 道",
        "whyAllFull": "；每道都拿满了。",
        "whyListSep": "、",
        "whyTraded": "其中第 {list} 题是两种习惯二选一：你选的那一项算进了{dims}，这一维就少了分。",
        "whyTradedOne": "其中第 {list} 题是两种习惯二选一：你选的那一项算进了{dims}，这一维就少了分。",
        "whyLostTitle": "拉低这一维的题",
        "whyFullTitle": "这一维拿满分的题",
        "whyQ": "第 {n} 题",
        "whyChose": "你选：{opt}",
        "whyPoints": "这一维 {got} / {max}",
        "whyElsewhere": "你的选择算进了：{dims}",
        "whyCapped": "另外，你有 {near} 道题选了本地、身边一类的选项，按计分规则，远望最高记 35 分。"
      },
      "share": {
        "blindspotLabel": "盲区",
        "rarityLabel": "示意稀有度 {pct}%",
        "lowProfileVerdict": "什么都碰一点，但哪一处都还没点亮——整张地图还在雾里。",
        "footer": "infovore · 信息动物测试",
        "system": "分享到…",
        "systemFallback": "这个浏览器没能打开系统分享。配文和链接已复制好，直接粘贴发给朋友即可；图片可以点「保存图片」。",
        "systemFallbackManual": "这个浏览器没能打开系统分享，也没能复制配文。请长按或选中下方文字手动复制；图片可以点「保存图片」。",
        "preparing": "正在准备分享图片…",
        "textOnly": "当前无法通过系统分享发送图片，将分享配文和链接。图片可以单独保存。",
        "copyFailed": "未能复制配文，请长按或选中下方文字手动复制。",
        "copyCaption": "复制配文",
        "copied": "配文已复制",
        "cta": "分享我的结果",
        "sheetTitle": "你的分享卡",
        "hint": "手机上长按图片即可保存；也可以直接分享或保存。",
        "hintInApp": "长按图片，保存到相册，再发给朋友或发到小红书。",
        "save": "保存图片",
        "close": "关闭",
        "cardInvite": "扫码测测：你是哪种信息动物？",
        "migCaptionChanged": "我从{from}迁徙成了{to}。你是哪种信息动物？来测测：{url}",
        "migCaptionSame": "复测了一次，我仍是{to}。你是哪种信息动物？来测测：{url}",
        "migCaptionAligned": "按上次计分规则比较两次测评：{from} → {to}。按现行规则，我是{current}。你是哪种信息动物？来测测：{url}",
        "migCaptionMixed": "两次测评的计分规则不同：{from} → {to}，差别可能部分来自规则。我目前是{current}。你是哪种信息动物？来测测：{url}",
        "caption": "我是{animal}（示意稀有度 {pct}%）。我的盲区：{blind}你是哪种信息动物？来测测：{url}"
      },
      "friend": {
        "intro": "你的朋友测出来是{animal}。",
        "ask": "你呢？32 道题，大约 3 分钟。",
        "compare": "你的朋友是{animal}——把这张卡发给 TA 看看你们哪里不一样。",
        "same": "你和朋友一样，都是{animal}。"
      },
      "lang": {
        "zh": "中文",
        "en": "EN"
      }
    },
    "en": {
      "app": {
        "title": "infovore · What's Your Information Animal?",
        "brand": "infovore",
        "tagline": "Find out what kind of information animal you are"
      },
      "intro": {
        "title": "What kind of information animal are you?",
        "body": "32 scenario questions, about 3 minutes. No questions about your positions — only your habits. How you feed on information decides which animal you are. Your result also generates your first cognitive map: what is lit, and what is still fog.",
        "start": "Start the test",
        "note": "This is a small test of your information diet, not a scientific diagnosis. Your answers live only in your own browser and are never uploaded.",
        "resume": "View your last result",
        "meta": "32 questions · about 3 min · bilingual zh / en"
      },
      "quiz": {
        "progress": "Question {current} / {total}",
        "teaser10": "One thing is already clear: so far, your brightest dimension is {dims}.",
        "teaser10Tie": "One thing is already clear: so far, {dims} are tied for brightest.",
        "teaser10None": "Ten questions in, no dimension stands out yet — it may be hiding in the questions ahead.",
        "teaser20": "Your animal is taking shape — and it has one very obvious blind spot…",
        "teaserContinue": "Continue",
        "back": "Back"
      },
      "result": {
        "youAre": "Your information animal is",
        "rarity": "Illustrative rarity {pct}% (placeholder until calibrated with real data)",
        "rescoredNote": "The scoring rules have been revised: {notes}This result has been re-scored under the new rules: {changes}.",
        "rescoredRev": "({date}) {note} ",
        "rescoredAnimal": "type changed from {from} to {to}",
        "lowProfileNote": "Note: Otter is a provisional classification here. At assessment your average was under 45 and no island was fully lit; start with the weakest dimension in your action list.",
        "verdictTitle": "The verdict",
        "strengthsTitle": "Your strengths",
        "blindspotTitle": "Your blind spot",
        "dimsTitle": "Your five dimensions",
        "share": "Make a share card",
        "retake": "Retake the test",
        "firstStepTitle": "Your tailored first expedition"
      },
      "dims": {
        "breadth": "Breadth",
        "depth": "Depth",
        "novelty": "Novelty tolerance",
        "dissent": "Dissent tolerance",
        "reach": "Reach"
      },
      "map": {
        "title": "Your cognitive map",
        "cta": "See what your bubble looks like",
        "hint": "The lit places are where you usually go; the fog is the world you haven't reached yet. Each action or expedition you finish brightens its island a little.",
        "footTitle": "The numbers under the map: your five scores",
        "actedMark": "brightened this round",
        "aria": "Cognitive map: five islands, one per dimension; the brighter the island, the higher the score",
        "shapeTitle": "This type's typical map",
        "shapeTitleYours": "Your map at assessment (before action brightening)",
        "lit": "Lit",
        "half": "Half-lit · thin fog",
        "fog": "Full fog",
        "regions": {
          "breadth": {
            "name": "Topic continents",
            "desc": "How many continents of topics you range across"
          },
          "depth": {
            "name": "Brightness & detail",
            "desc": "How deep and how fine your lit regions are dug"
          },
          "novelty": {
            "name": "The edges",
            "desc": "How thin the fog is at the edges — how close the unfamiliar sits"
          },
          "dissent": {
            "name": "The opposite shore",
            "desc": "Whether the land of opposing views shows an outline at all"
          },
          "reach": {
            "name": "Visible radius",
            "desc": "How far your concern reaches — across geography, time and people"
          }
        }
      },
      "expedition": {
        "title": "This week's expedition",
        "start": "This is your first expedition",
        "why": "Why this, for you",
        "bridge": "Its bridge",
        "how": "How to find it",
        "done": "Done when",
        "lights": "Finishing it lights: {region}",
        "markDone": "I've done it",
        "undo": "Undo",
        "doneTag": "Done · region lit",
        "noteLabel": "One line on how it felt (optional, stays on this device): anything you didn't expect?",
        "notePlaceholder": "e.g. I didn't expect…",
        "exhausted": "You've walked every expedition this round. Retake the test and see how the map has changed.",
        "noLinks": "No links, just a way to find it — whatever you find counts."
      },
      "library": {
        "meta": "{step}-step distance · about {min} min · {form}",
        "doneLabel": "Done when: ",
        "bridgeLabel": "Bridge: ",
        "assessmentFog": "At assessment, the fog on your map was thickest at {regions}.",
        "assessmentDim": "At assessment, your map was dimmest at {regions}.",
        "assessmentEven": "At assessment, all five islands scored the same; none was dimmer.",
        "actionTargets": "This week's list draws from the remaining actions and covers {regions}.",
        "actionsEmpty": "No actions remain available this week.",
        "forms": {
          "read": "read",
          "watch": "watch",
          "listen": "listen",
          "talk": "talk",
          "do": "do"
        }
      },
      "retest": {
        "title": "Retest & history",
        "due": "It's been {days} days since your last test. Curious whether the map has changed? No rush — whenever you like.",
        "notDue": "Your last test was {days} days ago. About {period} days between tests is suggested; you can retake now too — the report will note the interval.",
        "today": "You just took the test today. About {period} days until the next one is suggested.",
        "periodLabel": "Retest reminder period",
        "periodOption": "{n} days",
        "retakeNow": "Retake now",
        "historyTitle": "Your tests (stored on this device only)",
        "historyItem": "{date} · {animal}",
        "clear": "Clear all local records",
        "clearConfirm": "Clear every test record, action and expedition from this device? This can't be undone.",
        "introDue": "It's been {days} days since your last test — want to see whether the map has changed?"
      },
      "migration": {
        "title": "Migration report",
        "changed": "From {from}, you've migrated to {to}.",
        "same": "You're still {animal}.",
        "sameBody": "Same type. Animals change slowly; the smaller shifts on your map are below.",
        "sameBodyActive": "Same type doesn't mean nothing happened. Start with where you've been.",
        "interval": "{days} days between the two tests.",
        "rulesChanged": "The scoring rules were revised between these two tests ({date}). Your earlier scores used the old rules, so part of the difference comes from the rules, not from you.",
        "rulesAligned": "Your earlier test was scored under the rules from before the {date} revision. To keep the comparison fair, this report scores this test under those rules too; the rest of the page uses the new rules.",
        "cardLegendAligned": "Light: last time    Dark: this time (both under earlier rules)",
        "cardLegendMixed": "Light: last time    Dark: this time (different scoring rules)",
        "intervalShort": "That's shorter than the suggested {period} days, so some of the change may just be how you felt while answering — read it loosely.",
        "dimsTitle": "Five dimensions, before and after",
        "litTitle": "What you lit up",
        "litNone": "No region crossed the line into light this round.",
        "litNoneActive": "No region has crossed the line into light yet — fog clears a ring at a time, and the ground you covered still counts.",
        "keptTitle": "What you held",
        "keptNone": "Not many bright places yet this round — the next one can start with a single action.",
        "activityTitle": "What you did in between",
        "activity": "{a} actions · {e} expeditions",
        "activityNone": "No actions or expeditions ticked in between.",
        "share": "Make a migration card",
        "cardTitle": "My information migration",
        "cardDays": "{days} days",
        "cardLegend": "Light: last time    Dark: this time"
      },
      "analysis": {
        "title": "Your analysis",
        "actionsTitle": "This week's action list",
        "keepIntro": "All five of your dimensions are bright — this list is for keeping them bright.",
        "actedTag": "acted on",
        "whySummary": "Where this score comes from: {n} questions count toward it, and you earned {got} of {max} points",
        "whyMost": "; the biggest drops: {list}{more} (−{k} each).",
        "whyMostOne": "; the biggest drop: {list} (−{k}).",
        "whyMore": " and {rest} more",
        "whyAllFull": "; full marks on every one.",
        "whyListSep": ", ",
        "whyTraded": "{list} trade one habit against another: the options you picked counted toward {dims} instead, so they scored less here.",
        "whyTradedOne": "{list} trades one habit against another: the option you picked counted toward {dims} instead, so it scored less here.",
        "whyLostTitle": "What pulled it down",
        "whyFullTitle": "Full marks here",
        "whyQ": "Q{n}",
        "whyChose": "You chose: {opt}",
        "whyPoints": "{got} of {max} here",
        "whyElsewhere": "Your choice counted toward: {dims}",
        "whyCapped": "Also: {near} of your answers chose the local and nearby, so by the scoring rule reach is capped at 35."
      },
      "share": {
        "blindspotLabel": "Blind spot",
        "rarityLabel": "Illustrative rarity {pct}%",
        "lowProfileVerdict": "A little of everything, nothing lit yet — the whole map is still in fog.",
        "footer": "infovore · What's Your Information Animal?",
        "system": "Share…",
        "systemFallback": "This browser couldn't open its share panel. The caption and link are copied — paste them to a friend; use Save image for the picture.",
        "systemFallbackManual": "This browser couldn't open its share panel or copy the caption. Select the text below to copy it manually; use Save image for the picture.",
        "preparing": "Preparing share image…",
        "textOnly": "The image cannot be sent via system share here. The caption and link will be shared; you can save the image separately.",
        "copyFailed": "Couldn't copy the caption. Select the text below to copy it manually.",
        "copyCaption": "Copy caption",
        "copied": "Caption copied",
        "cta": "Share my result",
        "sheetTitle": "Your share card",
        "hint": "On a phone, long-press the image to save it — or share or save it below.",
        "hintInApp": "Long-press the image to save it to your photos, then send it or post it.",
        "save": "Save image",
        "close": "Close",
        "cardInvite": "Scan to find out: what's your information animal?",
        "migCaptionChanged": "I migrated from {from} to {to}. What's your information animal? Take the test: {url}",
        "migCaptionSame": "Retook it — still {to}. What's your information animal? Take the test: {url}",
        "migCaptionAligned": "Comparing both tests under the earlier scoring rules: {from} → {to}. Under the current rules, I'm {current}. What's your information animal? Take the test: {url}",
        "migCaptionMixed": "These tests used different scoring rules: {from} → {to}. Some of the difference may come from the rules. My current type is {current}. What's your information animal? Take the test: {url}",
        "caption": "I'm {animal} (illustrative rarity {pct}%). My blind spot: {blind} What's your information animal? Take the test: {url}"
      },
      "friend": {
        "intro": "Your friend turned out to be {animal}.",
        "ask": "What about you? 32 questions, about 3 minutes.",
        "compare": "Your friend is {animal} — send them your card and see where you differ.",
        "same": "Same as your friend: you're both {animal}."
      },
      "lang": {
        "zh": "中文",
        "en": "EN"
      }
    }
  };

  var QUESTIONS = [
    {
      "id": "q01",
      "prompt": {
        "zh": "刷到一个完全陌生领域的视频（比如深海采矿），你通常会？",
        "en": "You come across a video on a topic you know nothing about (say, deep-sea mining). You usually:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "当场看完，万一有意思呢",
            "en": "Watch it right away — it might be interesting"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 2,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "先点个收藏，有空再看",
            "en": "Save it for later"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "直接划走，不关我事",
            "en": "Swipe past — not my thing"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "看标题和评论区，大概知道讲啥就行",
            "en": "Read the title and comments to get the gist"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q02",
      "prompt": {
        "zh": "一篇写得很好的文章，结论正好反驳你支持的观点。你会？",
        "en": "A well-written article argues the opposite of what you believe. You:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "看完，还会想想它哪里说得有道理",
            "en": "Finish it and think about where it has a point"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 2,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "看完，但主要是为了找它的漏洞",
            "en": "Finish it, mostly to find its holes"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "看个开头就关了，立场不对",
            "en": "Close it early — wrong side"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "转给持同样观点的朋友一起批判",
            "en": "Send it to like-minded friends to pick apart together"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q03",
      "prompt": {
        "zh": "去一个陌生小城吃饭，你会选？",
        "en": "Eating in an unfamiliar small town, you pick:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "当地人排队的小馆子",
            "en": "The small place with a line of locals"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 2,
            "dissent": 0,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "评分最高、评价最多的",
            "en": "The highest-rated place with the most reviews"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "连锁店，稳妥不出错",
            "en": "A chain — safe, predictable"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "先逛一圈，看哪家顺眼进哪家",
            "en": "Wander first, walk into whichever feels right"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q04",
      "prompt": {
        "zh": "你关注的人里，职业和你差得最远的是？",
        "en": "Among the people you follow, whose job is furthest from yours?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "有好几个，农民、画家、运动员都有",
            "en": "Several — a farmer, a painter, an athlete…"
          },
          "score": {
            "breadth": 2,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "有一两个吧",
            "en": "One or two, I think"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "基本都是同行和同好",
            "en": "Mostly people in my field and hobbies"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "想不起来，我不太关注人",
            "en": "Can't recall — I don't really follow people"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q05",
      "prompt": {
        "zh": "同一条新闻，你最先信哪种说法？",
        "en": "For the same news story, which do you trust first?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "带数据和原始来源的",
            "en": "The one with data and primary sources"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "当事人的亲历讲述",
            "en": "The first-hand account of someone who was there"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 1,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "权威机构的结论",
            "en": "The conclusion of an authoritative institution"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "我常看的那几个博主怎么说",
            "en": "What the commentators I follow say about it"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q06",
      "prompt": {
        "zh": "早上醒来打开手机，你先看什么？",
        "en": "First thing on your phone in the morning?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "本地新闻和身边人的动态",
            "en": "Local news and updates from people around me"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 1
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "国际新闻或行业大事",
            "en": "World news or big industry stories"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "昨晚没看完的长内容接着看",
            "en": "The long piece I didn't finish last night"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "随便刷，推什么看什么",
            "en": "Whatever the feed gives me"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q07",
      "prompt": {
        "zh": "你的收藏夹/稍后再看，大概是什么状态？",
        "en": "Your saved / watch-later list is mostly:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "存的都会看完，还分类",
            "en": "Things I actually finish, organized"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "存了很多，看了一小半",
            "en": "A lot saved, a fraction watched"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "存了就忘了，越攒越多",
            "en": "Saved and forgotten, ever growing"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "我基本不收藏",
            "en": "I rarely save anything"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q08",
      "prompt": {
        "zh": "朋友推荐你一本完全不沾边的书，你会？",
        "en": "A friend recommends a book totally outside your world. You:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "真去读，读不下去再说",
            "en": "Actually read it; I can stop if it fails"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 2,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "先看看简介和书评再决定",
            "en": "Check the summary and reviews first"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "礼貌收下，基本不会打开",
            "en": "Accept politely, unlikely to open"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "反手推荐他一本我的书",
            "en": "Recommend one of mine back instead"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q09",
      "prompt": {
        "zh": "一个热点事件刚出来、说法还很乱时，你会？",
        "en": "When a breaking story is still messy and contested, you:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "等几天，看几方说法再下判断",
            "en": "Wait days and read several sides before judging"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 2,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "先看我信任的来源怎么说",
            "en": "See what my trusted sources say first"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "立刻表态，晚了就没热度了",
            "en": "Take a position fast, before it cools"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "不关心，等它过去",
            "en": "Ignore it until it blows over"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q10",
      "prompt": {
        "zh": "你更愿意花一小时了解哪种事？",
        "en": "You'd rather spend an hour on:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "一百年前的普通人怎么过日子",
            "en": "How ordinary people lived a century ago"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "下一个十年会发生什么",
            "en": "What the next decade might bring"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "今天最热的那件事的来龙去脉",
            "en": "The full backstory of today's biggest story"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "我所在行业的新动态",
            "en": "The latest in my own field"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q11",
      "prompt": {
        "zh": "一篇两万字的深度报道摆在面前，你会？",
        "en": "Faced with a 20,000-word deep-dive report, you:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "一口气或分几次读完",
            "en": "Read it through, in one go or in sittings"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "先看摘要和小标题，挑感兴趣的段读",
            "en": "Skim headings, read the parts that hook me"
          },
          "score": {
            "breadth": 1,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "太长了，找个讲它的短视频",
            "en": "Too long — find a short video about it"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "直接关掉",
            "en": "Close it"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q12",
      "prompt": {
        "zh": "你的短视频/信息流使用更像哪种？",
        "en": "Your short-video / feed use looks more like:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "一个主题能连着刷很久，越刷越深",
            "en": "I can stay on one topic and go deeper and deeper"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "什么都有，跳来跳去才过瘾",
            "en": "A bit of everything — jumping around is the fun"
          },
          "score": {
            "breadth": 2,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "基本只刷我关注的那几类",
            "en": "Mostly the few categories I follow"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "刷到重复的就烦，喜欢被推没见过的",
            "en": "Repeats bore me; I like being shown things I've never seen"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 2,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q13",
      "prompt": {
        "zh": "你会看非母语的内容吗（带字幕/翻译）？",
        "en": "Do you consume content in a language that isn't your first?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "经常，有些东西只有外语版",
            "en": "Often — some things only exist in another language"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "偶尔，碰上了就看",
            "en": "Sometimes, when it comes up"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "很少，太费劲",
            "en": "Rarely — too much effort"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "从不",
            "en": "Never"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q14",
      "prompt": {
        "zh": "一个和你行业完全无关的讲座/展览，你会去吗？",
        "en": "A talk or exhibition totally unrelated to your field — would you go?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "会，经常去这种",
            "en": "Yes, I go to those fairly often"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 2,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "朋友拉着就去",
            "en": "If a friend drags me along"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "没时间，不如歇着",
            "en": "No time; I'd rather rest"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "只去对我有用的",
            "en": "Only ones useful to me"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q15",
      "prompt": {
        "zh": "回想一下，你上一次被说服、改变观点是什么时候？",
        "en": "When did an argument last actually change your mind?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "最近就有，还不止一次",
            "en": "Recently — more than once"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 2,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "有过，但印象不深了",
            "en": "It happened, but I barely remember"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "很难，我的观点一般不太变",
            "en": "Rarely — my views don't move much"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "我不需要被说服，我查证后自己判断",
            "en": "I don't get persuaded; I verify and judge myself"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q16",
      "prompt": {
        "zh": "两个标题，你先点哪个？",
        "en": "Two headlines — which do you click first?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "《你家附近要修一条新地铁》",
            "en": "\"A new subway line is coming to your neighborhood\""
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 1
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "《一个非洲国家正在试验全民基本收入》",
            "en": "\"An African country is piloting universal basic income\""
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "《一百年前的人预言今天，错得离谱》",
            "en": "\"People 100 years ago predicted today — and got it hilariously wrong\""
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "《你所在行业今年的薪酬报告》",
            "en": "\"This year's salary report for your industry\""
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q17",
      "prompt": {
        "zh": "你的歌单/播客列表是什么风格？",
        "en": "Your playlist / podcast list is:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "风格跨度很大，古典到说唱都有",
            "en": "All over the place — classical to rap"
          },
          "score": {
            "breadth": 2,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "就那几类，听着舒服最重要",
            "en": "A few genres — comfort first"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "总在挖冷门和小众的",
            "en": "Always digging for obscure finds"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 2,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "基本不听，都是别人推什么听什么",
            "en": "I mostly listen to what's recommended to me"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q18",
      "prompt": {
        "zh": "你从长辈或小孩那里得到过有用的新认知吗？",
        "en": "Have you learned something genuinely new from an elder or a kid recently?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "经常，他们看世界的方式和我完全不同",
            "en": "Often — they see the world completely differently"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 2,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "偶尔有",
            "en": "Occasionally"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "很少，代沟太大聊不到一起",
            "en": "Rarely — the generation gap is too big"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "基本不和他们聊这些",
            "en": "We don't really talk about such things"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q19",
      "prompt": {
        "zh": "发现算法老推同类内容给你时，你会？",
        "en": "When you notice the algorithm keeps feeding you the same kind of thing, you:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "主动搜点别的，把它「教」歪",
            "en": "Deliberately search other topics to throw it off"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 2,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "无所谓，推的正是我想看的",
            "en": "Fine with it — it's what I want anyway"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "有点腻，但也懒得管",
            "en": "A bit bored, but I let it be"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "没注意过这个问题",
            "en": "Never noticed"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q20",
      "prompt": {
        "zh": "工作/学习中遇到一个专业问题，你通常挖到哪一步？",
        "en": "A hard question in your work or study — how far do you dig?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "查到原始文献/源头才算完",
            "en": "Down to the original paper or source"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "找到一个可靠答案就够了",
            "en": "Until I have one reliable answer"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "问问同行/同学怎么做的",
            "en": "Ask peers how they handled it"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "先放着，绕过去",
            "en": "Set it aside and work around it"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q21",
      "prompt": {
        "zh": "你所在的群/朋友圈里，多数人支持一件事，而你不太认同。你会？",
        "en": "Most people in your group support something you doubt. You:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "在群里说出我的不同看法",
            "en": "Say my disagreement in the group"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "不出声，但会私下找资料核对",
            "en": "Stay quiet, but go check the facts myself"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "不出声，慢慢也就认同了",
            "en": "Stay quiet, and gradually come around"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "退群/屏蔽，眼不见为净",
            "en": "Leave or mute — out of sight, out of mind"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q22",
      "prompt": {
        "zh": "一部题材冷门的纪录片（比如讲真菌的），你会？",
        "en": "A documentary on an obscure subject (say, fungi) — you:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "点开看，很可能看完",
            "en": "Start it, and probably finish it"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 2,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "看个十几分钟试试水",
            "en": "Give it fifteen minutes"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "存起来，大概率不会看",
            "en": "Save it; probably never watch"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "划过，提不起兴趣",
            "en": "Pass — can't get interested"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q23",
      "prompt": {
        "zh": "买一件贵一点的东西之前，你怎么做功课？",
        "en": "Before an expensive purchase, your research is:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "横向对比很多款，还看参数和测评原文",
            "en": "Compare many options, read specs and full reviews"
          },
          "score": {
            "breadth": 1,
            "depth": 2,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "看几个口碑推荐就定了",
            "en": "A few trusted recommendations and decide"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "买我用惯的品牌",
            "en": "Stick with my usual brand"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "看销量第一名",
            "en": "Buy the bestseller"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q24",
      "prompt": {
        "zh": "你读小说/看剧的类型跨度？",
        "en": "The fiction you read or watch spans:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "什么类型都看，悬疑科幻言情历史都行",
            "en": "Everything — mystery, sci-fi, romance, history"
          },
          "score": {
            "breadth": 2,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "就爱那一两类，反复看",
            "en": "One or two genres, again and again"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "只看真实题材/非虚构",
            "en": "Only true stories and non-fiction"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "基本不看小说和剧",
            "en": "Hardly any fiction"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q25",
      "prompt": {
        "zh": "关于过去，你更好奇哪一段？",
        "en": "Which past are you most curious about?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "大历史：朝代、战争、文明兴衰",
            "en": "Big history — dynasties, wars, rising and falling civilizations"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "小历史：普通人的吃穿住行",
            "en": "Small history — how ordinary people ate, dressed, lived"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "我家/我家乡的过去",
            "en": "My family's and hometown's past"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 1
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "过去没意思，我只关心未来",
            "en": "The past bores me — only the future matters"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q26",
      "prompt": {
        "zh": "有机会跟一个职业离你很远的人（比如渔民、法医）聊一小时，你会？",
        "en": "A chance to talk for an hour with someone whose job is far from yours (a fisher, a forensic examiner) — you:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "特别想去，问题都想好了",
            "en": "Absolutely — I already have questions"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 2,
            "dissent": 0,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "去吧，听听也挺有意思",
            "en": "Sure, could be interesting"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "算了，聊不到一起尴尬",
            "en": "Pass — we'd have nothing to say"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "不如跟同行深聊一小时",
            "en": "I'd rather spend the hour deep with a peer"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q27",
      "prompt": {
        "zh": "什么样的说法最容易说服你？",
        "en": "What persuades you most?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "严密的数据和逻辑链",
            "en": "Solid data and a tight chain of logic"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "一个真实的人讲他的亲身经历",
            "en": "A real person telling what happened to them"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 1,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "双方辩论，看谁驳不倒",
            "en": "A debate — whichever side survives"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 2,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "我尊敬的人的判断",
            "en": "The judgment of someone I respect"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q28",
      "prompt": {
        "zh": "难得的休息日，你更想怎么过？",
        "en": "A rare day off — you'd rather:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "去一个从没去过的地方，哪怕就在本市",
            "en": "Go somewhere I've never been, even within my own city"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 2,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "去我最熟最舒服的那几个地方",
            "en": "My favorite familiar spots"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "在家，刷我攒下的内容",
            "en": "Stay in with my saved-up content"
          },
          "score": {
            "breadth": 1,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "约老朋友，还是老节目",
            "en": "Old friends, the usual routine"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q29",
      "prompt": {
        "zh": "你会主动取关/清理你的关注列表吗？",
        "en": "Do you actively prune your following list?"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "会，还会刻意加一些「不一样的声音」",
            "en": "Yes — and I deliberately add a few \"different voices\""
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 2,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "偶尔清理太吵的",
            "en": "Occasionally mute the noisy ones"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 1,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "从不，关注了就放着",
            "en": "Never — it just accumulates"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "我的关注很少，都是精选",
            "en": "My list is small and hand-picked"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q30",
      "prompt": {
        "zh": "读东西时遇到一个完全不懂的术语，你会？",
        "en": "You hit a term you don't understand at all. You:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "当场查，查到明白为止",
            "en": "Look it up on the spot, until it's clear"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 1,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "大概猜个意思，接着读",
            "en": "Guess from context and read on"
          },
          "score": {
            "breadth": 1,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "标记一下，回头再说（多半忘了）",
            "en": "Mark it for later (and usually forget)"
          },
          "score": {
            "breadth": 0,
            "depth": 1,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "跳过这段",
            "en": "Skip that part"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q31",
      "prompt": {
        "zh": "一篇一百年前的文章，观点和现在很不一样，你会觉得？",
        "en": "An essay from a century ago whose views clash with today's — you feel:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "有意思，想理解他为什么这么想",
            "en": "Interesting — I want to understand why they thought that"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 2,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "有些道理被我们丢了",
            "en": "Some of it we've wrongly lost"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 1,
            "reach": 1,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "过时了，不值得看",
            "en": "Outdated, not worth reading"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "看他错得多离谱，挺好笑",
            "en": "Amusing to see how wrong they were"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 1,
            "near": 0
          }
        }
      ]
    },
    {
      "id": "q32",
      "prompt": {
        "zh": "如果未来一周只能留一种信息来源，你留哪个？",
        "en": "If you could keep only one information source for a week, you'd keep:"
      },
      "options": [
        {
          "id": "a",
          "text": {
            "zh": "一份什么都报的综合媒体",
            "en": "A general outlet that covers everything"
          },
          "score": {
            "breadth": 2,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "b",
          "text": {
            "zh": "我最深耕的那个专业来源",
            "en": "The specialist source in my deepest field"
          },
          "score": {
            "breadth": 0,
            "depth": 2,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 0
          }
        },
        {
          "id": "c",
          "text": {
            "zh": "一个专讲远方和陌生人的来源",
            "en": "A source devoted to faraway places and strangers"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 1,
            "dissent": 0,
            "reach": 2,
            "near": 0
          }
        },
        {
          "id": "d",
          "text": {
            "zh": "身边人的口口相传",
            "en": "Word of mouth from people around me"
          },
          "score": {
            "breadth": 0,
            "depth": 0,
            "novelty": 0,
            "dissent": 0,
            "reach": 0,
            "near": 1
          }
        }
      ]
    }
  ];

  var ANIMALS = {
    "whale": {
      "rarity": 9,
      "name": {
        "zh": "深海鲸",
        "en": "Deep-Sea Whale"
      },
      "tagline": {
        "zh": "你吃东西不挑数量，挑深度。",
        "en": "You don't graze — you dive."
      },
      "verdict": {
        "zh": "你吃东西不挑数量，挑深度。别人浮在水面上看热闹，你一沉就是几千米：一本书读完、一件事追到源头、一个问题想不通可以惦记一周。你的世界不大，但很深，而且安静。",
        "en": "You don't graze — you dive. While others skim the surface, you sink thousands of meters: a book finished, a story traced to its source, a question carried around for a week. Your world isn't wide, but it is deep, and quiet."
      },
      "strengths": {
        "zh": "深度高、能独处思考、不被热闹带走",
        "en": "depth, solitary thinking, immune to hype"
      },
      "blindspot": {
        "zh": "速度。你在深处想明白的时候，水面上世界已经换了一茬。正在发生的事，你容易迟到。",
        "en": "Speed. By the time you've thought it through down below, the surface world has moved on. You tend to arrive late to what's happening now."
      },
      "map_shape": {
        "zh": "深处一片亮光，远处也看得见轮廓。",
        "en": "The depths are lit, and the distant outlines are visible too."
      },
      "first_step": {
        "zh": "推一件正在发生的远方小事（非大事），限时 5 分钟看完就走，练「浮上来透口气」。",
        "en": "A small faraway story happening right now, five minutes, then surface."
      }
    },
    "hummingbird": {
      "rarity": 18,
      "name": {
        "zh": "蜂鸟",
        "en": "Hummingbird"
      },
      "tagline": {
        "zh": "你一天要采一百朵花。",
        "en": "You visit a hundred flowers a day."
      },
      "verdict": {
        "zh": "你一天要采一百朵花。什么热点都沾一点，什么领域都认得门牌号，消息比谁都灵。你的问题不在视野，在落脚：花都尝过了，哪一朵是你的？",
        "en": "You visit a hundred flowers a day. Every trend, every field — you know all the addresses and hear everything first. Your problem isn't range, it's landing: you've tasted every flower; which one is yours?"
      },
      "strengths": {
        "zh": "广度极高、反应快、天然抗茧",
        "en": "huge breadth, fast, naturally bubble-resistant on topics"
      },
      "blindspot": {
        "zh": "深度。收藏夹是你的第二大脑，也是你的坟墓——存了等于看过，是你最熟练的自我欺骗。",
        "en": "Depth. Your saved list is your second brain and your graveyard — \"saved\" is not \"seen,\" and you know it."
      },
      "map_shape": {
        "zh": "主题大陆亮成一片，但全是浅滩，没有一处深水区。",
        "en": "The topic continents lit wide, but all shallows; no deep water anywhere."
      },
      "first_step": {
        "zh": "不给新东西。从你的收藏夹里捞一篇存了最久的，真的读完——点亮你的第一个深水点。",
        "en": "Nothing new: pull the oldest item you've saved and actually finish it — light your first deep point."
      }
    },
    "owl": {
      "rarity": 11,
      "name": {
        "zh": "猫头鹰",
        "en": "Owl"
      },
      "tagline": {
        "zh": "你在夜里睁眼。",
        "en": "Your eyes open at night."
      },
      "verdict": {
        "zh": "你在夜里睁眼。别人不看的角落、冷门的题材、没人转的长文，你看得津津有味，而且只信自己的眼睛。你的世界很独特，独特到有时候只有你一个人住在里面。",
        "en": "Your eyes open at night. Neglected corners, obscure subjects, the long read nobody shares — you savor them all, and you trust only your own eyes. Your world is distinctive; so distinctive that sometimes you're its only resident."
      },
      "strengths": {
        "zh": "新奇耐受高、观察细、独立",
        "en": "high novelty tolerance, sharp observation, independence"
      },
      "blindspot": {
        "zh": "人群。你很少走进热闹里听人当面说话——观点你研究得多，活人你接触得少。",
        "en": "People. You rarely enter the crowd and listen to anyone speak in person — you study viewpoints far more than you meet people."
      },
      "map_shape": {
        "zh": "深处亮着，边缘也有光；主题大陆尚未完全点亮。",
        "en": "The depths are lit, light reaches the edges too; the topic continents are not fully lit."
      },
      "first_step": {
        "zh": "推一个普通人的亲历讲述（非专家、非冷门题材），练「听人说话」。",
        "en": "A first-person account by an ordinary person — practice listening to people, not topics."
      }
    },
    "fox": {
      "rarity": 8,
      "name": {
        "zh": "狐狸",
        "en": "Fox"
      },
      "tagline": {
        "zh": "哪里有缝你钻哪里。",
        "en": "Wherever there's a gap, you slip through it."
      },
      "verdict": {
        "zh": "哪里有缝你钻哪里。陌生的你不怕，反对你的你也听得完，天生就是破茧的体质。朋友都觉得你什么都懂——只有你自己知道，什么你都只懂到门口。",
        "en": "Wherever there's a gap, you slip through it. The unfamiliar doesn't scare you; neither does disagreement. You were born bubble-proof. Your friends think you know everything — only you know you know most of it just up to the doorway."
      },
      "strengths": {
        "zh": "新奇与异见双高、灵活、好奇心真",
        "en": "novelty and dissent both high, flexible, genuinely curious"
      },
      "blindspot": {
        "zh": "站定。什么都能理解的结果，是什么都不肯选边、不肯深耕。你的地图全是路，没有家。",
        "en": "Commitment. Understanding everything can mean never standing anywhere or tending one patch. Your map is all roads and no home."
      },
      "map_shape": {
        "zh": "边缘地带和对岸都亮着，主题大陆也至少半亮——这是一张路很多的地图。",
        "en": "The edges and the opposite shore lit, the topic continents at least half-lit — a map with many roads."
      },
      "first_step": {
        "zh": "推一个需要表态的题：看完必须选「我认同 / 我不认同」并写一句理由，练落脚。",
        "en": "A piece that demands a stance: agree or disagree, in one written sentence — practice landing."
      }
    },
    "ant": {
      "rarity": 16,
      "name": {
        "zh": "蚂蚁",
        "en": "Ant"
      },
      "tagline": {
        "zh": "你的信息世界组织得井井有条。",
        "en": "Your information world is impeccably organized."
      },
      "verdict": {
        "zh": "你的信息世界组织得井井有条：群里谁有事你都知道，同行的风吹草动逃不过你，身边人有难你第一个到。你的勤劳无可挑剔——只是蚁丘之外，还有一整个夏天。",
        "en": "Your information world is impeccably organized: you know everything in your group, miss nothing in your field, and show up first when someone nearby is in trouble. Your diligence is beyond reproach — it's just that beyond the anthill, there's a whole summer."
      },
      "strengths": {
        "zh": "近距离信息最灵、可靠、社群信任高",
        "en": "unmatched nearby intelligence, reliability, community trust"
      },
      "blindspot": {
        "zh": "远方与异见。群外的人过着什么日子、群里共识之外的说法，你的世界里几乎没有入口。",
        "en": "Distance and dissent. How people outside the group live, and what is said beyond the group's consensus, barely have a door into your world."
      },
      "map_shape": {
        "zh": "可见范围收得很近，对岸尚未完全点亮。",
        "en": "The visible radius is pulled in close; the opposite shore is not fully lit."
      },
      "first_step": {
        "zh": "推蚁丘外「一条街」的东西：同城但不同人群的生活（比如夜班司机），距离 1 步，不吓人。",
        "en": "One street beyond the hill: life of a different crowd in the same city — one step away, not scary."
      }
    },
    "migrant": {
      "rarity": 7,
      "name": {
        "zh": "候鸟",
        "en": "Migrant Bird"
      },
      "tagline": {
        "zh": "你的视野跟着季节和大事迁徙。",
        "en": "Your attention migrates with seasons and great events."
      },
      "verdict": {
        "zh": "你的视野跟着季节和大事迁徙：哪里在打仗、哪里在选举、哪里的技术在爆发，你都飞去看过。你的世界地图是全场最完整的——除了你脚下这一小块，你反而不熟。",
        "en": "Your attention migrates with seasons and great events: wherever there's a war, an election, a breakthrough, you've flown in for a look. Your world map is the most complete of anyone's — except for the small patch right under your feet."
      },
      "strengths": {
        "zh": "远望极高、全球感、议题感强",
        "en": "exceptional reach, global sense, issue awareness"
      },
      "blindspot": {
        "zh": "落地。远方的苦难你如数家珍，身边人的生活你一知半解；大叙事很满，小日子很空。",
        "en": "Landing. You can recite distant suffering in detail and know surprisingly little about the lives around you; big narratives full, small days empty."
      },
      "map_shape": {
        "zh": "可见范围一直亮到远处，主题大陆也至少半亮。",
        "en": "The visible radius is lit far out, and the topic continents are at least half-lit."
      },
      "first_step": {
        "zh": "推本地题：你自己城市里一个正在消失的老行当，练「低头看」。",
        "en": "A local story: a vanishing old trade in your own city — practice looking down."
      }
    },
    "frog_scholar": {
      "rarity": 6,
      "name": {
        "zh": "井蛙学者",
        "en": "The Frog Scholar"
      },
      "tagline": {
        "zh": "先说好话：你的井挖得是真深。",
        "en": "Credit first: your well is genuinely deep."
      },
      "verdict": {
        "zh": "先说好话：你的井挖得是真深。在你的领域里，查证、钻研、坐冷板凳，你都做得到。问题只有一个——井口就那么大，你已经很久没抬头看过天了，而且你有点忘了天还在。",
        "en": "Credit first: your well is genuinely deep. In your field, verification, grind, patience — you have them all. There's just one problem: the mouth of a well is only so wide, and it's been a long time since you looked up. You've half forgotten there's a sky."
      },
      "strengths": {
        "zh": "深度全场最高、专业可靠、能成事",
        "en": "the deepest digger of all, professionally solid, gets things done"
      },
      "blindspot": {
        "zh": "井口之外的一切：相邻学科、普通人的世界、和你领域无关的美。你的风险不是无知，是「以为外面没有值得看的」。",
        "en": "Everything beyond the well's mouth: neighboring fields, ordinary people's worlds, beauty unrelated to your work. Your risk isn't ignorance — it's assuming there's nothing worth seeing out there."
      },
      "map_shape": {
        "zh": "深处亮着，主题大陆还在雾里，边缘地带尚未完全点亮。",
        "en": "The depths are lit; the topic continents are in fog, and the edges are not fully lit."
      },
      "first_step": {
        "zh": "只推相邻学科（距离 1 步）：物理学家推一篇天文学史，程序员推一篇语言学趣谈。绝不能第一步就空降远方。",
        "en": "A neighboring field only, one step away — never airdrop a Frog Scholar into the far distance on day one."
      }
    },
    "otter": {
      "rarity": 25,
      "name": {
        "zh": "水獭",
        "en": "Otter"
      },
      "tagline": {
        "zh": "你是全场最健康的一型。",
        "en": "You're the healthiest type here."
      },
      "verdict": {
        "zh": "你是全场最健康的一型：什么都翻起来玩玩，深的浅的、远的近的、同意的反对的，你都不排斥。你的问题也很温和：玩心太匀了，地图上全是浅滩和草地，没有一座你自己的山。",
        "en": "You're the healthiest type here: you pick everything up and play with it — deep or shallow, near or far, agreeable or not. Your problem is equally gentle: your curiosity is spread so evenly that your map is all shallows and meadows, with no mountain of your own."
      },
      "strengths": {
        "zh": "五维均衡、心态开放、最不容易被茧困住",
        "en": "balanced on all five dimensions, open, the hardest to trap in a bubble"
      },
      "blindspot": {
        "zh": "主轴。什么都喜欢的人，最难回答「你最在乎什么」。",
        "en": "A main axis. People who like everything struggle to answer \"what do you care about most?\""
      },
      "map_shape": {
        "zh": "五座岛都半亮，没有全雾，也没有完全点亮的岛。",
        "en": "All five islands are half-lit; none is fully fogged or fully lit."
      },
      "first_step": {
        "zh": "不推远方，推深度：在你最常看的主题里读一篇最硬的长文，挖出你的第一座山。",
        "en": "Not distance — depth: the hardest long read inside your favorite topic, to start your first mountain."
      }
    }
  };

  var ANALYSIS = {
  "breadth": {
    "high": {
      "zh": "你的食性很杂，主题、人群、媒介都跨得开。这是破茧最省力的底子——茧对你来说不是墙，是几扇还没推开的门。",
      "en": "Your diet is genuinely varied — topics, people and media all span wide. That's the cheapest foundation for breaking out of a bubble: for you, the bubble isn't a wall, it's a few doors you haven't pushed open yet."
    },
    "mid": {
      "zh": "你有几条固定的觅食路线，偶尔也会拐进小巷。广度不拖后腿，但你的地图上还有整片没去过的主题大陆。",
      "en": "You have a few regular foraging routes, with occasional detours down side streets. Breadth isn't holding you back, but there are still whole topic continents on your map you've never visited."
    },
    "low": {
      "zh": "你的信息世界很集中，几类内容占了绝大部分。这不是坏事——深耕需要集中——但代价是：你以为的「世界」其实只是你的那几条街。",
      "en": "Your information world is concentrated — a few kinds of content take up most of it. That's not bad in itself; depth needs focus. But the cost is this: what you call \"the world\" is really just your few streets."
    },
    "keep": {
      "zh": "别让算法替你收窄——每月手动加一个「不一样的声音」。",
      "en": "Don't let the algorithm narrow you — add one \"different voice\" by hand every month."
    }
  },
  "depth": {
    "high": {
      "zh": "你肯花时间把一件事看到底：读完、查证、追到源头。这是全场最稀缺的能力，热闹带不走你。",
      "en": "You're willing to see a thing through to the end — finish it, verify it, trace it to the source. That's the rarest ability in the room; hype can't carry you away."
    },
    "mid": {
      "zh": "你会在感兴趣的东西上多停一会儿，但多数内容还是浅尝辄止。你的深度像潮水，来得看心情。",
      "en": "You'll linger on things that interest you, but most content gets a taste and no more. Your depth comes and goes with the mood."
    },
    "low": {
      "zh": "你吃信息像吃快餐：来得快、走得也快，很少停下来嚼。问题不一定是没耐心——是你很少给一样东西「值得停下」的机会。",
      "en": "You eat information like fast food: in quickly, out quickly, rarely chewed. The problem may not be impatience — it's that you rarely give something the chance to be worth stopping for."
    },
    "keep": {
      "zh": "深是你的护城河，但记得定期浮上来透口气，看看水面变了什么。",
      "en": "Depth is your moat — but surface regularly to see what changed up top."
    }
  },
  "novelty": {
    "high": {
      "zh": "陌生的东西吓不到你，你甚至有点喜欢被新东西撞一下。这是天生的破茧体质，别浪费它。",
      "en": "The unfamiliar doesn't scare you — you even enjoy being bumped by something new. That's a born bubble-breaking constitution. Don't waste it."
    },
    "mid": {
      "zh": "新东西你不排斥，有时会直接凑过去，有时要先找到一点熟悉的东西才肯靠近。你的好奇心常常需要一座桥。",
      "en": "You don't reject new things: sometimes you go straight in, sometimes you need something familiar to hold on to first. Your curiosity often needs a bridge."
    },
    "low": {
      "zh": "你的答案里，往陌生东西那边凑的时候不多。这不是封闭，是大脑在省电——但省电省久了，世界就只剩你家门口那一小圈。",
      "en": "Your answers don't often lean toward the unfamiliar. That's not closed-mindedness — it's your brain saving energy. But save energy long enough, and the world shrinks to your own doorstep."
    },
    "keep": {
      "zh": "新奇是你的燃料，记得留一点给「旧东西的新看法」。",
      "en": "Novelty is your fuel — save some of it for new views of old things."
    }
  },
  "dissent": {
    "high": {
      "zh": "你能把反对自己的话听完，而且听得进去。这不是没立场，是立场经得起风——全场最难得的一种耐受。",
      "en": "You can hear out the people who disagree with you — and actually take it in. That's not having no position; it's a position that can stand wind. The rarest tolerance in the room."
    },
    "mid": {
      "zh": "反对的声音你能看，有时也听得进去，但还不是习惯：有些场景你让另一边进来了，有些没有。你的耳朵开着，门还半掩着。",
      "en": "You can read dissenting voices, and sometimes take them in — but it isn't a habit yet: in some situations you let the other side in, in others you don't. Your ears are open, the door only half so."
    },
    "low": {
      "zh": "你的答案里，让另一边进来的时候不多：反对的声音也许读得到，却很少走进你的判断。未必是在保护心情——也可能你更信自己查证过的东西。但茧最厚的地方，往往就是这里。",
      "en": "Your answers don't often let the other side in: opposing voices may reach you, but they rarely make it into your judgement. It may not be about protecting your mood — you may simply trust what you've checked yourself more. But the thickest part of the bubble is usually right here."
    },
    "keep": {
      "zh": "听得进反对意见的人，最容易被「什么都懂一点」绊住——定期为一个立场站一次队。",
      "en": "People who hear dissent well get tripped by \"knowing a little of everything\" — take a stand on something, on a schedule."
    }
  },
  "reach": {
    "high": {
      "zh": "你的关心半径很大：远方、过去、未来、陌生人，都在你的视野里。这是候鸟和深海鲸的共同点——世界对你来说是真的很大。",
      "en": "Your radius of concern is wide: faraway places, the past, the future, strangers — all in view. That's what migrant birds and deep-sea whales share: the world is genuinely big to you."
    },
    "mid": {
      "zh": "远方你看得见，但还不是常态：地理上的远、时间上的远、和你不一样的人，你只走到了其中一部分。你的关心已经出了门，还没走远。",
      "en": "You can see the faraway, but not as a habit yet: of the three kinds of distance — places, times, and people unlike you — you've gone only part of the way. Your concern has left the house; it hasn't gone far."
    },
    "low": {
      "zh": "你的信息世界多半落在身边这一圈：本地、熟人、今天。不是你不关心远方，是远方在你的信息流里很少有入口。",
      "en": "Your information world mostly sits in the circle around you: local, familiar, today. It's not that you don't care about the faraway — it's that the faraway rarely has a door into your feed."
    },
    "keep": {
      "zh": "远方看得清的人，最容易忘了低头——每月留一天给身边和本地。",
      "en": "People who see far clearly forget to look down — keep one day a month for the nearby and the local."
    }
  },
  "templates": {
    "strongest": {
      "lit": {
        "one": {
          "zh": "你的{dims}是全场最亮的一盏灯（{score} 分）。这是你的底气——破茧不是从零开始，你已经有了一块高地。",
          "en": "Your {dims} is the brightest light in the room ({score}). That's your strong ground — breaking out doesn't start from zero; you already hold high ground."
        },
        "many": {
          "zh": "你的{dims}并列全场最亮（都是 {score} 分）。这是你的底气——破茧不是从零开始，你已经有了几块高地。",
          "en": "Your {dims} tie for the brightest light in the room ({score} each). That's your strong ground — breaking out doesn't start from zero; you already hold high ground."
        }
      },
      "half": {
        "one": {
          "zh": "你的{dims}是你地图上最亮的一处（{score} 分）：已经半亮，还没点亮。离点亮线最近的地方，是最省力的起点。",
          "en": "Your {dims} is the brightest spot on your map ({score}): half-lit, not yet lit. The place closest to the line is the easiest place to start."
        },
        "many": {
          "zh": "你的{dims}并列最亮（都是 {score} 分）：都已半亮，还没点亮。离点亮线最近的地方，是最省力的起点。",
          "en": "Your {dims} tie for the brightest spot on your map ({score} each): half-lit, not yet lit. The places closest to the line are the easiest places to start."
        }
      },
      "fog": {
        "one": {
          "zh": "你的{dims}是你地图上相对最亮的一处（{score} 分），虽然还在雾里。破茧不必从零开始：这就是你现成的起点。",
          "en": "Your {dims} is the relatively brightest spot on your map ({score}), though still in fog. Breaking out needn't start from zero: this is the start you already have."
        },
        "many": {
          "zh": "你的{dims}并列相对最亮（都是 {score} 分），虽然都还在雾里。破茧不必从零开始：这些就是你现成的起点。",
          "en": "Your {dims} tie for the relatively brightest spot on your map ({score} each), though still in fog. Breaking out needn't start from zero: these are the starts you already have."
        }
      }
    },
    "weakest": {
      "fog": {
        "one": {
          "zh": "你的{dims}是最薄的一处（{score} 分）。这不是你的短板，是你的下一个入口——地图上雾最浓的地方，往往就是最好玩的地方。",
          "en": "Your {dims} is the thinnest spot ({score}). That's not a weakness — it's your next entrance. The foggiest part of the map is usually where the fun is."
        },
        "many": {
          "zh": "你的{dims}并列最薄（都是 {score} 分）。这不是你的短板，是你的下一批入口——地图上雾最浓的地方，往往就是最好玩的地方。",
          "en": "Your {dims} tie for the thinnest spot ({score} each). That's not a weakness — they're your next entrances. The foggiest part of the map is usually where the fun is."
        }
      },
      "half": {
        "one": {
          "zh": "你的{dims}是最薄的一处（{score} 分），不过已经半亮——你的地图上没有雾。这不是你的短板，是你的下一个入口：最暗的地方，往往藏着最多还没看过的东西。",
          "en": "Your {dims} is the thinnest spot ({score}), though already half-lit — there's no fog on your map. That's not a weakness — it's your next entrance: the dimmest part of a map usually hides the most you haven't seen."
        },
        "many": {
          "zh": "你的{dims}并列最薄（都是 {score} 分），不过都已半亮——你的地图上没有雾。这不是你的短板，是你的下一批入口：最暗的地方，往往藏着最多还没看过的东西。",
          "en": "Your {dims} tie for the thinnest spot ({score} each), though all half-lit — there's no fog on your map. That's not a weakness — they're your next entrances: the dimmest part of a map usually hides the most you haven't seen."
        }
      },
      "lit": {
        "one": {
          "zh": "你的{dims}是五座岛里最暗的一处（{score} 分），但也已经点亮。这里不缺入口，缺的是保持：别让它慢慢暗回去。",
          "en": "Your {dims} is the dimmest of your five ({score}), but lit too. It doesn't need an entrance; it needs keeping — don't let it slowly dim."
        },
        "many": {
          "zh": "你的{dims}并列五座岛里最暗（都是 {score} 分），但也都已点亮。这里不缺入口，缺的是保持：别让它们慢慢暗回去。",
          "en": "Your {dims} tie for the dimmest of your five ({score} each), but they're lit too. They don't need an entrance; they need keeping — don't let them slowly dim."
        }
      }
    },
    "even": {
      "zh": "你的五个维度同分（都是 {score} 分）：没有哪一处更亮，也没有哪一处更薄。",
      "en": "All five of your dimensions score the same ({score}): none is brighter, none is thinner."
    }
  }
};

  /* Scoring revisions. QUESTIONS always holds the current table; each
   * revision lists its edits (from → to) so older versions can be rebuilt
   * exactly, saved results re-scored, and the change explained on the page.
   * Results saved before versioning count as version 1. */
  var SCORING = {
    version: 2,
    revisions: [
      {
        version: 2, date: "2026-12-10",
        edits: [
          { q: "q05", option: "a", dim: "dissent", from: 0, to: 1 },
          { q: "q15", option: "d", dim: "dissent", from: 0, to: 1 },
          { q: "q27", option: "a", dim: "dissent", from: 0, to: 1 }
        ],
        note: {
          zh: "异见耐受的第 5、15、27 题里，「带数据和原始来源的」「我查证后自己判断」「严密的数据和逻辑链」三个选项改为在这一维也记 1 分：信证据，不等于不听另一边。",
          en: "In dissent tolerance, three options now also earn 1 point there: Q5 \"data and primary sources\", Q15 \"I verify and judge myself\" and Q27 \"solid data and a tight chain of logic\". Trusting evidence isn't the same as not hearing the other side."
        }
      }
    ]
  };

  /* Otter is the fallback type; its own copy fits only a balanced map
   * (all five dimensions 45–64). scoring.resultCopy picks, in order:
   * LOW_OTTER (average < 45, nothing lit), ALL_LIT_OTTER (all five lit),
   * UNEVEN_OTTER (nothing lit, some fog), PEAK_OTTER (some lit). Every
   * personal map shape is built island by island from PEAK_OTTER.map.
   * {peak} = lit dimensions, {low} = every dimension tied for lowest
   * (called fog only below 45), {top} = every dimension tied for highest.
   * Wording is count-neutral so ties and single islands read correctly. */
  var PEAK_OTTER = {
    tagline: { zh: "你已经有了一座自己的山。", en: "You already have a mountain of your own." },
    verdict: {
      one: { zh: "你身上已经有一处真正亮起来了：{peak}。其余的还没跟上，你的地图还没长成哪一种动物的典型形状，所以先归在水獭——好奇心有了落脚点，往哪儿长还没定。", en: "One part of you is already genuinely lit: {peak}. The rest haven't caught up, so your map hasn't grown into any one animal's typical shape and you're filed under Otter for now — your curiosity has a foothold; where it grows next is still open." },
      many: { zh: "你身上已经有几处真正亮起来了：{peak}。其余的还没跟上，你的地图还没长成哪一种动物的典型形状，所以先归在水獭——好奇心有了落脚点，往哪儿长还没定。", en: "Parts of you are already genuinely lit: {peak}. The rest haven't caught up, so your map hasn't grown into any one animal's typical shape and you're filed under Otter for now — your curiosity has a foothold; where it grows next is still open." }
    },
    strengths: { zh: "{peak}已经点亮：这是你的高地，也是你往别处走的桥", en: "{peak} already lit: your high ground, and your bridge to the rest of the map" },
    map: {
      lit: { zh: "{dims}已经点亮", en: "{dims} lit" },
      half: { zh: "{dims}半亮", en: "{dims} half-lit" },
      fog: { zh: "{dims}还在雾里", en: "{dims} still in fog" },
      sep: { zh: "，", en: "; " },
      end: { zh: "——还没连成哪一种动物的典型形状。", en: " — not yet any one animal's typical shape." },
      endNoLit: { zh: "——还没有一座岛完全点亮。", en: " — no island fully lit yet." }
    },
    blindspot: {
      fog: { zh: "{low}。这是你地图上雾最浓的地方——有了高地的人，最容易一直待在高地上，让雾留在那里。", en: "{low}: where the fog on your map is thickest — people with high ground find it easiest to stay up there and leave the fog where it is." },
      half: { zh: "{low}。这是你地图上最暗的地方，还只是半亮——有了高地的人，最容易一直待在高地上，让那里停在半亮。", en: "{low}: where your map is dimmest, only half-lit — people with high ground find it easiest to stay up there and leave the half-light where it is." }
    },
    first_step: {
      fog: { zh: "从雾最浓的{low}开始：一次小行动就够，不必把每座岛同时点亮。", en: "Start where the fog is thickest, {low}: one small action is enough; you don't have to light every island at once." },
      half: { zh: "从最暗的{low}开始：一次小行动就够，不必同时照顾每座岛。", en: "Start with the dimmest, {low}: one small action is enough; you don't have to tend every island at once." }
    }
  };
  /* No island lit, average at least 45, but some fog: the balanced Otter
   * copy ("open to deep and shallow, agreeable or not") would contradict
   * the foggy dimensions. */
  var UNEVEN_OTTER = {
    tagline: { zh: "你的地图有半亮，也有雾。", en: "Your map has half-light and fog." },
    verdict: { zh: "还没有一处真正亮起来，明暗也还不匀：半亮和雾都有。你的地图还没长成哪一种动物的典型形状，所以先归在水獭——下一步不必更匀，先让一处亮起来就好。", en: "Nothing is truly lit yet, and the map is uneven: there's both half-light and fog. Your map hasn't grown into any one animal's typical shape, so you're filed under Otter for now — the next step isn't evening it out, just getting one place lit." },
    strengths: { zh: "离点亮线最近的是{top}：这是最省力的起点", en: "closest to the line: {top} — the easiest place to start" },
    blindspot: { zh: "{low}。这是你地图上雾最浓的地方，也是离点亮线最远的地方。", en: "{low}: where the fog on your map is thickest, and farthest from the line." },
    first_step: { zh: "从雾最浓的{low}开始：一次小行动就够，不必把每座岛同时点亮。", en: "Start where the fog is thickest, {low}: one small action is enough; you don't have to light every island at once." }
  };
  var ALL_LIT_OTTER = {
    tagline: { zh: "五座岛都亮着。", en: "All five islands are lit." },
    verdict: { zh: "五座岛都已经点亮了。你没长成哪一种动物的典型形状，不是因为缺了什么，是因为哪一处都不短——水獭在这里的意思是「样样都亮」。", en: "All five islands are already lit. You haven't grown into any one animal's typical shape, not because something is missing but because nothing is short — here, Otter means \"lit everywhere\"." },
    strengths: { zh: "五维都在点亮线以上：哪一处都可以是你往外走的桥", en: "all five dimensions above the line: any of them can be your bridge outward" },
    blindspot: { zh: "{low}。五座岛里这里最暗，虽然也已点亮——哪儿都亮的人，最容易停在「哪儿都还行」。", en: "{low}: the dimmest of your five, though lit too — people lit everywhere find it easiest to stop at \"good enough\" everywhere." },
    map_shape: { zh: "五座岛全部点亮，没有雾。", en: "All five islands lit; no fog." },
    first_step: { zh: "地图上已经没有雾：本周行动单是用来守住这片亮的，挑一条做完就好。", en: "There's no fog left on your map: this week's action list is for keeping it bright — finish any one item." }
  };

  var LOW_OTTER = {
    verdict: { zh: "五维整体仍处在较低水平，水獭是暂时的归类，并不代表均衡成熟。", en: "Your five dimensions are still low overall. Otter is a provisional classification, not evidence of a mature balance." },
    strengths: { zh: "这张地图提供了一份起点记录；相对较高的维度可作为探索其他领域的桥梁。", en: "This map gives you a starting point. Your relatively higher dimensions can serve as bridges into other areas." },
    blindspot: { zh: "多个区域仍待探索，先从最弱的一维开始，不必同时点亮所有岛屿。", en: "Several regions still need exploration. Start with the weakest dimension; you need not light every island at once." },
    first_step: { zh: "优先探索最弱的维度；如果本周还有可选行动，就选一项完成，观察地图的变化。", en: "Prioritize your weakest dimension; if this week's list still has an available action, finish one and see how your map changes." },
    /* replaces ANALYSIS.templates.strongest whatever the top island's state:
     * a low Otter's top may be half-lit or in fog, never lit */
    strongest: {
      one: { zh: "你的{dims}相对较高（{score} 分）。这可以成为进一步探索的起点。", en: "Your {dims} is relatively higher ({score}). This can be a starting point for further exploration." },
      many: { zh: "你的{dims}并列相对较高（都是 {score} 分）。这些可以成为进一步探索的起点。", en: "Your {dims} tie as relatively higher ({score} each). These can be starting points for further exploration." }
    }
  };
  return { UI: UI, QUESTIONS: QUESTIONS, ANIMALS: ANIMALS, ANALYSIS: ANALYSIS, LOW_OTTER: LOW_OTTER,
           PEAK_OTTER: PEAK_OTTER, ALL_LIT_OTTER: ALL_LIT_OTTER, UNEVEN_OTTER: UNEVEN_OTTER, SCORING: SCORING,
           DIMENSIONS: ["breadth", "depth", "novelty", "dissent", "reach"] };
});
