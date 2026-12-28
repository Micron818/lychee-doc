import type React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_DISPLAY } from '../theme';

interface FadeUpProps {
  delay?: number;
  duration?: number;
  distance?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const FadeUp: React.FC<FadeUpProps> = ({
  delay = 0,
  duration = 18,
  distance = 24,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - delay, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const y = interpolate(progress, [0, 1], [distance, 0]);
  return (
    <div
      style={{
        opacity: progress,
        transform: `translate3d(0, ${y}px, 0)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

interface PopCardProps {
  delay?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const PopCard: React.FC<PopCardProps> = ({ delay = 0, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - delay,
    fps,
    config: { damping: 20, stiffness: 130, mass: 0.9 },
  });
  const opacity = interpolate(frame - delay, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(s, [0, 1], [0.95, 1]);
  const y = interpolate(s, [0, 1], [18, 0]);

  return (
    <div
      style={{
        opacity,
        transform: `translate3d(0, ${y}px, 0) scale(${scale})`,
        transformOrigin: 'center center',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

interface ShotFrameProps {
  src: string;
  caption: string;
  delay?: number;
  maxHeight?: number;
  /** Ken Burns 缓慢推近比例，默认 1.045 */
  zoomTo?: number;
  /** 聚焦点（CSS transformOrigin），例如 '50% 42%' */
  focusOrigin?: string;
  contain?: boolean;
  /** 0 = 讲解未点到，1 = 当前讲解重点 */
  emphasis?: number;
  style?: React.CSSProperties;
  imgStyle?: React.CSSProperties;
}

export const ShotFrame: React.FC<ShotFrameProps> = ({
  src,
  caption,
  delay = 14,
  maxHeight,
  zoomTo = 1.045,
  focusOrigin = '50% 45%',
  contain = true,
  emphasis = 1,
  style,
  imgStyle,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const enter = interpolate(frame - delay, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const y = interpolate(enter, [0, 1], [26, 0]);
  const zoom = interpolate(frame, [delay, durationInFrames], [1, zoomTo + emphasis * 0.02], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const dim = interpolate(emphasis, [0, 1], [0.5, 1]);

  return (
    <div
      style={{
        opacity: enter * dim,
        transform: `translate3d(0, ${y}px, 0) scale(${interpolate(emphasis, [0, 1], [0.985, 1.01])})`,
        background: '#ffffff',
        border: `1.5px solid ${emphasis > 0.7 ? '#93c5fd' : '#cbd5e1'}`,
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow:
          emphasis > 0.7
            ? '0 18px 46px rgba(0, 86, 179, 0.18)'
            : '0 18px 46px rgba(15, 41, 74, 0.12)',
        display: 'flex',
        flexDirection: 'column',
        ...style,
      }}
    >
      <div
        style={{
          overflow: 'hidden',
          background: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          minHeight: 0,
        }}
      >
        <Img
          src={staticFile(`assets/${src}`)}
          style={{
            width: '100%',
            height: contain && maxHeight ? maxHeight : '100%',
            maxHeight,
            display: 'block',
            objectFit: contain ? 'contain' : 'cover',
            transform: `scale(${zoom})`,
            transformOrigin: focusOrigin,
            ...imgStyle,
          }}
        />
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 600,
          color: '#475569',
          background: '#f8fafc',
          padding: '9px 18px',
          borderTop: '1px solid #e2e8f0',
          flexShrink: 0,
        }}
      >
        {caption}
      </div>
    </div>
  );
};

interface PointCardProps {
  title: string;
  body: string;
  accent?: 'blue' | 'red';
  delay?: number;
  emphasis?: number;
  style?: React.CSSProperties;
}

export const PointCard: React.FC<PointCardProps> = ({
  title,
  body,
  accent = 'blue',
  delay = 8,
  emphasis = 1,
  style,
}) => {
  const borderColor = accent === 'red' ? COLORS.red : COLORS.blue;
  const dim = interpolate(emphasis, [0, 1], [0.48, 1]);
  return (
    <FadeUp delay={delay} distance={20}>
      <div
        style={{
          background: emphasis > 0.7 ? '#ffffff' : COLORS.soft,
          borderLeft: `6px solid ${borderColor}`,
          borderRadius: '0 14px 14px 0',
          padding: '22px 26px',
          boxShadow:
            emphasis > 0.7
              ? '0 10px 28px rgba(0, 86, 179, 0.12)'
              : '0 4px 16px rgba(15, 23, 42, 0.03)',
          opacity: dim,
          transform: `scale(${interpolate(emphasis, [0, 1], [0.985, 1.012])})`,
          transformOrigin: 'left center',
          ...style,
        }}
      >
        <div
          style={{
            fontSize: 23,
            fontWeight: 800,
            color: COLORS.ink,
            marginBottom: 8,
            lineHeight: 1.3,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 18.5,
            color: COLORS.sub,
            lineHeight: 1.56,
          }}
        >
          {body}
        </div>
      </div>
    </FadeUp>
  );
};

interface StatChipProps {
  value: string;
  label: string;
  delay?: number;
  emphasis?: number;
}

export const StatChip: React.FC<StatChipProps> = ({ value, label, delay = 28, emphasis = 1 }) => (
  <PopCard delay={delay} style={{ flex: 1 }}>
    <div
      style={{
        background: '#ffffff',
        border: `1.5px solid ${emphasis > 0.7 ? COLORS.blue : COLORS.border}`,
        borderRadius: 14,
        padding: '16px 12px',
        textAlign: 'center',
        boxShadow: emphasis > 0.7 ? '0 10px 24px rgba(0, 86, 179, 0.14)' : '0 6px 18px rgba(15, 41, 74, 0.05)',
        opacity: interpolate(emphasis, [0, 1], [0.48, 1]),
        transform: `scale(${interpolate(emphasis, [0, 1], [0.98, 1.03])})`,
      }}
    >
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontVariantNumeric: 'tabular-nums',
          fontSize: 28,
          fontWeight: 800,
          color: COLORS.blue,
          lineHeight: 1.15,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 15.5, color: COLORS.muted, marginTop: 4 }}>{label}</div>
    </div>
  </PopCard>
);
