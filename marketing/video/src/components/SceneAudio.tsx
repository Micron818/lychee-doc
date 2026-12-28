import type React from 'react';
import { Audio, staticFile } from 'remotion';
import { AUDIO_MANIFEST, type SlideId } from '../data/narration';

interface SceneAudioProps {
  slideId: SlideId;
}

/**
 * 仅在 audio-manifest.json 已登记音频时挂载 <Audio>；
 * 未生成配音时安全跳过，不影响预览与无声渲染。
 */
export const SceneAudio: React.FC<SceneAudioProps> = ({ slideId }) => {
  const entry = AUDIO_MANIFEST[slideId];
  if (!entry || !entry.file) {
    return null;
  }
  return <Audio src={staticFile(`audio/${entry.file}`)} />;
};
