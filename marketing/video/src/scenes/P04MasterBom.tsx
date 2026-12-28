import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { useFocusAmount } from '../components/FocusHighlight';
import { PointCard, ShotFrame, StatChip } from '../components/MotionPrimitives';

export const P04MasterBom: React.FC = () => {
  const p0 = useFocusAmount('p04', 'p0');
  const p1 = useFocusAmount('p04', 'p1');
  const p2 = useFocusAmount('p04', 'p2');

  return (
    <SlideFrame
      slideId="p04"
      kicker="03 · 核心能力①"
      title="统一主数据与深层多级 BOM"
      lead="高复杂度规格建档不再繁琐，深层半成品嵌套结构轻松驾驭。"
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '650px 1fr',
          gap: 44,
          flex: 1,
          minHeight: 0,
          alignItems: 'center',
          paddingBottom: 18,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <PointCard
            delay={10}
            emphasis={p0}
            title="向导式多维变体生成 SKU"
            body="统一多组织与物料分类/单位换算；勾选规格、颜色、尺码、型号等属性组合，单次事务批量生成 1～200 个 SKU 变体与工厂物料档案。"
          />
          <PointCard
            delay={22}
            emphasis={p1}
            title="BOM 矩阵批量建档与 4 种匹配模式"
            body="按产品型号矩阵批量预览与生成 BOM，自动跳过已存在版本；支持固定料、同色、同码、同色同码匹配与按码用量，单批最高写入 10,000 条明细。"
          />
          <PointCard
            delay={34}
            emphasis={p2}
            accent="red"
            title="动态低阶码引擎与循环依赖检测"
            body="已审核有效 BOM 自动重算低阶码（LLC），底层动态展开并内置防环检测；最高支持 100 层嵌套下钻，损耗率保留 6 位小数精度。"
          />
          <div style={{ display: 'flex', gap: 16, marginTop: 4 }}>
            <StatChip value="1～200" label="单次 SKU 变体" delay={44} emphasis={p0} />
            <StatChip value="200×50" label="单批 BOM 矩阵" delay={52} emphasis={p1} />
            <StatChip value="100 层" label="最大下钻深度" delay={60} emphasis={p2} />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            justifyContent: 'center',
            height: '100%',
          }}
        >
          <ShotFrame
            src="mm08-material-variants.png"
            caption="多维变体向导批量建档（MM08 · 虚构示例数据）"
            delay={16}
            maxHeight={300}
            zoomTo={1.06}
            focusOrigin="45% 45%"
            emphasis={p0}
          />
          <ShotFrame
            src="pp01-bom-variants.png"
            caption="BOM 变体矩阵预览与批量生成（PP01 · 虚构示例数据）"
            delay={30}
            maxHeight={260}
            zoomTo={1.07}
            focusOrigin="50% 45%"
            emphasis={Math.max(p1, p2)}
          />
        </div>
      </div>
    </SlideFrame>
  );
};
