import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { useCurrentFocus, useFocusAmount } from '../components/FocusHighlight';
import { ShotFrame } from '../components/MotionPrimitives';

const PDFS = [
  {
    src: 'sd04-delivery-note-pdf.png',
    caption: '送货单 PDF 输出（SD04 · 矩阵表清晰直出）',
    delay: 12,
    bilingual: false,
  },
  {
    src: 'scm05-outsource-order-pdf.png',
    caption: '委外订购单 PDF 输出（SCM05 · 双语排版）',
    delay: 24,
    bilingual: true,
  },
  {
    src: 'fi3050-receipt-pdf.png',
    caption: '收款单据 PDF 输出（FI3050 · 规范财务版式）',
    delay: 36,
    bilingual: false,
  },
];

export const P09PdfI18n: React.FC = () => {
  const bilingual = useFocusAmount('p09', 'pdf2');
  const focusingBilingual = useCurrentFocus('p09') === 'pdf2';

  return (
    <SlideFrame
      slideId="p09"
      kicker="03 · 核心能力⑥"
      title="专业单据输出与多语言界面"
      lead="高清 PDF 单据引擎直出规范单据；界面原生支持中 / 英 / 越三语切换，关键单据支持双语排版。"
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 32,
          flex: 1,
          alignItems: 'center',
          paddingBottom: 22,
        }}
      >
        {PDFS.map((pdf) => (
          <ShotFrame
            key={pdf.src}
            src={pdf.src}
            caption={pdf.caption}
            delay={pdf.delay}
            maxHeight={610}
            zoomTo={1.05}
            focusOrigin="50% 35%"
            emphasis={pdf.bilingual ? 1 : focusingBilingual ? 1 - bilingual * 0.38 : 1}
            style={{ height: '100%' }}
          />
        ))}
      </div>
    </SlideFrame>
  );
};
