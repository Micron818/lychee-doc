# Lychee ERP 简报配套视频（Remotion）

与 [`../deck/deck.html`](../deck/deck.html) 和 [`../03-系统核心价值.md`](../03-系统核心价值.md) 严格对齐的 16:9 横屏（`1920×1080` / `30fps`）视频工程。

- **单一素材源**：运行 `studio` / `build` / `render` 时会自动执行 `scripts/sync-assets.mjs`，从 `../assets/` 与 `../../site/public/images/` 同步图片与 SVG 到 `public/assets/`（不入库）。
- **音频驱动切页**：`src/data/narration.ts` 集中维护 12 页口播文案与字幕；运行 `scripts/generate-tts.mjs` 生成 `public/audio/p01.mp3`～`p12.mp3` 后，会自动写入实测时长到 `src/data/audio-manifest.json`，Remotion 按每页音频真实长度自动切页并挂载音轨。未生成音频时按默认时长顺畅预览/渲染。

## 常用命令（在 `marketing/video` 目录执行）

```bash
pnpm install
pnpm typecheck          # TypeScript 检查
pnpm studio             # 打开 Remotion Studio 可视化预览与调时间轴
pnpm render:preview     # 导出 960×540 快速预览 MP4 到 out/lychee-erp-preview.mp4
pnpm render             # 导出 1080p 正式 MP4 到 out/lychee-erp-deck-1080p.mp4
```

## 生成配音与字幕（可选）

### 方式 1：Edge TTS（免费、快速试看）

```bash
pip install edge-tts
TTS_PROVIDER=edge EDGE_VOICE=zh-CN-YunxiNeural pnpm tts
pnpm render
```

### 方式 2：MiniMax 语音（推荐中文商务正式版）

```bash
# 国内开放平台 (platform.minimaxi.com)
TTS_PROVIDER=minimax MINIMAX_API_KEY=<your-key> MINIMAX_VOICE_ID=male-qn-jingying pnpm tts

# 国际开放平台 (platform.minimax.io) 需显式指定域名
TTS_PROVIDER=minimax MINIMAX_ENDPOINT=https://api.minimax.io/v1/t2a_v2 MINIMAX_API_KEY=<your-key> MINIMAX_VOICE_ID=male-qn-jingying pnpm tts
pnpm render
```

### 方式 3：ElevenLabs（推荐英/越/多语言版本）

```bash
TTS_PROVIDER=elevenlabs ELEVENLABS_API_KEY=<your-key> ELEVENLABS_VOICE_ID=<voice-id> pnpm tts
pnpm render
```

执行 `pnpm tts` 会同时输出：
- `public/audio/p01.mp3` ～ `p12.mp3`
- `src/data/audio-manifest.json`（驱动 Remotion 自动匹配每页时长）
- `out/captions.srt`（外挂字幕文件，可直接上传 B 站 / YouTube / 微信视频号）

## 扩展与维护

- **改文案 / 字幕**：编辑 `src/data/narration.ts`，重跑 `pnpm tts` 即可。
- **单页调整画面**：在 `src/scenes/PXX*.tsx` 修改，可在 Studio 左侧 `Slides/` 文件夹里单独预览该页。
- **更新产品截图**：只需重跑上层的 `node marketing/scripts/capture-showcase.mjs`，再 `pnpm render` 即可自动同步最新截图。
