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
import { SceneAudio } from '../components/SceneAudio';
import { COLORS, FONT_DISPLAY, FONT_SANS } from '../theme';

export const P12Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logo = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const title = interpolate(frame - 8, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const cards = interpolate(frame - 20, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const qrSpring = spring({
    frame: frame - 18,
    fps,
    config: { damping: 18, stiffness: 110, mass: 0.9 },
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 82% 24%, rgba(26, 115, 232, 0.28) 0%, rgba(26, 115, 232, 0) 48%), linear-gradient(135deg, #003575 0%, #004494 55%, #0056b3 100%)',
        color: '#ffffff',
        fontFamily: FONT_SANS,
        padding: '96px 112px 92px',
        display: 'flex',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <SceneAudio slideId="p12" />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 440px',
          gap: 80,
          alignItems: 'center',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 42,
              opacity: logo,
              transform: `translate3d(0, ${(1 - logo) * 18}px, 0)`,
            }}
          >
            <Img src={staticFile('assets/logo-dark.svg')} style={{ width: 64, height: 64 }} />
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 800 }}>
              Lychee ERP
            </span>
          </div>

          <h2
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.18,
              margin: 0,
              marginBottom: 22,
              color: '#ffffff',
              opacity: title,
              transform: `translate3d(0, ${(1 - title) * 24}px, 0)`,
            }}
          >
            开启企业数字化核心之旅
          </h2>
          <p
            style={{
              fontSize: 26,
              color: '#dbeafe',
              lineHeight: 1.58,
              margin: 0,
              marginBottom: 44,
              opacity: title,
            }}
          >
            严谨架构 · 持续打磨 · 长期同行
            <br />
            欢迎在线体验完整业务闭环，或扫码预约沟通演示。
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 20,
              maxWidth: 920,
              opacity: cards,
              transform: `translate3d(0, ${(1 - cards) * 20}px, 0)`,
            }}
          >
            <div
              style={{
                gridColumn: '1 / -1',
                background: 'rgba(255, 255, 255, 0.16)',
                border: '1.5px solid rgba(255, 255, 255, 0.36)',
                borderLeft: `7px solid ${COLORS.gold}`,
                borderRadius: 16,
                padding: '22px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <span style={{ color: COLORS.gold, fontSize: 17, fontWeight: 700, letterSpacing: '0.04em' }}>
                在线演示环境（主体验入口）
              </span>
              <span style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: '#ffffff' }}>
                footwear-demo.lycheetech.com ↗
              </span>
              <span style={{ fontSize: 16.5, color: '#dbeafe', lineHeight: 1.48 }}>
                预置虚构鞋业示例数据（多维变体、销售订单、MRP、委外加工、库存分配与财务核销），仅用于体验完整业务闭环，与任何真实企业数据无关。
              </span>
            </div>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.11)',
                border: '1.5px solid rgba(255, 255, 255, 0.24)',
                borderRadius: 16,
                padding: '20px 26px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span style={{ color: '#bfdbfe', fontSize: 16.5, fontWeight: 600 }}>产品官网</span>
              <span style={{ fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 700 }}>
                lycheetech.com
              </span>
            </div>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.11)',
                border: '1.5px solid rgba(255, 255, 255, 0.24)',
                borderRadius: 16,
                padding: '20px 26px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span style={{ color: '#bfdbfe', fontSize: 16.5, fontWeight: 600 }}>联系邮箱</span>
              <span style={{ fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 700 }}>
                contact@lycheetech.com
              </span>
            </div>
          </div>
        </div>

        {/* QR Card */}
        <div
          style={{
            opacity: interpolate(frame - 16, [0, 18], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `scale(${interpolate(qrSpring, [0, 1], [0.9, 1])})`,
            background: '#ffffff',
            color: COLORS.ink,
            borderRadius: 24,
            padding: 34,
            textAlign: 'center',
            boxShadow: '0 26px 64px rgba(0, 0, 0, 0.28)',
          }}
        >
          <Img
            src={staticFile('assets/wechat-qr.png')}
            style={{
              width: 320,
              height: 'auto',
              display: 'block',
              margin: '0 auto 20px',
              borderRadius: 12,
            }}
          />
          <div style={{ fontSize: 23, fontWeight: 800, marginBottom: 6 }}>
            微信扫码联系 / 预约演示
          </div>
          <div style={{ fontSize: 17, color: COLORS.muted }}>欢迎交流业务需求与演示安排</div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          position: 'absolute',
          left: 112,
          right: 112,
          bottom: 34,
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 16,
          color: '#bfdbfe',
          borderTop: '1px solid rgba(255, 255, 255, 0.22)',
          paddingTop: 12,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <span>Lychee ERP — 连接组织、业务与财务的一体化系统</span>
        <span>12 / 12</span>
      </div>
    </AbsoluteFill>
  );
};
