import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { useFocusAmount } from '../components/FocusHighlight';
import { PointCard, ShotFrame } from '../components/MotionPrimitives';

export const P05Pegging: React.FC = () => {
  const p0 = useFocusAmount('p05', 'p0');
  const p1 = useFocusAmount('p05', 'p1');
  const p2 = useFocusAmount('p05', 'p2');

  return (
    <SlideFrame
      slideId="p05"
      kicker="03 · 核心能力②"
      title="全链路溯源与多级半成品匹配追踪"
      lead="10 类单据双向穿透，延期或变更时秒懂影响哪些客户订单与在途供给。"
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
            title="10 类单据双向穿透（图形 / 列表双视图）"
            body="基于独立供需边表（OrderPegging），贯通 SFO / SO / FO / MRP / PLO / MO / PR / PO / OSO / GR，支持查全链、上游需求或下游供给。"
          />
          <PointCard
            delay={24}
            emphasis={p1}
            title="汇总、拆分与跨层半成品匹配追踪"
            body="原生支持 N:1 汇总、1:N 拆分与跨层挂钩；边账随转单、删除、冲销与反过账实时同步，直接驱动 MRP 去重与进度回写。"
          />
          <PointCard
            delay={38}
            emphasis={p2}
            accent="red"
            title="联动三维资料权限过滤"
            body="全链浏览时节点详情仍受公司/工厂/仓库权限控制，范围外自动隐去单号、状态与订单数量，兼顾透明协作与数据保密。"
          />
        </div>

        <ShotFrame
          src="sd03-sales-order-pegging.png"
          caption="销售订单全链路溯源图形视图（SD03 · 虚构示例数据）"
          delay={16}
          maxHeight={620}
          zoomTo={1.08}
          focusOrigin="50% 48%"
          emphasis={Math.max(p0, p1)}
        />
      </div>
    </SlideFrame>
  );
};
