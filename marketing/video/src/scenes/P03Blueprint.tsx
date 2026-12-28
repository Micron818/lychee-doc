import type React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { SlideFrame } from '../components/SlideFrame';
import { FocusWrap, useFocusAmount } from '../components/FocusHighlight';
import { FadeUp, PopCard } from '../components/MotionPrimitives';
import { COLORS, FONT_DISPLAY } from '../theme';

const TOP_PILLS = [
  '全链路溯源（10 类单据）',
  'MRP 解释与冻结快照',
  '健康巡检 / 生产日进度',
  '双模式工单进度报表',
  'GR/IR 余额分析',
  '高清 PDF 单据导出',
];

const STEPS = [
  { num: 'STEP 01', title: '主数据打底', desc: '公司/工厂/汇率 · 多维变体 · 多层 BOM · 科目确定', red: false },
  { num: 'STEP 02', title: '接单与需求', desc: '预告(SFO) · 销售订单(SO) · 工厂订单(FO)', red: false },
  { num: 'STEP 03', title: 'MRP 运算', desc: '5 级参数 · 排程 · 净算建议 · 快照与例外码', red: true },
  { num: 'STEP 04', title: '执行协同', desc: 'PR / PO · 委外(OSO) · PLO / MO · 产量回馈(MOR)', red: false },
  { num: 'STEP 05', title: '仓储收发', desc: 'GR · PRT/CRT · SI/SIR · 调拨 · 盘点 · 交货(DN)', red: false },
  { num: 'STEP 06', title: '财务关账', desc: '发票核销 · 自动凭证 · 固定资产 · 成本结算 · 结账', red: true },
];

const BOT_PILLS = [
  '多公司/多工厂',
  'HR/IT 职责分离与防自提权',
  '公司/工厂/仓库三维资料权限',
  '中/英/越三语切换',
  '导入/导出中心',
  '关键状态操作记录',
];

