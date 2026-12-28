import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { FocusWrap } from '../components/FocusHighlight';
import { PopCard } from '../components/MotionPrimitives';
import { COLORS, FONT_DISPLAY } from '../theme';

const VALUES = [
  {
    num: 'VALUE 01',
    title: '资料准确与决策依据',
    pain: '现状：基础资料分散、口径不一，库存与订单进度靠人工汇总拼凑。',
    gainTitle: '数据可信、决策有据：',
    gain: '统一主数据与记账口径，配合 MRP 冻结快照、工单齐套汇总、健康巡检与 GR/IR 余额分析。',
    accent: COLORS.blue,
  },
  {
    num: 'VALUE 02',
    title: '减库存降报废、增利润',
    pain: '现状：靠经验估料易多买积压，委外发料与车间损耗失控吞噬利润。',
    gainTitle: '控耗减废、守住利润：',
    gain: 'MRP 自动扣除待出货占用与已追溯供给；6 位小数损耗率、冻结容差、倒扣料异常与良率/报废记录协同防耗。',
    accent: COLORS.red,
  },
  {
    num: 'VALUE 03',
    title: '增强生产与协同效率',
    pain: '现状：多层半成品靠手工展开易漏，开工才知缺料停线，进度靠反复追问。',
    gainTitle: '计划敏捷、执行高效：',
    gain: '最高 100 层半成品 BOM 与动态低阶码、跨层匹配追踪、OSO 同屏跟踪及双模式工单进度报表直出。',
    accent: COLORS.blueBright,
  },
  {
    num: 'VALUE 04',
    title: '业财同源、安全与治理',
    pain: '现状：业财各记各账月底反复调账，跨组织越权看数与权限失控风险突出。',
    gainTitle: '业财一体、安全可控：',
    gain: '三单匹配与价差/汇差自动过账、固定资产与双关账；HR/IT 职责分离、防自提权与公司/工厂/仓库三维资料权限。',
    accent: COLORS.blueDark,
  },
];

export const P02Values: React.FC = () => (
  <SlideFrame
    slideId="p02"
    kicker="01 · 挑战与核心价值"
    title="资料准、库存省、报废少、效率高、数据安全可控"
    lead="以统一的数字化核心替代分散表格与人工拼凑，围绕四大经营维度建立可验证的定性改善闭环。"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gridTemplateRows: '1fr 1fr',
        gap: 28,
        flex: 1,
        paddingBottom: 18,
      }}
    >
      {VALUES.map((item, idx) => (
        <PopCard key={item.num} delay={10 + idx * 14} style={{ display: 'flex' }}>
          <FocusWrap slideId="p02" target={`v${idx}`} style={{ display: 'flex', flex: 1 }}>
            <div
              style={{
                flex: 1,
                background: COLORS.soft,
                border: `1.5px solid ${COLORS.line}`,
                borderLeft: `7px solid ${item.accent}`,
                borderRadius: 18,
                padding: '30px 34px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 22,
                boxShadow: '0 8px 24px rgba(15, 41, 74, 0.04)',
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: 16,
                    fontWeight: 800,
                    color: item.accent,
                    letterSpacing: '0.09em',
                    marginBottom: 8,
                  }}
                >
                  {item.num}
                </div>
                <div
                  style={{
                    fontSize: 29,
                    fontWeight: 800,
                    color: COLORS.ink,
                    marginBottom: 12,
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    fontSize: 19.5,
                    color: COLORS.muted,
                    lineHeight: 1.5,
                  }}
                >
                  {item.pain}
                </div>
              </div>
              <div
                style={{
                  fontSize: 20.5,
                  color: COLORS.body,
                  lineHeight: 1.56,
                  paddingTop: 18,
                  borderTop: '1.5px dashed #cbd5e1',
                }}
              >
                <strong style={{ color: COLORS.blueDark }}>{item.gainTitle}</strong>
                {item.gain}
              </div>
            </div>
          </FocusWrap>
        </PopCard>
      ))}
    </div>
  </SlideFrame>
);
