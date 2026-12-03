# 群岛地图素材 · AI 出图提示词 / Map art prompts

**状态（2026-12-03）：** 首批素材已入库（海图底、五岛合图、雾、小旗），原图 PNG 存放在仓库外。以后要重出某一张，用下面对应的提示词即可。

用途：替换 `map.js` 里的线条岛。出好的图放进 `art/map/`，按下表命名；抠图、统一色调、做无缝平铺和压缩 WebP 由 Claude 处理。

## 使用建议

- **上传风格参考图**：工具支持参考图时，上传 `art/whale.webp` 和 `art/otter.webp`，并说明 "match this illustration style exactly"。这一步最能保证新图和动物插画同调。
- **提示词用英文**：图像模型对英文理解更稳；每段末尾都要拼上下面的【风格块】。
- **背景**：工具支持透明背景就直接选透明；不支持就用纯白（雾用纯黑），由 Claude 抠图。
- **多出几张再挑**：每项出 3–4 张。五座岛如果分开出、风格对不上，就用第 2 节的「五岛合图」一次出齐，由 Claude 来裁。
- **图里不要有任何文字**：岛名由代码标注，AI 生成的文字基本都是乱码。

## 【风格块】Style block（每段都拼在末尾）

```
Children's storybook illustration in risograph print style with visible crayon and pencil grain, flat shapes, hand-drawn slightly wobbly outlines, no gradients, no 3D, no photorealism, no glossy highlights. Strictly limited palette: deep navy #153359, bright orange #F7611A, soft orange #F37E2D, teal #41B6B1, muted teal #4EA9A9, warm cream paper #FDEBC9. Cheerful, calm, cosy. Slightly oblique bird's-eye view, like a storybook treasure map. No text, no letters, no numbers, no labels, no people.
```

负面提示（工具支持时填）/ Negative prompt:

```
3d render, photorealistic, gradient, glossy, neon, text, letters, words, numbers, labels, watermark, signature, people, characters, frame border (for islands), drop shadow
```

---

## 1. 海图底 `sea.webp`

横版 4:3（3:2 也可以，Claude 会裁成 4:3），越大越好。

```
An empty sea chart used as the background of an island-exploration map, landscape 4:3. Teal and muted-teal crayon water on warm cream paper, gentle hand-drawn wave strokes and a few tiny bubbles scattered sparsely, a small simple compass rose in navy and orange near the top centre, a thin hand-drawn navy border around the edge. The sea is completely EMPTY: no islands, no land, no boats, no creatures, no sea monsters. Keep the whole surface calm and low in detail so islands can be placed on top later. + [STYLE BLOCK]
```

## 2. 五座岛 `island-<维度>.webp`

正方形，每张一座岛。分开出时用下面的「通用前缀 + 主题 + 风格块」。

通用前缀 / Common prefix:

```
A single small island seen from slightly above, isolated and centred on a plain pure white background (or transparent), with a thin ring of pale teal shallow water hugging the shoreline, generous empty margin on all four sides, no drop shadow, nothing else in the frame. Bold, simple silhouette that stays readable when displayed very small (about 120 pixels wide).
```

| 文件 | 维度 | 主题 Theme（接在前缀后） |
|---|---|---|
| `island-breadth.webp` | 主题大陆 · 广度 | `The largest of the islands, a "continent of topics": a broad landmass divided into four or five small patchwork regions — a tiny orchard, a field of open books, a small observatory dome, a striped market tent, a little windmill — each region its own colour patch, joined by a winding orange path.` |
| `island-depth.webp` | 亮度与细节 · 深度 | `A compact island with a tall navy-and-orange striped lighthouse casting a soft orange beam, and the entrance of a mine shaft with a small wooden ladder going down into the rock — the island of digging deep and seeing in fine detail.` |
| `island-novelty.webp` | 边缘地带 · 新奇耐受 | `A rocky island at the far edge of the map, half covered by dense wild teal jungle with strange curly plants never seen before, a small glowing orange lantern hanging at the jungle's edge.` |
| `island-dissent.webp` | 对岸 · 异见耐受 | `The "opposite shore": an island with a small friendly harbour town — a few navy houses with orange roofs, a wooden pier, and a little lighthouse facing back toward the viewer. Welcoming, not hostile.` |
| `island-reach.webp` | 可见范围 · 远望 | `A tall hilly island with a wooden watchtower on its peak and a brass telescope pointing toward the horizon, a winding path climbing the hill, a small orange pennant on the tower.` |

### 五岛合图（风格更统一，推荐先试）

横版，一张出齐五座岛，由 Claude 裁开：

```
A sprite sheet of FIVE separate small islands on a plain pure white background, arranged in a loose grid with wide empty gaps between them so they never touch, all drawn in exactly the same style and scale, each with a thin ring of pale teal shallow water and no drop shadow:
1) the largest island, a "continent of topics" with four or five patchwork regions (tiny orchard, field of open books, small observatory dome, striped market tent, little windmill) joined by a winding orange path;
2) a compact island with a tall navy-and-orange striped lighthouse and a mine-shaft entrance with a wooden ladder;
3) a rocky island half covered by dense wild teal jungle with strange curly plants and a small glowing orange lantern;
4) an island with a friendly harbour town — navy houses, orange roofs, a wooden pier, a little lighthouse;
5) a tall hilly island with a wooden watchtower, a brass telescope pointing to the horizon, and a small orange pennant.
+ [STYLE BLOCK]
```

## 3. 雾纹理 `fog.webp`

正方形。白雾画在纯黑底上，Claude 会把亮度转成透明度，并处理成无缝平铺。

```
Soft drifting fog and low clouds drawn in white crayon and chalk with visible paper grain, filling the whole frame fairly evenly with varied density, on a solid pure black background. Seamless tileable texture: no horizon, no objects, no vignette, no focal point. Flat 2D hand-drawn look, risograph grain, nothing but white strokes on black.
```

## 4. 小旗 `flag.webp`

正方形，小图。打勾时插在岛上。

```
A tiny orange triangular pennant flag on a thin navy wooden pole, planted in a small mound of sand, centred and isolated on a plain pure white background (or transparent), no shadow, nothing else in the frame. + [STYLE BLOCK]
```

---

## 交付

把选中的图放进 `art/map/`，文件名按上表（PNG 原图也可以），推到仓库或直接发给 Claude 即可。缺哪张，地图就在那一项上退回现在的线条画法，不影响上线。
