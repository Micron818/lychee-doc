import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { FocusWrap } from '../components/FocusHighlight';
import { FadeUp, PopCard } from '../components/MotionPrimitives';
import { COLORS } from '../theme';

const CARDS = [
  {
    title: 'HR / IT 职责分离与防自提权',
    accent: COLORS.red,
    items: [
      { bold: '双角色自治：', text: '预置 SYS_HR_ADMIN（仅账号与角色指派，零业务权限）与空置交付的 SYS_IT_ADMIN，外部不绑定客户超管。' },
      { bold: '三大防自提权硬防线：', text: '禁止给自己改角色、禁止改自身或受保护角色权限、仅可授出自身已拥有的权限。' },
      { bold: '授权有效期：', text: '角色授权支持有效期，到期自动失效，阻断特权蔓延。' },
    ],
  },
  {
    title: '三维资料权限与动作校验',
    accent: COLORS.blueDark,
    items: [
      { bold: '精细范围隔离：', text: '按公司 / 工厂 / 仓库三维精细限定可访问范围（全部或指定清单）。' },
      { bold: '服务端强拦截：', text: '由后端查询与接口层自动拦截，越权访问直接拒绝，而非前端隐藏按钮。' },
      { bold: '全动作码校验：', text: '默认显式校验，精细覆盖菜单可见及新建/修改/审核/过账/冲销/作废/导入导出等动作码。' },
    ],
  },
  {
    title: '巡检、导入导出与操作记录',
    accent: COLORS.blueBright,
    items: [
      { bold: '管理监测：', text: '物料变体健康巡检 + 生产日进度（良率 / 返工 / 报废 / 计划完成率）。' },
      { bold: '导入/导出中心：', text: '异步大文件处理、逐行错误报告、有时效签名下载。' },
      { bold: '操作记录：', text: '主要单据自动留存确认/审核/过账/冲销/结案等关键动作、操作人与秒级时间。' },
    ],
  },
];

export const P11Governance: React.FC = () => (
  <SlideFrame
    slideId="p11"
    kicker="05 · 资料安全、平台治理与支撑"
    title="防越权、防自提权、可巡检、可留痕"
    lead="将安全内控与运维能力内置于平台底层，支撑企业数字化核心长期稳定运行。"
  >
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 22 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, flex: 1 }}>
        {CARDS.map((card, idx) => (
          <PopCard key={card.title} delay={12 + idx * 14} style={{ display: 'flex' }}>
            <FocusWrap slideId="p11" target={`p${idx}`} style={{ display: 'flex', flex: 1 }}>
              <div
                style={{
                  flex: 1,
                  background: COLORS.soft,
                  border: `1.5px solid ${COLORS.line}`,
                  borderTop: `7px solid ${card.accent}`,
                  borderRadius: 16,
                  padding: '32px 30px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <h3
                  style={{
                    fontSize: 26,
                    fontWeight: 800,
                    color: COLORS.ink,
                    margin: 0,
                    lineHeight: 1.3,
                  }}
                >
                  {card.title}
                </h3>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                    fontSize: 19,
                    color: COLORS.sub,
                    lineHeight: 1.54,
                  }}
                >
                  {card.items.map((it) => (
                    <li key={it.bold}>
                      <strong style={{ color: COLORS.ink }}>{it.bold}</strong>
                      {it.text}
                    </li>
                  ))}
                </ul>
              </div>
            </FocusWrap>
          </PopCard>
        ))}
      </div>

      <FadeUp delay={52} distance={16}>
        <div
          style={{
            background: COLORS.blueDark,
            color: '#ffffff',
            borderRadius: 14,
            padding: '20px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 20,
          }}
        >
          <span>
            <strong style={{ color: COLORS.gold }}>研发理念与承诺：</strong>
            遵循规范企业级 ERP 工程标准，业财同源、内控严谨、数据可溯。
          </span>
          <span style={{ fontWeight: 700, letterSpacing: '0.04em' }}>
            严谨架构 · 持续打磨 · 长期同行
          </span>
        </div>
      </FadeUp>
    </div>
  </SlideFrame>
);
