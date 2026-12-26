import audioManifestRaw from './audio-manifest.json';
import { AUDIO_TAIL_SECONDS, VIDEO_FPS } from '../theme';

export type SlideId =
  | 'p01'
  | 'p02'
  | 'p03'
  | 'p04'
  | 'p05'
  | 'p06'
  | 'p07'
  | 'p08'
  | 'p09'
  | 'p10'
  | 'p11'
  | 'p12';

export interface SlideNarration {
  id: SlideId;
  index: number;
  title: string;
  /** 口播完整文案（可直接送给 TTS，按句号/分号拆分做字幕） */
  script: string;
  /** 未生成配音音频时的默认展示时长（秒） */
  defaultDurationSec: number;
  /** 是否在底部显示动态字幕条（封面/封底默认隐藏以保持干净） */
  showCaption?: boolean;
}

export interface AudioManifestEntry {
  file: string;
  durationSec: number;
}

export const AUDIO_MANIFEST = audioManifestRaw as Partial<Record<SlideId, AudioManifestEntry>>;

/**
 * 12 页口播分镜稿（严格对齐 marketing/03-系统核心价值.md V1.0 与 deck/deck.html）
 * 不包含任何虚构量化数据、案例或公司简介。
 */
export const SLIDE_NARRATIONS: SlideNarration[] = [
  {
    id: 'p01',
    index: 1,
    title: '封面 · 数字化核心',
    defaultDurationSec: 7.5,
    showCaption: false,
    script: 'Lychee ERP，构建您企业的数字化核心，连接组织、业务与财务的一体化系统。',
  },
  {
    id: 'p02',
    index: 2,
    title: '四大经营价值',
    defaultDurationSec: 15,
    showCaption: true,
    script:
      '当业务规模扩大，分散表格和人工汇总最容易带来数据失真、库存积压和协同低效。Lychee ERP 围绕四大经营价值建立闭环：让资料准确可信、减少库存积压与损耗浪费、提升生产与协同效率，同时实现业财同源与安全可控。',
  },
  {
    id: 'p03',
    index: 3,
    title: '全景蓝图',
    defaultDurationSec: 14,
    showCaption: true,
    script:
      '系统采用三层一体架构。中层打通从主数据、接单、MRP 运算、执行协同、仓储收发到财务关账的六步业务闭环；顶层沉淀溯源、快照、巡检与报表洞察；底层由多组织架构、三维权限与操作留痕牢牢支撑。',
  },
  {
    id: 'p04',
    index: 4,
    title: '统一主数据与深层多级 BOM',
    defaultDurationSec: 16,
    showCaption: true,
    script:
      '首先是统一主数据与深层多级 BOM。向导式批量生成 SKU 变体，单次支持 1 到 200 个；BOM 矩阵单批最多写入一万条明细，并支持四种组件匹配模式。配合动态低阶码与防环检测，最高支持 100 层嵌套展开，损耗率精确到 6 位小数。',
  },
  {
    id: 'p05',
    index: 5,
    title: '全链路溯源与匹配追踪',
    defaultDurationSec: 15,
    showCaption: true,
    script:
      '在执行过程中，系统通过独立供需边表贯通十类核心单据，提供图形与列表双视图双向穿透。无论是汇总、拆分还是跨层半成品追踪，延期或变更时都能秒懂影响哪些客户订单，并且节点详情严格联动三维资料权限。',
  },
  {
    id: 'p06',
    index: 6,
    title: 'MRP 运算引擎与可解释性',
    defaultDurationSec: 16,
    showCaption: true,
    script:
      '作为计划大脑，MRP 引擎自动扣除已完工未出货占用，并对已追溯供给仅计结余，既防漏料又防重复采购。支持五级参数继承与三大批量策略，并自动冻结物料快照、数量桥与两档例外码，让每一条建议都清晰可回溯。',
  },
  {
    id: 'p07',
    index: 7,
    title: '工单管控与防错减废',
    defaultDurationSec: 16,
    showCaption: true,
    script:
      '进入车间与委外环节，工单用料自动冻结并支持手工补行，委外加工单同屏管理成品与发料组件。倒扣料短缺集中进入异常处理清单，结案前由容差硬性拦截。配合双模式工单进度报表，齐套率与欠料明细直达进度会。',
  },
  {
    id: 'p08',
    index: 8,
    title: '业财一体与高效关账',
    defaultDurationSec: 15,
    showCaption: true,
    script:
      '财务侧与业务同源对齐。收货单一键转应付发票完成三单匹配，自动拆分过账价差与汇差，并实时追踪 GR/IR 余额。支持先资金后核销、规则自动凭证、固定资产全生命周期管理，以及库存与财务双重关账控制。',
  },
  {
    id: 'p09',
    index: 9,
    title: '专业单据输出与多语言',
    defaultDurationSec: 11,
    showCaption: true,
    script:
      '在对外协作上，高清 PDF 单据引擎支持复杂矩阵表与样图规范直出。系统界面原生支持中、英、越三语切换，关键对外单据支持双语排版，跨区域沟通顺畅清晰。',
  },
  {
    id: 'p10',
    index: 10,
    title: '九大核心模块全景',
    defaultDurationSec: 13,
    showCaption: true,
    script:
      '系统覆盖四大分组、九大核心模块，涵盖基础资料、物料、销售、采购、生产计划、仓储、财务会计、报表中心与系统管理，按岗位精细授权，按需启用。',
  },
  {
    id: 'p11',
    index: 11,
    title: '平台治理与资料安全',
    defaultDurationSec: 15,
    showCaption: true,
    script:
      '在安全治理底层，系统内置 HR 与 IT 职责分离自治闭环、三大防自提权硬防线与授权有效期；公司、工厂、仓库三维资料权限由后端自动拦截，配合健康巡检、生产日进度、异步导入导出中心与关键状态操作记录，长期运行安心可控。',
  },
  {
    id: 'p12',
    index: 12,
    title: '封底 · 开启体验',
    defaultDurationSec: 9.5,
    showCaption: false,
    script:
      '严谨架构，持续打磨，长期同行。欢迎访问 footwear-demo.lycheetech.com 体验完整业务闭环，或扫码预约演示。',
  },
];

