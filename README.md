# Quant Strategy Flow Builder / 量化策略流程构建器

**Live demo / 在线演示:** https://high-risk-org-space.github.io/quant-strategy-flow-builder/

A single-file web app for building quantitative trading strategies as an ordered flow of condition, logic, and execution steps — with a dynamic price/indicator chart and condition-list / pseudo-code / JSON export. Interface available in English and 中文 (toggle in the header; choice is remembered).

单文件网页应用：把量化交易策略编排为「条件 → 逻辑时序 → 执行」的顺序流程，带动态价格/指标图，以及条件清单 / 伪代码 / JSON 导出。界面支持 English / 中文（页眉切换，选择会被记住）。

## What it does / 功能

- **Strategy flow builder** — condition steps (indicator patterns or price/variable math comparisons), logic sequence filters (THEN / AND / INVALIDATE), and an execution terminal with stop-loss / take-profit formulas that can reference captured variables. Drag to reorder.
- **Variable capture** — optionally capture a price/indicator point (high, open, mid, close, low, indicator value) from the trigger or live bar into a named variable such as `{15m_macd_trough_low}` for later steps.
- **Dynamic chart** — simulated multi-timeframe price chart (15M / 1H / 4H) with MACD / EMA20 / Bollinger overlays, playback, zoom/pan, and trigger/execution markers.
- **Export** — live condition summary as plain text (TXT/MD), a pseudo-code state machine, and structured JSON.
- **Presets** — three built-in examples (MACD peak/trough resonance long/short, EMA trend breakout).

- **策略流编排** —— 条件步骤（指标形态或价格/变量数学比较）、逻辑时序过滤（THEN / AND / 失效重置）、带止损止盈公式（可引用捕获变量）的执行终端，支持拖拽排序。
- **变量捕获** —— 可选地把触发 Bar 或实时 Bar 的点位（最高、开盘、中位、收盘、最低、指标值）存入命名变量，如 `{15m_macd_trough_low}`，供后续步骤引用。
- **动态图表** —— 模拟多周期价格图（15M / 1H / 4H），含 MACD / EMA20 / 布林带叠加、回放推演、缩放平移与触发/执行标记。
- **导出** —— 实时条件清单纯文本（TXT/MD）、伪代码状态机、结构化 JSON。
- **预设模板** —— 三个内置示例（MACD 高低点触柱共振做多/做空、EMA 趋势突破）。

## How to use / 使用方法

Open the live demo above, or open `index.html` directly in a browser — no build step. Pick a preset or build your own flow, check the chart tab, then copy or export from the conditions tab. Strategy JSON can be imported back (header **Import JSON**) and re-exported; the JSON format is language-independent, so files exported in one interface language import identically in the other.

打开上方在线演示，或直接用浏览器打开 `index.html`，无需构建。选择预设或自行编排流程，在图表页查看推演，再到条件页复制或导出。策略 JSON 可通过页眉「导入JSON」重新导入；JSON 格式与界面语言无关，任一语言导出的文件在另一语言下导入结果完全一致。

## Import / export compatibility / 导入导出兼容

Exports are always **schema 2.0** (`{schemaVersion, strategyName, exportedAt, nodes}`). The dedicated **Import / Export** tab imports by file or paste and reports the detected version plus every conversion applied. Imports are backward compatible: legacy node types (`condition_macro` / `condition_entry` / `condition_var_op`), bare node arrays, `{steps}` / `{flow}` / `{strategy:{…}}` containers, and missing fields (filled with defaults) are all accepted. Unknown fields, unknown node types, and extra top-level fields are preserved verbatim and written back on export, so files from a newer version round-trip through this one without data loss; a version above 2.0 imports best-effort with a warning. The tab also has a round-trip check (export → re-import → identical node data). Regression fixtures live in `tests/fixtures/`; run `node tests/compat.test.mjs`.

导出固定为 **schema 2.0**（`{schemaVersion, strategyName, exportedAt, nodes}`）。专用的**导入 / 导出**页支持文件或粘贴导入，并报告识别到的版本与所有兼容转换。导入向后兼容：旧版节点类型（`condition_macro` / `condition_entry` / `condition_var_op`）、裸节点数组、`{steps}` / `{flow}` / `{strategy:{…}}` 容器、缺失字段（按默认值补齐）均可导入。未知字段、未知节点类型与顶层附加字段原样保留并在导出时写回，新版文件经过本版本往返不丢数据；高于 2.0 的版本尽力导入并给出警告。该页还提供往返兼容自检（导出 → 重新导入 → 节点数据一致）。回归样本在 `tests/fixtures/`，运行 `node tests/compat.test.mjs`。

## Data & privacy / 数据与隐私

Everything runs locally in your browser. There is no backend and no account; nothing is uploaded. The only stored item is your language preference (`localStorage`). Market data on the chart tab is simulated for illustration, not real market data, and nothing here is financial advice.

全部在浏览器本地运行，没有后端和账号，不上传任何数据。唯一保存的是语言偏好（`localStorage`）。图表页行情为模拟演示数据，并非真实行情；本工具不构成任何投资建议。

## Tech / 技术

Single `index.html` (vanilla JS, canvas chart), no build tooling. Third-party assets are vendored and pinned in `vendor/` — Tailwind CSS Play CDN v3.4.17 (MIT) and the Inter / JetBrains Mono fonts (SIL OFL 1.1) — so the page loads no external resources. See [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) for versions, sources, hashes, and licence texts.

单个 `index.html`（原生 JS、Canvas 图表），无构建工具。第三方资源已固定版本并内置于 `vendor/`——Tailwind CSS Play CDN v3.4.17（MIT）与 Inter / JetBrains Mono 字体（SIL OFL 1.1）——页面不加载任何外部资源。版本、来源、哈希与许可证文本见 [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt)。
