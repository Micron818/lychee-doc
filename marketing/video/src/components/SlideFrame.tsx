import type React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getSlideById, type SlideId, splitCaptionSegments } from '../data/narration';
import {
  COLORS,
  FONT_DISPLAY,
  FONT_SANS,
  SLIDE_PADDING_BOTTOM,
  SLIDE_PADDING_TOP,
  SLIDE_PADDING_X,
} from '../theme';
import { SceneAudio } from './SceneAudio';

interface SlideFrameProps {
  slideId: SlideId;
  kicker: string;
  title: string;
  lead: string;
  children: React.ReactNode;
}

export const AccentBar: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 8,
      background: `linear-gradient(90deg, ${COLORS.red} 0%, #7c2d5e 30%, ${COLORS.blue} 70%, ${COLORS.blueBright} 100%)`,
    }}
  />
);

export const CaptionOverlay: React.FC<{ slideId: SlideId; dark?: boolean }> = ({
  slideId,
  dark = false,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const slide = getSlideById(slideId);

  if (!slide.showCaption) return null;

  const segments = splitCaptionSegments(slide.script, durationInFrames);
  const current = segments.find((seg) => frame >= seg.startFrame && frame < seg.endFrame);
  if (!current) return null;

  const segIn = interpolate(frame - current.startFrame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const segOut = interpolate(current.endFrame - frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(segIn, segOut);

  return (
    <div
      style={{
        position: 'absolute',
        left: SLIDE_PADDING_X,
        right: SLIDE_PADDING_X,
        bottom: 48,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 20,
      }}
    >
      <div
        style={{
          opacity,
          background: dark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(15, 23, 42, 0.82)',
          color: '#ffffff',
          fontSize: 21,
          fontWeight: 500,
          letterSpacing: '0.02em',
          lineHeight: 1.45,
          padding: '10px 26px',
          borderRadius: 999,
          maxWidth: 1520,
          textAlign: 'center',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.22)',
          backdropFilter: 'blur(6px)',
        }}
      >
        {current.text}
      </div>
    </div>
  );
};

export const SlideFrame: React.FC<SlideFrameProps> = ({
  slideId,
  kicker,
  title,
  lead,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const slide = getSlideById(slideId);

  const headProgress = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const headY = interpolate(headProgress, [0, 1], [16, 0]);
  const sceneProgress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pageLabel = `${String(slide.index).padStart(2, '0')} / 12`;

  return (
    <AbsoluteFill
      style={{
        background: '#ffffff',
        fontFamily: FONT_SANS,
        color: COLORS.body,
        padding: `${SLIDE_PADDING_TOP}px ${SLIDE_PADDING_X}px ${SLIDE_PADDING_BOTTOM + 44}px`,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <SceneAudio slideId={slideId} />
      <AccentBar />

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
          opacity: headProgress,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            fontFamily: FONT_DISPLAY,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: COLORS.blue,
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 30,
              height: 6,
              borderRadius: 6,
              background: COLORS.red,
              display: 'inline-block',
            }}
          />
          {kicker}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: FONT_DISPLAY,
            fontSize: 18,
            fontWeight: 700,
            color: '#475569',
          }}
        >
          <Img src={staticFile('assets/logo.svg')} style={{ width: 28, height: 28 }} />
          <span>Lychee ERP</span>
        </div>
      </div>

      {/* Title & Lead */}
      <div
        style={{
          opacity: headProgress,
          transform: `translate3d(0, ${headY}px, 0)`,
          marginBottom: 24,
        }}
      >
        <h2
          style={{
            fontSize: 44,
            fontWeight: 800,
            color: COLORS.ink,
            letterSpacing: '-0.015em',
            lineHeight: 1.18,
            margin: 0,
            marginBottom: 10,
          }}
        >
          {title}
        </h2>
        <p
          style={{
            fontSize: 22,
            color: COLORS.muted,
            lineHeight: 1.4,
            margin: 0,
          }}
        >
          {lead}
        </p>
      </div>

      {/* Main Content */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </div>

      {/* Caption Bar */}
      <CaptionOverlay slideId={slideId} />

      {/* Footer */}
      <div
        style={{
          position: 'absolute',
          left: SLIDE_PADDING_X,
          right: SLIDE_PADDING_X,
          bottom: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 15,
          color: COLORS.lightMuted,
          borderTop: '1px solid #e2e8f0',
          paddingTop: 8,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <span>Lychee ERP — 构建您企业的数字化核心</span>
        <span>{pageLabel}</span>
      </div>

      {/* Subtle bottom progress bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          height: 4,
          width: `${sceneProgress}%`,
          background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.blueBright})`,
        }}
      />
    </AbsoluteFill>
  );
};
