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
  /** 口播完整文案（口语化短句；字幕按句号/分号拆分。英文缩写留给画面，口播用中文说法） */
  script: string;
  /** 未生成配音音频时的默认展示时长（秒） */
  defaultDurationSec: number;
  /** 是否在底部显示动态字幕条（封面/封底默认隐藏以保持干净） */
  showCaption?: boolean;
  /** 讲解跟随：按 cue 字数分配该页时长，focus 对应画面区块 */
  beats?: SlideBeat[];
}

export interface SlideBeat {
  focus: string;
  cue: string;
}

export interface TimedBeat {
  focus: string;
  startFrame: number;
  endFrame: number;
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
    defaultDurationSec: 8,
    showCaption: false,
    script: 'Lychee ERP，帮您把组织、业务和财务连在一起，建成企业自己的数字化核心。',
  },
  {
    id: 'p02',
    index: 2,
    title: '四大经营价值',
    defaultDurationSec: 16,
    showCaption: true,
    script:
      '业务一大，表格一散，最容易出现数据不准、库存积压，还有协同变慢。Lychee ERP 抓住四件事。资料要准，库存和损耗要降下来，生产和协同要更快，业务和财务还要同源、可控。',
    beats: [
      { focus: 'intro', cue: '业务一大，表格一散，最容易出现数据不准、库存积压，还有协同变慢。Lychee ERP 抓住四件事。' },
      { focus: 'v0', cue: '资料要准，' },
      { focus: 'v1', cue: '库存和损耗要降下来，' },
      { focus: 'v2', cue: '生产和协同要更快，' },
      { focus: 'v3', cue: '业务和财务还要同源、可控。' },
    ],
  },
  {
    id: 'p03',
    index: 3,
    title: '全景蓝图',
    defaultDurationSec: 16,
    showCaption: true,
    script:
      '整套系统分成三层。中间一层，把主数据、接单、物料需求计划、执行协同、仓储收发和财务关账，串成一条业务闭环。上面一层，用来做溯源、快照、巡检和报表。下面一层，靠多组织、三维权限和操作留痕托住。',
    beats: [
      { focus: 'intro', cue: '整套系统分成三层。' },
      { focus: 'step0', cue: '中间一层，把主数据、' },
      { focus: 'step1', cue: '接单、' },
      { focus: 'step2', cue: '物料需求计划、' },
      { focus: 'step3', cue: '执行协同、' },
      { focus: 'step4', cue: '仓储收发' },
      { focus: 'step5', cue: '和财务关账，串成一条业务闭环。' },
      { focus: 'top', cue: '上面一层，用来做溯源、快照、巡检和报表。' },
      { focus: 'bot', cue: '下面一层，靠多组织、三维权限和操作留痕托住。' },
    ],
  },
  {
    id: 'p04',
    index: 4,
    title: '统一主数据与深层多级 BOM',
    defaultDurationSec: 18,
    showCaption: true,
    script:
      '先看主数据和多层物料清单。系统可以用向导批量生成物料变体，一次支持 1 到 200 个。物料清单也能按矩阵批量写入，单批最多一万条明细，并支持四种组件匹配方式。再加上动态低阶码和防环检测，最高可以展开 100 层，损耗率精确到 6 位小数。',
    beats: [
      { focus: 'intro', cue: '先看主数据和多层物料清单。' },
      { focus: 'p0', cue: '系统可以用向导批量生成物料变体，一次支持 1 到 200 个。' },
      { focus: 'p1', cue: '物料清单也能按矩阵批量写入，单批最多一万条明细，并支持四种组件匹配方式。' },
      { focus: 'p2', cue: '再加上动态低阶码和防环检测，最高可以展开 100 层，损耗率精确到 6 位小数。' },
    ],
  },
  {
    id: 'p05',
    index: 5,
    title: '全链路溯源与匹配追踪',
    defaultDurationSec: 17,
    showCaption: true,
    script:
      '执行过程中，系统用独立的供需关系，把十类核心单据串起来。图形和列表两种视图，都能双向穿透。无论是汇总、拆分，还是跨层追踪半成品，一旦延期或变更，都能马上看出会影响哪些客户订单。节点详情也会按三维资料权限过滤。',
    beats: [
      { focus: 'p0', cue: '执行过程中，系统用独立的供需关系，把十类核心单据串起来。图形和列表两种视图，都能双向穿透。' },
      { focus: 'p1', cue: '无论是汇总、拆分，还是跨层追踪半成品，一旦延期或变更，都能马上看出会影响哪些客户订单。' },
      { focus: 'p2', cue: '节点详情也会按三维资料权限过滤。' },
    ],
  },
  {
    id: 'p06',
    index: 6,
    title: 'MRP 运算引擎与可解释性',
    defaultDurationSec: 18,
    showCaption: true,
    script:
      '物料需求计划，是整套系统的计划大脑。它会自动扣掉已经完工、但还没出货的占用。对已经追溯过的供给，只计算结余。这样既能防止漏料，也能防止重复采购。参数可以五级继承，并支持三种批量策略。每次运算还会冻结物料快照、数量桥和两档例外码，每条建议都能回头查清楚。',
    beats: [
      { focus: 'intro', cue: '物料需求计划，是整套系统的计划大脑。' },
      { focus: 'p0', cue: '它会自动扣掉已经完工、但还没出货的占用。对已经追溯过的供给，只计算结余。这样既能防止漏料，也能防止重复采购。' },
      { focus: 'p1', cue: '参数可以五级继承，并支持三种批量策略。' },
      { focus: 'p2', cue: '每次运算还会冻结物料快照、数量桥和两档例外码，每条建议都能回头查清楚。' },
    ],
  },
  {
    id: 'p07',
    index: 7,
    title: '工单管控与防错减废',
    defaultDurationSec: 18,
    showCaption: true,
    script:
      '到了车间和委外，工单用料会自动冻结，也允许手工补行。委外加工单可以同屏管理成品和发料组件。倒扣料如果短缺，会集中进入异常清单。结案前，容差会拦住不合规的单据。再加上双模式工单进度报表，齐套率和欠料明细可以直接带到进度会。',
    beats: [
      { focus: 'p0', cue: '到了车间和委外，工单用料会自动冻结，也允许手工补行。委外加工单可以同屏管理成品和发料组件。' },
      { focus: 'p1', cue: '倒扣料如果短缺，会集中进入异常清单。结案前，容差会拦住不合规的单据。' },
      { focus: 'p2', cue: '再加上双模式工单进度报表，齐套率和欠料明细可以直接带到进度会。' },
    ],
  },
  {
    id: 'p08',
    index: 8,
    title: '业财一体与高效关账',
    defaultDurationSec: 17,
    showCaption: true,
    script:
      '财务和业务用的是同一套数据。收货单可以一键转成应付发票，完成三单匹配，并自动拆开过账价差和汇差。还没清掉的收货，也能实时追踪。系统还支持先收款再核销、按规则自动生成凭证、固定资产全生命周期管理，以及库存和财务双重关账。',
    beats: [
      { focus: 'intro', cue: '财务和业务用的是同一套数据。' },
      { focus: 'p0', cue: '收货单可以一键转成应付发票，完成三单匹配，并自动拆开过账价差和汇差。还没清掉的收货，也能实时追踪。' },
      { focus: 'p1', cue: '系统还支持先收款再核销、按规则自动生成凭证、固定资产全生命周期管理，' },
      { focus: 'p2', cue: '以及库存和财务双重关账。' },
    ],
  },
  {
    id: 'p09',
    index: 9,
    title: '专业单据输出与多语言',
    defaultDurationSec: 13,
    showCaption: true,
    script:
      '对外协作时，高清单据引擎可以直接打出复杂矩阵表和样图。系统界面支持中文、英文和越南文切换。关键对外单据也能做双语排版，跨区域沟通会更顺。',
    beats: [
      { focus: 'all', cue: '对外协作时，高清单据引擎可以直接打出复杂矩阵表和样图。系统界面支持中文、英文和越南文切换。' },
      { focus: 'pdf2', cue: '关键对外单据也能做双语排版，跨区域沟通会更顺。' },
    ],
  },
  {
    id: 'p10',
    index: 10,
    title: '九大核心模块全景',
    defaultDurationSec: 14,
    showCaption: true,
    script:
      '系统按四大分组，覆盖九大核心模块。包括基础资料、物料、销售、采购、生产计划、仓储、财务会计、报表中心和系统管理。权限可以按岗位精细授权，模块也可以按需启用。',
    beats: [
      { focus: 'intro', cue: '系统按四大分组，覆盖九大核心模块。' },
      { focus: 'basis', cue: '包括基础资料、物料、' },
      { focus: 'chain', cue: '销售、采购、生产计划、仓储、' },
      { focus: 'support', cue: '财务会计、报表中心和系统管理。权限可以按岗位精细授权，模块也可以按需启用。' },
    ],
  },
  {
    id: 'p11',
    index: 11,
    title: '平台治理与资料安全',
    defaultDurationSec: 17,
    showCaption: true,
    script:
      '在安全这一层，人事和信息化职责分开。系统内置防自提权防线，授权也可以设有效期。公司、工厂、仓库的三维资料权限，由后端自动拦截。再加上健康巡检、生产日进度、导入导出中心和关键操作记录，长期运行会更安心。',
    beats: [
      { focus: 'p0', cue: '在安全这一层，人事和信息化职责分开。系统内置防自提权防线，授权也可以设有效期。' },
      { focus: 'p1', cue: '公司、工厂、仓库的三维资料权限，由后端自动拦截。' },
      { focus: 'p2', cue: '再加上健康巡检、生产日进度、导入导出中心和关键操作记录，长期运行会更安心。' },
    ],
  },
  {
    id: 'p12',
    index: 12,
    title: '封底 · 开启体验',
    defaultDurationSec: 10,
    showCaption: false,
    script: '严谨架构，持续打磨，长期同行。欢迎打开演示环境，体验完整业务闭环，或扫码预约演示。',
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

export function getSlideBeats(id: SlideId, totalFrames: number): TimedBeat[] {
  const slide = getSlideById(id);
  const defs = slide.beats ?? [];
  if (defs.length === 0) return [];

  const startOffset = Math.min(10, Math.floor(totalFrames * 0.04));
  const endPadding = Math.min(18, Math.floor(totalFrames * 0.05));
  const usableFrames = Math.max(totalFrames - startOffset - endPadding, 1);
  const totalWeight = defs.reduce((acc, beat) => acc + Math.max(beat.cue.length, 4), 0);

  let cursor = startOffset;
  return defs.map((beat, idx) => {
    const weight = Math.max(beat.cue.length, 4);
    const span =
      idx === defs.length - 1
        ? startOffset + usableFrames - cursor
        : Math.max(1, Math.round((usableFrames * weight) / totalWeight));
    const timed = {
      focus: beat.focus,
      startFrame: cursor,
      endFrame: cursor + span,
    };
    cursor += span;
    return timed;
  });
}

export function isIntroFocus(focus: string): boolean {
  return focus === 'intro' || focus === 'all';
}

export function focusMatches(current: string, target: string): boolean {
  if (isIntroFocus(current)) return true;
  if (current === target) return true;
  if (target === 'mid' && current.startsWith('step')) return true;
  return false;
}
