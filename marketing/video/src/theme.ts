export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const VIDEO_FPS = 30;
export const TRANSITION_FRAMES = 14; // ~0.47s cross-fade / subtle slide
export const AUDIO_TAIL_SECONDS = 0.7; // breathing room after narration ends

export const COLORS = {
  blue: '#0056b3',
  blueDark: '#004494',
  blueDeeper: '#003575',
  blueBright: '#1a73e8',
  blueTint: '#eff6ff',
  blueBorder: '#bfdbfe',
  red: '#c81e1e',
  redTint: '#fef2f2',
  redBorder: '#fecaca',
  gold: '#fde68a',
  ink: '#0f172a',
  body: '#1f2937',
  sub: '#334155',
  muted: '#64748b',
  lightMuted: '#94a3b8',
  line: '#dbe4ef',
  border: '#cbd5e1',
  soft: '#f4f7fb',
  card: '#ffffff',
} as const;

export const FONT_SANS =
  "'PingFang SC', 'Noto Sans SC', 'Source Han Sans SC', 'Microsoft YaHei', 'Inter', system-ui, -apple-system, sans-serif";

export const FONT_DISPLAY =
  "'Inter', 'PingFang SC', 'Noto Sans SC', 'Source Han Sans SC', 'Microsoft YaHei', sans-serif";

export const SLIDE_PADDING_X = 88;
export const SLIDE_PADDING_TOP = 60;
export const SLIDE_PADDING_BOTTOM = 74;
