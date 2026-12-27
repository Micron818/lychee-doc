/**
 * 批量生成 12 页配音 MP3 + src/data/audio-manifest.json + out/captions.srt
 *
 * 支持三种 provider（通过环境变量 TTS_PROVIDER 指定）：
 *   1. edge     (默认，免费)：需要本机已安装 Python 包 edge-tts (`pip install edge-tts`)
 *   2. minimax  ：需要 MINIMAX_API_KEY（中文商务感推荐）
 *   3. elevenlabs：需要 ELEVENLABS_API_KEY 与 ELEVENLABS_VOICE_ID
 *
 * 用法：
 *   复制 .env.example 为 .env 并填写本机参数后执行 pnpm tts
 *   命令行环境变量优先于 .env
 *   TTS_PROVIDER=edge EDGE_VOICE=zh-CN-YunxiNeural pnpm tts
 *   TTS_PROVIDER=minimax pnpm tts
 *   TTS_PROVIDER=elevenlabs pnpm tts
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const videoRoot = path.resolve(__dirname, '..');
const narrationPath = path.join(videoRoot, 'src', 'data', 'narration.ts');
const manifestPath = path.join(videoRoot, 'src', 'data', 'audio-manifest.json');
const audioDir = path.join(videoRoot, 'public', 'audio');
const outDir = path.join(videoRoot, 'out');
const envPath = path.join(videoRoot, '.env');

if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

mkdirSync(audioDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

// Extract { id, script } entries from src/data/narration.ts so it stays the single source of truth
function loadNarrations() {
  const src = readFileSync(narrationPath, 'utf8');
  const blockMatch = src.match(/export const SLIDE_NARRATIONS[^=]*=\s*\[([\s\S]*?)\n\];/);
  if (!blockMatch) {
    throw new Error('Could not locate SLIDE_NARRATIONS in src/data/narration.ts');
  }
  const entries = [];
  const itemRegex = /id:\s*'(p\d{2})'[\s\S]*?script:\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`)/g;
  let m;
  while ((m = itemRegex.exec(blockMatch[1])) !== null) {
    entries.push({
      id: m[1],
      script: (m[2] ?? m[3] ?? m[4] ?? '').replace(/\s+/g, ' ').trim(),
    });
  }
  if (entries.length === 0) {
    throw new Error('No narration entries parsed from src/data/narration.ts');
  }
  return entries;
}

// Parse MP3 duration in seconds without needing external ffprobe binary
function getMp3DurationSec(filePath) {
  const buf = readFileSync(filePath);
  let offset = 0;

  // Skip ID3v2 tag
  if (buf.length >= 10 && buf.toString('ascii', 0, 3) === 'ID3') {
    const size =
      ((buf[6] & 0x7f) << 21) |
      ((buf[7] & 0x7f) << 14) |
      ((buf[8] & 0x7f) << 7) |
      (buf[9] & 0x7f);
    offset = 10 + size;
  }

  const bitratesV1L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
  const bitratesV2L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  const sampleRatesV1 = [44100, 48000, 32000, 0];
  const sampleRatesV2 = [22050, 24000, 16000, 0];
  const sampleRatesV25 = [11025, 12000, 8000, 0];

  let totalSamples = 0;
  let sampleRate = 24000;
  let frames = 0;

  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff || (buf[offset + 1] & 0xe0) !== 0xe0) {
      offset++;
      continue;
    }
    const header = buf.readUInt32BE(offset);
    const versionBits = (header >> 19) & 0x3; // 3=MPEG1, 2=MPEG2, 0=MPEG2.5
    const layerBits = (header >> 17) & 0x3; // 1=Layer III
    const bitrateIdx = (header >> 12) & 0xf;
    const sampleRateIdx = (header >> 10) & 0x3;
    const padding = (header >> 9) & 0x1;

    if (versionBits === 1 || layerBits !== 1 || bitrateIdx === 0 || bitrateIdx === 15 || sampleRateIdx === 3) {
      offset++;
      continue;
    }

    const isV1 = versionBits === 3;
    const sr = isV1
      ? sampleRatesV1[sampleRateIdx]
      : versionBits === 2
        ? sampleRatesV2[sampleRateIdx]
        : sampleRatesV25[sampleRateIdx];
    const br = (isV1 ? bitratesV1L3[bitrateIdx] : bitratesV2L3[bitrateIdx]) * 1000;
    if (!sr || !br) {
      offset++;
      continue;
    }

    const samplesPerFrame = isV1 ? 1152 : 576;
    const frameLen = Math.floor(((isV1 ? 144 : 72) * br) / sr) + padding;
    if (frameLen <= 0 || offset + frameLen > buf.length) break;

    sampleRate = sr;
    totalSamples += samplesPerFrame;
    frames++;
    offset += frameLen;
  }

  if (frames === 0) {
    throw new Error(`Could not determine MP3 duration for ${filePath}`);
  }
  return Number((totalSamples / sampleRate).toFixed(3));
}

async function synthesizeEdge(text, outPath) {
  const voice = process.env.EDGE_VOICE || 'zh-CN-YunxiNeural';
  const rate = process.env.EDGE_RATE || '+0%';
  const py = process.env.PYTHON || 'python';
  execFileSync(py, ['-m', 'edge_tts', '--voice', voice, '--rate', rate, '--text', text, '--write-media', outPath], {
    stdio: 'inherit',
  });
}

function readNumberEnv(name, fallback) {
  const raw = (process.env[name] || '').trim();
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

function readMiniMaxConfig() {
  return {
    voiceId: (process.env.MINIMAX_VOICE_ID || 'Chinese (Mandarin)_Radio_Host').trim(),
    model: (process.env.MINIMAX_MODEL || 'speech-2.8-hd').trim(),
    endpoint: (process.env.MINIMAX_ENDPOINT || 'https://api.minimax.cn/v1/t2a_v2').trim(),
    groupId: (process.env.MINIMAX_GROUP_ID || '').trim(),
    speed: readNumberEnv('MINIMAX_SPEED', 1.08),
    vol: readNumberEnv('MINIMAX_VOL', 1.0),
    pitch: readNumberEnv('MINIMAX_PITCH', 0),
    languageBoost: (process.env.MINIMAX_LANGUAGE_BOOST || 'Chinese').trim(),
    textNormalizationMode: (process.env.MINIMAX_TEXT_NORMALIZATION || 'quality').trim(),
  };
}

// MiniMax pause markers stay out of narration.ts so captions remain readable.
function withMiniMaxPauses(text) {
  return text
    .replace(/([。！？])(?!$)/g, '$1<#0.32#>')
    .replace(/([；;])(?!$)/g, '$1<#0.22#>');
}

async function synthesizeMiniMax(text, outPath) {
  const rawKey = (process.env.MINIMAX_API_KEY || '').trim();
  const apiKey = rawKey.replace(/^Bearer\s+/i, '').trim();
  if (!apiKey) throw new Error('MINIMAX_API_KEY is required for TTS_PROVIDER=minimax');
  const config = readMiniMaxConfig();
  const endpoint = config.groupId
    ? `${config.endpoint}${config.endpoint.includes('?') ? '&' : '?'}GroupId=${encodeURIComponent(config.groupId)}`
    : config.endpoint;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.model,
      text: withMiniMaxPauses(text),
      stream: false,
      language_boost: config.languageBoost,
      text_normalization_mode: config.textNormalizationMode,
      voice_setting: {
        voice_id: config.voiceId,
        speed: config.speed,
        vol: config.vol,
        pitch: config.pitch,
      },
      audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3', channel: 1 },
    }),
  });
  if (!res.ok) {
    throw new Error(`MiniMax TTS failed (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  if (data?.base_resp && data.base_resp.status_code !== 0) {
    const code = data.base_resp.status_code;
    const msg = data.base_resp.status_msg || '';
    const hint =
      code === 1004
        ? '\n提示：1004 通常是国内站/国际站域名不匹配或 Key 无效。' +
          '\n- 国际站 (platform.minimax.io) 请加：MINIMAX_ENDPOINT=https://api.minimax.io/v1/t2a_v2' +
          '\n- 国内站 (platform.minimaxi.com) 请用：MINIMAX_ENDPOINT=https://api.minimaxi.cn/v1/t2a_v2'
        : '';
    throw new Error(
      `MiniMax TTS error (${code}): ${msg}` +
        `\n[诊断] endpoint=${config.endpoint} | keyLength=${apiKey.length} | keyPrefix=${apiKey.slice(0, 6)}... | hasGroupId=${Boolean(config.groupId)}` +
        hint,
    );
  }
  const hexAudio = data?.data?.audio;
  if (!hexAudio) {
    throw new Error(`MiniMax TTS returned no audio payload: ${JSON.stringify(data)}`);
  }
  writeFileSync(outPath, Buffer.from(hexAudio, 'hex'));
}

async function synthesizeElevenLabs(text, outPath) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) {
    throw new Error('ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID are required for TTS_PROVIDER=elevenlabs');
  }
  const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: modelId,
      voice_settings: { stability: 0.55, similarity_boost: 0.78 },
    }),
  });
  if (!res.ok) {
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${await res.text()}`);
  }
  writeFileSync(outPath, Buffer.from(await res.arrayBuffer()));
}

function logProviderConfig(provider) {
  if (provider === 'minimax') {
    const config = readMiniMaxConfig();
    console.log(`  endpoint=${config.endpoint}`);
    console.log(`  model=${config.model}`);
    console.log(`  voice_id=${config.voiceId}`);
    console.log(`  speed=${config.speed} vol=${config.vol} pitch=${config.pitch}`);
    console.log(`  language_boost=${config.languageBoost} text_normalization=${config.textNormalizationMode}`);
    return;
  }
  if (provider === 'elevenlabs') {
    const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
    const voiceId = process.env.ELEVENLABS_VOICE_ID || '';
    console.log(`  model=${modelId}`);
    console.log(`  voice_id=${voiceId || '(missing)'}`);
    return;
  }
  const voice = process.env.EDGE_VOICE || 'zh-CN-YunxiNeural';
  const rate = process.env.EDGE_RATE || '+0%';
  console.log(`  voice=${voice}`);
  console.log(`  rate=${rate}`);
}

function formatSrtTime(sec) {
  const ms = Math.round(sec * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const r = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${s},${r}`;
}

async function run() {
  const provider = (process.env.TTS_PROVIDER || 'edge').toLowerCase();
  const entries = loadNarrations();
  const manifest = {};
  const srtLines = [];
  const tailSec = 0.7;
  const transitionOverlapSec = 14 / 30;
  let timelineSec = 0;

  console.log(`Generating TTS for ${entries.length} slides using provider="${provider}"...`);
  if (existsSync(envPath)) {
    console.log(`  loaded ${envPath}`);
  }
  logProviderConfig(provider);

  for (let i = 0; i < entries.length; i++) {
    const { id, script } = entries[i];
    const file = `${id}.mp3`;
    const outPath = path.join(audioDir, file);

    if (provider === 'edge') {
      await synthesizeEdge(script, outPath);
    } else if (provider === 'minimax') {
      await synthesizeMiniMax(script, outPath);
    } else if (provider === 'elevenlabs') {
      await synthesizeElevenLabs(script, outPath);
    } else {
      throw new Error(`Unsupported TTS_PROVIDER: ${provider}`);
    }

    if (!existsSync(outPath)) {
      throw new Error(`Expected audio file was not created: ${outPath}`);
    }
    const durationSec = getMp3DurationSec(outPath);
    manifest[id] = { file, durationSec };
    console.log(`  [${id}] ${durationSec.toFixed(2)}s -> public/audio/${file}`);

    srtLines.push(
      `${i + 1}\n${formatSrtTime(timelineSec)} --> ${formatSrtTime(timelineSec + durationSec)}\n${script}\n`,
    );
    timelineSec += durationSec + tailSec - (i < entries.length - 1 ? transitionOverlapSec : 0);
  }

  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  writeFileSync(path.join(outDir, 'captions.srt'), srtLines.join('\n'), 'utf8');
  console.log(`Updated ${manifestPath}`);
  console.log(`Exported ${path.join(outDir, 'captions.srt')} (estimated total ~${timelineSec.toFixed(1)}s)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
