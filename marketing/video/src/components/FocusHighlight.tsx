import type React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  focusMatches,
  getSlideBeats,
  type SlideId,
  type TimedBeat,
} from '../data/narration';

const FADE_FRAMES = 8;

function beatAt(beats: TimedBeat[], frame: number): { current: TimedBeat; previous: TimedBeat | null } {
  const idx = Math.max(
    0,
    beats.findIndex((beat) => frame >= beat.startFrame && frame < beat.endFrame),
  );
  const current = beats[idx] ?? beats[beats.length - 1];
  const previous = idx > 0 ? beats[idx - 1] : null;
  return { current, previous };
}

function targetAmount(focus: string, target: string): number {
  return focusMatches(focus, target) ? 1 : 0;
}

export function useFocusAmount(slideId: SlideId, target: string): number {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const beats = getSlideBeats(slideId, durationInFrames);
  if (beats.length === 0) return 1;

  const { current, previous } = beatAt(beats, frame);
  const to = targetAmount(current.focus, target);
  const from = previous ? targetAmount(previous.focus, target) : to;
  const local = frame - current.startFrame;
  return interpolate(local, [0, FADE_FRAMES], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

export function useCurrentFocus(slideId: SlideId): string | null {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const beats = getSlideBeats(slideId, durationInFrames);
  if (beats.length === 0) return null;
  return beatAt(beats, frame).current.focus;
}

interface FocusWrapProps {
  slideId: SlideId;
  target: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const FocusWrap: React.FC<FocusWrapProps> = ({ slideId, target, children, style }) => {
  const amount = useFocusAmount(slideId, target);
  const opacity = interpolate(amount, [0, 1], [0.46, 1]);
  const scale = interpolate(amount, [0, 1], [0.985, 1.012]);

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        filter: amount < 0.98 ? `saturate(${interpolate(amount, [0, 1], [0.72, 1])})` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
