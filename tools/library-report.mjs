/* infovore — tools/library-report.mjs
 * Generates INTERVENTIONS.md: the entry-criteria checklist for every item
 * in library.js (METHODOLOGY §4). Mechanical criteria are checked here;
 * editorial criteria are left as boxes for human review.
 *   node tools/library-report.mjs > INTERVENTIONS.md
 * test.mjs fails if the committed file is out of date.
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const LIB = require("../library.js");
const { DIMENSIONS, UI } = require("../data.js");

export function report() {
  const out = [];
  const zhDim = d => UI.zh.dims[d];
  const formZh = { read: "读", watch: "看", listen: "听", talk: "对话", do: "动手" };
  const ok = b => (b ? "✓" : "✗");
  out.push("# 干预库入库核对表 / Intervention library checklist");
  out.push("");
  out.push("由 `node tools/library-report.mjs > INTERVENTIONS.md` 从 `library.js` 生成，勿手改；`node test.mjs` 会校验它是最新的。");
  out.push("Generated from `library.js` by `node tools/library-report.mjs > INTERVENTIONS.md` — do not edit by hand; `node test.mjs` checks it is current.");
  out.push("");
  out.push("入库标准见 METHODOLOGY §4。机检项（✓/✗）由脚本判定：①一次可完成（行动 ≤ 20 分钟，探险 ≤ 10 分钟）②有完成标准 ③距离 ≤ 2 步，2 步者写明「桥」。");
  out.push("人审项（☐）须由终审人逐条勾选：④来源可查、事实可核（探险为检索指引，审其能否搜到可靠的长青内容）⑤观点类为 steelman 版本 ⑥不羞辱、不站队、不以改变具体立场为目标。");
  out.push("Mechanical criteria (✓/✗) are checked by the script; editorial criteria (☐) need a human reviewer to tick each one.");
  out.push("");
  let total = 0, mech = 0;
  for (const kind of ["ACTIONS", "EXPEDITIONS"]) {
    const isExp = kind === "EXPEDITIONS";
    out.push(isExp ? "## 探险 / Expeditions（每维 3 条，只给检索指引，不放外链）" : "## 行动 / Actions（每维 6 条）");
    out.push("");
    out.push("| id | 维度 | 形式 | 距离 | 分钟 | 内容 | ①时长 | ②完成标准 | ③距离/桥 | ④来源 | ⑤steelman | ⑥不站队 |");
    out.push("|---|---|---|---|---|---|---|---|---|---|---|---|");
    for (const d of DIMENSIONS) {
      for (const it of LIB[kind][d]) {
        const c1 = it.minutes > 0 && it.minutes <= (isExp ? 10 : 20);
        const c2 = !!(it.done && it.done.zh && it.done.en);
        const c3 = (it.step === 1 || it.step === 2) && (it.step === 1 || !!(it.bridge && it.bridge.zh && it.bridge.en));
        total++; if (c1 && c2 && c3) mech++;
        const text = (isExp ? it.title.zh : it.zh).replace(/\|/g, "\\|");
        out.push(`| \`${it.id}\` | ${zhDim(d)} | ${formZh[it.form]} | ${it.step} 步 | ${it.minutes} | ${text} | ${ok(c1)} | ${ok(c2)} | ${ok(c3)} | ☐ | ☐ | ☐ |`);
      }
    }
    out.push("");
  }
  out.push(`机检通过 / mechanical pass: **${mech} / ${total}**　人审 / editorial review: **待终审 / pending**`);
  out.push("");
  return out.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) process.stdout.write(report());
