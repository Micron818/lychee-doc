import type React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AccentBar } from '../components/SlideFrame';
import { SceneAudio } from '../components/SceneAudio';
import { COLORS, FONT_DISPLAY, FONT_SANS } from '../theme';

export const P01Cover: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const brand = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const badge = interpolate(frame - 6, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const title = interpolate(frame - 12, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const sub = interpolate(frame - 22, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const meta = interpolate(frame - 30, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const heroSpring = spring({
    frame: frame - 8,
    fps,
    config: { damping: 18, stiffness: 90, mass: 1.0 },
  });
  const heroScale = interpolate(heroSpring, [0, 1], [0.92, 1]);
  const heroFloat = Math.sin(frame / 28) * 6;
  const slowZoom = interpolate(frame, [0, durationInFrames], [1, 1.035], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 78% 42%, rgba(26, 115, 232, 0.12) 0%, rgba(26, 115, 232, 0) 48%), radial-gradient(circle at 12% 85%, rgba(200, 30, 30, 0.08) 0%, rgba(200, 30, 30, 0) 40%), linear-gradient(135deg, #ffffff 0%, #f4f7fc 100%)',
        fontFamily: FONT_SANS,
        color: COLORS.body,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        padding: '96px 104px',
        gap: 64,
        overflow: 'hidden',
      }}
    >
      <SceneAudio slideId="p01" />
      <AccentBar />

      {/* Left copy */}
      <div
        style={{
          flex: '0 0 700px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            marginBottom: 44,
            opacity: brand,
            transform: `translate3d(0, ${(1 - brand) * 20}px, 0)`,
          }}
        >
          <Img src={staticFile('assets/logo.svg')} style={{ width: 64, height: 64 }} />
          <span
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 34,
              fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: '-0.01em',
            }}
          >
            Lychee ERP
          </span>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignSelf: 'flex-start',
            padding: '10px 22px',
            borderRadius: 999,
            background: '#eaf1fb',
            border: '1.5px solid #bfdbfe',
            color: COLORS.blueDark,
            fontSize: 20,
            fontWeight: 700,
            marginBottom: 28,
            opacity: badge,
            transform: `translate3d(0, ${(1 - badge) * 18}px, 0)`,
          }}
        >
          系统核心价值 · 产品简报 V1.0
        </div>

        <h1
          style={{
            fontSize: 78,
            fontWeight: 800,
            lineHeight: 1.18,
            color: COLORS.ink,
            margin: 0,
            marginBottom: 24,
            letterSpacing: '-0.02em',
            opacity: title,
            transform: `translate3d(0, ${(1 - title) * 28}px, 0)`,
          }}
        >
          构建您企业的
          <br />
          <span style={{ color: COLORS.blue }}>数字化核心</span>
        </h1>

        <p
          style={{
            fontSize: 30,
            color: '#475569',
            lineHeight: 1.48,
            margin: 0,
            marginBottom: 52,
            opacity: sub,
            transform: `translate3d(0, ${(1 - sub) * 20}px, 0)`,
          }}
        >
          连接组织、业务与财务的一体化系统
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            fontSize: 21,
            color: '#475569',
            paddingTop: 26,
            borderTop: '1.5px solid #cbd5e1',
            opacity: meta,
          }}
        >
          <span style={{ color: COLORS.blue, fontWeight: 700 }}>lycheetech.com</span>
          <span style={{ color: '#94a3b8' }}>·</span>
          <span style={{ color: COLORS.blue, fontWeight: 600 }}>contact@lycheetech.com</span>
        </div>
      </div>

      {/* Right hero graphic */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: interpolate(frame - 6, [0, 22], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          transform: `translate3d(0, ${heroFloat}px, 0) scale(${heroScale * slowZoom})`,
        }}
      >
        <Img
          src={staticFile('assets/digital-core-hero.svg')}
          style={{
            width: '100%',
            maxHeight: 780,
            objectFit: 'contain',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
