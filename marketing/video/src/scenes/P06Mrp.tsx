import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { useFocusAmount } from '../components/FocusHighlight';
import { PointCard, ShotFrame } from '../components/MotionPrimitives';

export const P06Mrp: React.FC = () => {
  const p0 = useFocusAmount('p06', 'p0');
  const p1 = useFocusAmount('p06', 'p1');
  const p2 = useFocusAmount('p06', 'p2');

  return (
    <SlideFrame
      slideId="p06"
      kicker="03 · 核心能力③"
      title="MRP 运算引擎与供需可解释性"
      lead="既算得准、省库存，也能说清每一条建议的来龙去脉。"
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '560px 1fr',
          gap: 44,
          flex: 1,
          minHeight: 0,
          alignItems: 'center',
          paddingBottom: 18,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <PointCard
            delay={10}
            emphasis={p0}
            title="精确供需平衡，防漏料也防重复积压"
            body="自动扣除「销售订单已完工未出货」占用库存；已由工厂订单追溯覆盖的工单/委外数量仅计结余，避免重复采购与资金占用。"
          />
          <PointCard
            delay={24}
            emphasis={p1}
            title="5 级参数继承与灵活批量策略"
            body="按「工厂+物料 → 物料 → 工厂 → 全局 → 系统默认」解析；支持逐批(LFL)、固定批量(FOQ)、期间批量(POQ)、提前期倒推与定时排程。"
          />
          <PointCard
            delay={38}
            emphasis={p2}
            accent="red"
            title="冻结快照、建议数量桥与两档例外码"
            body="每次运算自动冻结物料快照、供需时间轴与 ACTION / INFO 例外码；即使后续数据变更，历史运算结论仍完整可回溯。"
          />
        </div>

        <ShotFrame
          src="pp05-mrp-run-history.png"
          caption="MRP 运算历史与供需追踪视图（PP05 · 虚构示例数据）"
          delay={16}
          maxHeight={620}
          zoomTo={1.07}
          focusOrigin="50% 42%"
          emphasis={Math.max(p0, p2)}
        />
      </div>
    </SlideFrame>
  );
};
