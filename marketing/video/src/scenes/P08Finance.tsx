import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { useFocusAmount } from '../components/FocusHighlight';
import { PointCard, ShotFrame } from '../components/MotionPrimitives';

export const P08Finance: React.FC = () => {
  const p0 = useFocusAmount('p08', 'p0');
  const p1 = useFocusAmount('p08', 'p1');
  const p2 = useFocusAmount('p08', 'p2');

  return (
    <SlideFrame
      slideId="p08"
      kicker="03 · 核心能力⑤"
      title="业财一体与高效关账"
      lead="每一笔业务、每一项资产，都与总账同源对齐，告别月底反复对账调账。"
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '640px 1fr',
          gap: 44,
          flex: 1,
          minHeight: 0,
          alignItems: 'center',
          paddingBottom: 18,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <PointCard
            delay={10}
            emphasis={p0}
            title="采购三单匹配与价差 / 汇差自动入账"
            body="收货单(GR)一键转应付发票(AP)，过账自动冲销暂估并拆分价格差异与汇兑差异，配合 GR/IR 余额分析防重复开票与漏核。"
          />
          <PointCard
            delay={24}
            emphasis={p1}
            title="先资金后核销、自动凭证与固定资产"
            body="规则驱动自动生成会计凭证；收付款支持先资金入池再灵活核销；固定资产覆盖建卡、资本化、批量折旧与处置全生命周期。"
          />
          <PointCard
            delay={38}
            emphasis={p2}
            accent="red"
            title="库存与财务双重关账控制"
            body="内置成本核算策略、分摊与结算；库存期间重开受活跃成本计算约束，防止跨期补单导致账料不符与成本失真。"
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            justifyContent: 'center',
            height: '100%',
          }}
        >
          <ShotFrame
            src="fi3010-ar-invoice-je.png"
            caption="业务单据规则驱动自动过账凭证（FI3010）"
            delay={16}
            maxHeight={290}
            zoomTo={1.06}
            emphasis={p1}
          />
          <ShotFrame
            src="fi3060-grir-balance.png"
            caption="GR/IR 暂估余额实时追踪与核对（FI3060）"
            delay={30}
            maxHeight={290}
            zoomTo={1.06}
            emphasis={p0}
          />
        </div>
      </div>
    </SlideFrame>
  );
};