export const P03Blueprint: React.FC = () => {
  const frame = useCurrentFrame();
  const top = useFocusAmount('p03', 'top');
  const mid = useFocusAmount('p03', 'mid');
  const bot = useFocusAmount('p03', 'bot');
  const stepFocus = [
    useFocusAmount('p03', 'step0'),
    useFocusAmount('p03', 'step1'),
    useFocusAmount('p03', 'step2'),
    useFocusAmount('p03', 'step3'),
    useFocusAmount('p03', 'step4'),
    useFocusAmount('p03', 'step5'),
  ];

  return (
    <SlideFrame
      slideId="p03"
      kicker="02 · 数字化核心全景蓝图"
      title="三层一体，打通六步端到端业务闭环"
      lead="业务在闭环内高效流转，数据在同源账本中自动沉淀，管理端随时回看数据健康状态与执行进度。"
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 24,
          paddingBottom: 18,
        }}
      >
        <FadeUp delay={10} distance={18}>
          <div
            style={{
              background: 'linear-gradient(90deg, #eff6ff 0%, #f8fbff 100%)',
              border: `1.5px solid ${top > 0.7 ? '#60a5fa' : '#bfdbfe'}`,
              borderRadius: 18,
              padding: '24px 32px',
              opacity: interpolate(top, [0, 1], [0.5, 1]),
              boxShadow: top > 0.7 ? '0 12px 28px rgba(0, 86, 179, 0.12)' : undefined,
            }}
          >
            <div
              style={{
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.blue,
                marginBottom: 16,
                letterSpacing: '0.04em',
              }}
            >
              顶层 · 洞察与决策输出（资料准、看得清、出得准）
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              {TOP_PILLS.map((pill, i) => {
                const p = interpolate(frame - (20 + i * 5), [0, 14], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: Easing.out(Easing.cubic),
                });
                return (
                  <div
                    key={pill}
                    style={{
                      flex: 1,
                      opacity: p,
                      transform: `translate3d(0, ${(1 - p) * 12}px, 0)`,
                      textAlign: 'center',
                      background: '#ffffff',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: 10,
                      padding: '13px 10px',
                      fontSize: 17.5,
                      fontWeight: 600,
                      color: COLORS.ink,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {pill}
                  </div>
                );
              })}
            </div>
          </div>
        </FadeUp>

        <FadeUp delay={18} distance={18}>
          <div
            style={{
              background: '#ffffff',
              border: `2px solid ${mid > 0.7 ? '#3b82f6' : '#93c5fd'}`,
              borderRadius: 18,
              padding: '26px 32px',
              boxShadow: mid > 0.7 ? '0 14px 34px rgba(0, 86, 179, 0.14)' : '0 12px 32px rgba(0, 86, 179, 0.08)',
              opacity: interpolate(mid, [0, 1], [0.5, 1]),
            }}
          >
            <div
              style={{
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.blue,
                marginBottom: 18,
                letterSpacing: '0.04em',
              }}
            >
              中层 · 六步端到端业务闭环（跑得通、控得住、对得上）
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(6, 1fr)',
                gap: 16,
              }}
            >
              {STEPS.map((s, i) => (
                <PopCard key={s.num} delay={34 + i * 10} style={{ display: 'flex' }}>
                  <FocusWrap slideId="p03" target={`step${i}`} style={{ display: 'flex', flex: 1 }}>
                    <div
                      style={{
                        flex: 1,
                        background: stepFocus[i] > 0.7 ? '#ffffff' : COLORS.soft,
                        border: `1.5px solid ${COLORS.line}`,
                        borderTop: `6px solid ${s.red ? COLORS.red : COLORS.blue}`,
                        borderRadius: 12,
                        padding: '20px 16px',
                        minHeight: 158,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONT_DISPLAY,
                          fontVariantNumeric: 'tabular-nums',
                          fontSize: 15,
                          fontWeight: 800,
                          color: s.red ? COLORS.red : COLORS.blue,
                          marginBottom: 6,
                        }}
                      >
                        {s.num}
                      </div>
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 800,
                          color: COLORS.ink,
                          marginBottom: 10,
                        }}
                      >
                        {s.title}
                      </div>
                      <div
                        style={{
                          fontSize: 16,
                          color: '#475569',
                          lineHeight: 1.48,
                        }}
                      >
                        {s.desc}
                      </div>
                    </div>
                  </FocusWrap>
                </PopCard>
              ))}
            </div>
          </div>
        </FadeUp>

        <FadeUp delay={28} distance={18}>
          <div
            style={{
              background: COLORS.blueDark,
              color: '#ffffff',
              borderRadius: 18,
              padding: '24px 32px',
              opacity: interpolate(bot, [0, 1], [0.5, 1]),
              boxShadow: bot > 0.7 ? '0 12px 28px rgba(0, 53, 117, 0.28)' : undefined,
            }}
          >
            <div
              style={{
                fontSize: 19,
                fontWeight: 800,
                color: '#bfdbfe',
                marginBottom: 16,
                letterSpacing: '0.04em',
              }}
            >
              底层 · 平台治理与支撑（管得住、延展强）
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              {BOT_PILLS.map((pill, i) => {
                const p = interpolate(frame - (46 + i * 5), [0, 14], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: Easing.out(Easing.cubic),
                });
                return (
                  <div
                    key={pill}
                    style={{
                      flex: 1,
                      opacity: p,
                      transform: `translate3d(0, ${(1 - p) * 12}px, 0)`,
                      textAlign: 'center',
                      background: 'rgba(255, 255, 255, 0.13)',
                      border: '1.5px solid rgba(255, 255, 255, 0.28)',
                      borderRadius: 10,
                      padding: '13px 10px',
                      fontSize: 17.5,
                      fontWeight: 600,
                      color: '#ffffff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {pill}
                  </div>
                );
              })}
            </div>
          </div>
        </FadeUp>
      </div>
    </SlideFrame>
  );
};
