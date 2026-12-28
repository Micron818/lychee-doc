import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { useFocusAmount } from '../components/FocusHighlight';
import { PointCard, ShotFrame } from '../components/MotionPrimitives';

export const P07WorkOrder: React.FC = () => {
  const p0 = useFocusAmount('p07', 'p0');
  const p1 = useFocusAmount('p07', 'p1');
  const p2 = useFocusAmount('p07', 'p2');

  return (
    <SlideFrame
      slideId="p07"
      kicker="03 · 核心能力④"
      title="工单管控、内外协闭环与防错减废"
      lead="把用料、委外、损耗与进度都管在明处，从制度上减少浪费与停线。"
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
            title="用料冻结补行与 OSO 委外同屏跟踪"
            body="转单冻结工单独立用料清单（不回写 BOM）并支持手工补行；委外加工订单(OSO)同屏维护加工成品与发料组件，区分自备料与厂供料。"
          />
          <PointCard
            delay={24}
            emphasis={p1}
            accent="red"
            title="倒扣料短缺集中处理与冻结容差拦截"
            body="发料仓短缺差额自动进入「倒扣料异常处理」清单；工单冻结少交/少发容差，结案前强制拦截在途报工与未清异常。"
          />
          <PointCard
            delay={38}
            emphasis={p2}
            title="双模式工单进度报表（直达进度会）"
            body="并存扁平欠料清单与固定版式双 Sheet 进度报表，主表直观呈现齐套状态、齐套率与欠料项数，辅表自动列出组件需求明细。"
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            justifyContent: 'center',
            height: '100%',
          }}
        >
          <ShotFrame
            src="scm05-outsource-order.png"
            caption="委外加工订单(OSO)成品与发料组件同屏管理（SCM05）"
            delay={14}
            maxHeight={330}
            zoomTo={1.06}
            focusOrigin="50% 42%"
            emphasis={p0}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <ShotFrame
              src="wm09-stock-tx-outsource.png"
              caption="委外仓发料与倒冲流水（WM09）"
              delay={28}
              maxHeight={230}
              zoomTo={1.07}
              emphasis={p1}
            />
            <ShotFrame
              src="pp08-mor-stock-allocation.png"
              caption="产量回馈与库存分配（PP08）"
              delay={38}
              maxHeight={230}
              zoomTo={1.07}
              emphasis={Math.max(p1, p2)}
            />
          </div>
        </div>
      </div>
    </SlideFrame>
  );
};