export function getSlideDurationSec(id: SlideId): number {
  const audio = AUDIO_MANIFEST[id];
  if (audio && audio.durationSec > 0) {
    return audio.durationSec + AUDIO_TAIL_SECONDS;
  }
  const slide = SLIDE_NARRATIONS.find((s) => s.id === id);
  return slide?.defaultDurationSec ?? 12;
}

export function getSlideDurationFrames(id: SlideId): number {
  return Math.max(Math.round(getSlideDurationSec(id) * VIDEO_FPS), VIDEO_FPS * 4);
}

/**
 * 将一段口播文案按标点拆成适合屏幕底部展示的短句字幕，并按字数比例分配起止帧。
 */
export function splitCaptionSegments(
  script: string,
  totalFrames: number,
): Array<{ text: string; startFrame: number; endFrame: number }> {
  const rawParts = script
    .split(/(?<=[。！？；])/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Merge very short fragments or split very long sentences on commas
  const parts: string[] = [];
  for (const part of rawParts) {
    if (part.length > 44) {
      const subParts = part
        .split(/(?<=[，,])/)
        .map((s) => s.trim())
        .filter(Boolean);
      let buffer = '';
      for (const sp of subParts) {
        if ((buffer + sp).length <= 36) {
          buffer += sp;
        } else {
          if (buffer) parts.push(buffer);
          buffer = sp;
        }
      }
      if (buffer) parts.push(buffer);
    } else {
      parts.push(part);
    }
  }

  if (parts.length === 0) return [];

  const startOffset = Math.min(10, Math.floor(totalFrames * 0.04));
  const endPadding = Math.min(18, Math.floor(totalFrames * 0.05));
  const usableFrames = Math.max(totalFrames - startOffset - endPadding, 1);
  const totalWeight = parts.reduce((acc, p) => acc + Math.max(p.length, 4), 0);

  let cursor = startOffset;
  return parts.map((text, idx) => {
    const weight = Math.max(text.length, 4);
    const span =
      idx === parts.length - 1
        ? startOffset + usableFrames - cursor
        : Math.max(1, Math.round((usableFrames * weight) / totalWeight));
    const seg = {
      text: text.replace(/[。；，,]$/, ''),
      startFrame: cursor,
      endFrame: cursor + span,
    };
    cursor += span;
    return seg;
  });
}

export function getSlideById(id: SlideId): SlideNarration {
  const found = SLIDE_NARRATIONS.find((s) => s.id === id);
  if (!found) {
    throw new Error(`Unknown slide id: ${id}`);
  }
  return found;
}
