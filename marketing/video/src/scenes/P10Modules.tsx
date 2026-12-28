import type React from 'react';
import { SlideFrame } from '../components/SlideFrame';
import { FocusWrap } from '../components/FocusHighlight';
import { PopCard } from '../components/MotionPrimitives';
import { COLORS, FONT_DISPLAY } from '../theme';

interface ModuleItem {
  code: string;
  name: string;
  desc: string;
}

const ModCard: React.FC<{ item: ModuleItem; red?: boolean }> = ({ item, red = false }) => (
  <div
    style={{
      background: '#ffffff',
      border: '1.5px solid #e2e8f0',
      borderRadius: 12,
      padding: '15px 18px',
      flex: 1,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 7 }}>
      <span
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 14.5,
          fontWeight: 800,
          color: '#ffffff',
          background: red ? COLORS.red : COLORS.blue,
          padding: '3px 10px',
          borderRadius: 7,
          letterSpacing: '0.03em',
        }}
      >
        {item.code}
      </span>
      <span style={{ fontSize: 20, fontWeight: 800, color: COLORS.ink }}>{item.name}</span>
    </div>
    <div style={{ fontSize: 17.5, color: '#475569', lineHeight: 1.5 }}>{item.desc}</div>
  </div>
);

export const P10Modules: React.FC = () => (
  <SlideFrame
    slideId="p10"
    kicker="04 · 九大模块能力全景"
    title="覆盖企业经营核心职能，按岗位授权、按需使用"
    lead="四大分组九大核心模块，从基础资料到财务关账与平台治理无缝衔接。"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 24,
        flex: 1,
        paddingBottom: 20,
      }}
    >
      <PopCard delay={10} style={{ display: 'flex' }}>
        <FocusWrap slideId="p10" target="basis" style={{ display: 'flex', flex: 1 }}>
          <div
            style={{
              flex: 1,
              background: COLORS.soft,
              border: `1.5px solid ${COLORS.line}`,
              borderRadius: 16,
              padding: '22px 26px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.blueDark,
                paddingBottom: 10,
                borderBottom: '2px solid #bfdbfe',
              }}
            >
              <span>基础与主数据</span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>2 模块</span>
            </div>
            <ModCard
              item={{
                code: 'BASIS',
                name: '基础资料',
                desc: '公司管理、工厂管理、部门管理、汇率维护，支撑多组织架构与多币种参数。',
              }}
            />
            <ModCard
              item={{
                code: 'MM',
                name: '物料管理',
                desc: '类别/分类、单位换算、尺码组/颜色/型号、物料资料、变体向导、工厂物料与容差配置。',
              }}
            />
          </div>
        </FocusWrap>
      </PopCard>

      <PopCard delay={22} style={{ display: 'flex' }}>
        <FocusWrap slideId="p10" target="support" style={{ display: 'flex', flex: 1 }}>
          <div
            style={{
              flex: 1,
              background: COLORS.soft,
              border: `1.5px solid ${COLORS.line}`,
              borderRadius: 16,
              padding: '22px 26px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.red,
                paddingBottom: 10,
                borderBottom: '2px solid #fecaca',
              }}
            >
              <span>财务与成本 / 平台与支撑</span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>3 模块</span>
            </div>
            <ModCard
              red
              item={{
                code: 'FI',
                name: '财务会计',
                desc: '总账与日记账、三单匹配与价差/汇差、收付款核销、固定资产全生命周期、成本分摊结算、GR/IR 与关账。',
              }}
            />
            <ModCard
              red
              item={{
                code: 'RPT',
                name: '报表中心',
                desc: '导入/导出中心、管理监测（健康巡检 / 生产日进度）、高清 PDF 单据引擎。',
              }}
            />
            <ModCard
              red
              item={{
                code: 'ADM',
                name: '系统管理',
                desc: '用户/角色/菜单/权限、授权时效与防自提权、三维资料权限范围、系统选项。',
              }}
            />
          </div>
        </FocusWrap>
      </PopCard>

      <PopCard delay={34} style={{ gridColumn: '1 / -1', display: 'flex' }}>
        <FocusWrap slideId="p10" target="chain" style={{ display: 'flex', flex: 1 }}>
          <div
            style={{
              flex: 1,
              background: COLORS.soft,
              border: `1.5px solid ${COLORS.line}`,
              borderRadius: 16,
              padding: '22px 26px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.blueDark,
                paddingBottom: 10,
                borderBottom: '2px solid #bfdbfe',
              }}
            >
              <span>核心业务链</span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>4 模块</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
              <ModCard
                item={{
                  code: 'SD',
                  name: '销售管理',
                  desc: '客户资料、预告(SFO)、销售订单(SO)、交货单(DN)、全链路溯源、明细表与请款单据打印。',
                }}
              />
              <ModCard
                item={{
                  code: 'SCM',
                  name: '采购管理',
                  desc: '供应商与物料供应商、请购(PR)、采购订单(PO)、委外加工订单(OSO 同屏成品与组件)。',
                }}
              />
              <ModCard
                item={{
                  code: 'PP',
                  name: '生产计划',
                  desc: 'BOM 矩阵与低阶码、FO、MRP 参数/排程/快照、PLO/MO、双模式进度导出、MOR 与倒扣异常。',
                }}
              />
              <ModCard
                item={{
                  code: 'WM',
                  name: '仓储管理',
                  desc: '仓库管理(参与 MRP)、GR、PRT/CRT、领退料(SI/SIR)、调拨(ST)、现存量/流水、盘点(PI)、期末结账。',
                }}
              />
            </div>
          </div>
        </FocusWrap>
      </PopCard>
    </div>
  </SlideFrame>
);
