# Lychee ERP 简报配套视频（Remotion）

与 [`../deck/deck.html`](../deck/deck.html) 和 [`../03-系统核心价值.md`](../03-系统核心价值.md) 严格对齐的 16:9 横屏（`1920×1080` / `30fps`）视频工程。

- **单一素材源**：运行 `studio` / `build` / `render` 时会自动执行 `scripts/sync-assets.mjs`，从 `../assets/` 与 `../../site/public/images/` 同步图片与 SVG 到 `public/assets/`（不入库）。
- **音频驱动切页**：`src/data/narration.ts` 集中维护 12 页口播文案与字幕；运行 `scripts/generate-tts.mjs` 生成 `public/audio/p01.mp3`～`p12.mp3` 后，会自动写入实测时长到 `src/data/audio-manifest.json`，Remotion 按每页音频真实长度自动切页并挂载音轨。未生成音频时按默认时长顺畅预览/渲染。
- **讲解跟随高亮**：同文件里的 `beats` 按口播短句分配该页时长，讲到哪一块就突出对应卡片或截图，其余区块略微压暗。

## 常用命令（在 `marketing/video` 目录执行）

```bash
pnpm install
pnpm typecheck          # TypeScript 检查
pnpm studio             # 打开 Remotion Studio 可视化预览与调时间轴
pnpm render:preview     # 导出 960×540 快速预览 MP4 到 out/lychee-erp-preview.mp4
pnpm render             # 导出 1080p 正式 MP4 到 out/lychee-erp-deck-1080p.mp4
```

## 生成配音与字幕（可选）

本机参数写在 `.env`（不入库）。先复制模板再填写：

```bash
cp .env.example .env
```

`pnpm tts` 会读取 `.env`。命令行里临时设置的同名变量优先于文件。带空格或括号的值必须加引号，例如 `MINIMAX_VOICE_ID="Chinese (Mandarin)_Radio_Host"`。口播稿写在 `src/data/narration.ts`，按口语短句维护；英文缩写留给画面，口播用中文说法。

### 方式 1：Edge TTS（免费、快速试看）

```bash
pip install edge-tts
# .env 中设置 TTS_PROVIDER=edge
pnpm tts
pnpm render
```

### 方式 2：MiniMax 语音（推荐中文商务正式版）

在 `.env` 中填写：

```bash
TTS_PROVIDER=minimax
MINIMAX_ENDPOINT=https://api.minimax.cn/v1/t2a_v2
MINIMAX_API_KEY=<your-key>
MINIMAX_MODEL=speech-2.8-hd
MINIMAX_VOICE_ID="Chinese (Mandarin)_Radio_Host"
MINIMAX_SPEED=1.08
MINIMAX_LANGUAGE_BOOST=Chinese
MINIMAX_TEXT_NORMALIZATION=quality
```

国际开放平台把 `MINIMAX_ENDPOINT` 换成 `https://api.minimax.io/v1/t2a_v2`。然后：

```bash
pnpm tts
pnpm render
```

### 方式 3：ElevenLabs（推荐英/越/多语言版本）

在 `.env` 中设置 `TTS_PROVIDER=elevenlabs`、`ELEVENLABS_API_KEY` 与 `ELEVENLABS_VOICE_ID`，然后：

```bash
pnpm tts
pnpm render
```

执行 `pnpm tts` 会同时输出：
- `public/audio/p01.mp3` ～ `p12.mp3`
- `src/data/audio-manifest.json`（驱动 Remotion 自动匹配每页时长）
- `out/captions.srt`（外挂字幕文件，可直接上传 B 站 / YouTube / 微信视频号）

启动日志会打印当前 `provider`、音色和模型，不会打印 API Key。

## 扩展与维护

- **改文案 / 字幕 / 讲解高亮**：编辑 `src/data/narration.ts` 的 `script` 与 `beats`，重跑 `pnpm tts` 即可。`beats[].cue` 应能在口播稿里按顺序对上。
- **单页调整画面**：在 `src/scenes/PXX*.tsx` 修改，可在 Studio 左侧 `Slides/` 文件夹里单独预览该页。
- **更新产品截图**：只需重跑上层的 `node marketing/scripts/capture-showcase.mjs`，再 `pnpm render` 即可自动同步最新截图。
