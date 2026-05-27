import React, { useState, useEffect } from 'react'
import { fetchMonthlySummary, fetchDashboard } from '../api'
import { PageShell } from '../components/PageShell'
import { Card } from '../components/Card'
import { SectionHeader } from '../components/SectionHeader'
import { ArrowDownToLine, ArrowUpToLine, ArrowRightLeft, Download, PieChart as PieChartIcon } from 'lucide-react'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from 'recharts'

const COLORS = ['#D35400', '#2E5B3E', '#2B5C7D', '#D49B24', '#7856A1', '#C55F73', '#2B9E9E', '#A47D42', '#639E28', '#8A8A8A']

function CTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[var(--color-border)] rounded-[12px] px-4 py-3 shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
      {label && <p className="text-[11px] text-[var(--color-text-muted)] font-semibold mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-bold flex items-center gap-2" style={{ color: p.color || p.fill }}>
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color || p.fill }}></span>
          {p.name}: ¥{Number(p.value).toFixed(2)}
        </p>
      ))}
    </div>
  )
}

export default function Statistics() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [s, setS] = useState(null)
  const [d, setD] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([fetchMonthlySummary(month), fetchDashboard(month)])
      .then(([sm, dm]) => { setS(sm); setD(dm) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [month])

  if (loading) return (
    <PageShell>
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-[var(--color-border)] border-t-[var(--color-brand)] rounded-full animate-spin" />
      </div>
    </PageShell>
  )
  
  if (!s) return (
    <PageShell>
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <PieChartIcon size={40} className="mx-auto mb-3 text-[var(--color-text-faint)]" />
          <p className="text-[var(--color-text-secondary)] font-medium">暂无数据</p>
        </div>
      </div>
    </PageShell>
  )

  const pieData = s.category_breakdown.map(c => ({ name: c.category, value: c.amount }))
  const today = new Date().toISOString().slice(0, 10)
  const dailyData = s.daily_expenses.filter(x => x.date <= today)
  
  const fixedTotal = d?.fixed_monthly_cost || 328
  const elasticTotal = Math.max(0, (d?.monthly_budget || 2200) - fixedTotal)
  const fixedRatio = (fixedTotal / (d?.monthly_budget || 2200)) * 100

  const fixedPieData = [
    { name: '固定费用', value: fixedTotal },
    { name: '弹性预算', value: elasticTotal },
  ]

  return (
    <PageShell 
      title="统计分析" 
      action={
        <div className="flex gap-3">
          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="px-4 py-2 bg-white rounded-xl border border-[var(--color-border)] text-sm font-medium outline-none"
          />
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm font-medium hover:bg-[var(--color-bg-hover)] transition-colors">
             <Download size={16} /> 导出报表
          </button>
        </div>
      }
    >
      {/* Horizontal Summary Panel */}
      <Card noPadding className="mb-8 overflow-hidden border-[var(--color-border)] flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-[var(--color-border-light)] shadow-sm">
        <div className="flex-1 p-6 flex flex-col justify-center">
          <div className="text-xs font-semibold text-[var(--color-text-secondary)] mb-1 flex items-center gap-1.5">
            <ArrowDownToLine size={14} className="text-[#2E5B3E]"/> 收入总计
          </div>
          <div className="text-3xl font-black tracking-tight text-[var(--color-text)]">
            ¥{s.total_income.toLocaleString('zh-CN', { minimumFractionDigits: 0 })}
          </div>
          <div className="text-xs text-[var(--color-text-muted)] font-medium mt-1">较上月 ↑ 12.6%</div>
        </div>
        
        <div className="flex-1 p-6 flex flex-col justify-center">
          <div className="text-xs font-semibold text-[var(--color-text-secondary)] mb-1 flex items-center gap-1.5">
            <ArrowUpToLine size={14} className="text-[#D35400]"/> 支出总计
          </div>
          <div className="text-3xl font-black tracking-tight text-[var(--color-text)]">
            ¥{s.total_expense.toLocaleString('zh-CN', { minimumFractionDigits: 0 })}
          </div>
          <div className="text-xs text-[var(--color-text-muted)] font-medium mt-1">较上月 ↑ 8.3%</div>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-center">
          <div className="text-xs font-semibold text-[var(--color-text-secondary)] mb-1 flex items-center gap-1.5">
            <ArrowRightLeft size={14} className="text-[var(--color-brand)]"/> 净额汇总
          </div>
          <div className="text-3xl font-black tracking-tight text-[var(--color-text)]">
            ¥{s.net.toLocaleString('zh-CN', { minimumFractionDigits: 0 })}
          </div>
          <div className="text-xs text-[var(--color-text-muted)] font-medium mt-1">较上月 ↑ 17.8%</div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-8">
        <Card className="lg:col-span-2 !p-7">
          <SectionHeader title="支出类别占比" />

          <div className="relative h-[260px] flex items-center justify-center">
            {pieData.length === 0 ? (
              <p className="text-center text-sm font-medium text-[var(--color-text-faint)]">暂无数据</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={75}
                      outerRadius={105}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CTip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xs text-[var(--color-text-muted)] font-medium">总支出</span>
                  <span className="text-2xl font-bold tracking-tight text-[var(--color-text)]">¥{s.total_expense.toFixed(0)}</span>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-3 mt-6">
            {pieData.slice(0, 6).map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs font-medium text-[var(--color-text-secondary)]">
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[idx % COLORS.length] }} />
                  <span className="truncate">{item.name}</span>
                </div>
                <span className="shrink-0 font-bold tabular-nums">{((item.value / s.total_expense) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-3 !p-7">
          <SectionHeader title="每日支出趋势" />
          
          <div className="h-[300px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-brand)" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="var(--color-brand)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-light)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={v => v.split('-')[2]}
                  tick={{ fontSize: 11, fill: 'var(--color-text-muted)', fontWeight: 500 }}
                  axisLine={{ stroke: 'var(--color-border-light)' }}
                  tickLine={false}
                  dy={10}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--color-text-muted)', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  dx={-10}
                />
                <Tooltip content={<CTip />} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  name="支出"
                  stroke="var(--color-brand)"
                  strokeWidth={3}
                  fill="url(#areaColor)"
                  dot={{ r: 0 }}
                  activeDot={{ r: 6, fill: '#fff', stroke: 'var(--color-brand)', strokeWidth: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="!p-7">
          <SectionHeader title="收入支出对比" />

          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s.income_vs_expense} barSize={28} barGap={8} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-light)" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: 'var(--color-text-secondary)', fontWeight: 600 }}
                  axisLine={{ stroke: 'var(--color-border-light)' }}
                  tickLine={false}
                  dy={10}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CTip />} cursor={{fill: 'var(--color-bg-hover)', opacity: 0.4}} />
                <Bar dataKey="value" name="金额" radius={[6, 6, 0, 0]}>
                  <Cell fill="#2E5B3E" />
                  <Cell fill="#D35400" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="!p-7 flex flex-col justify-between">
          <SectionHeader title="固定费用占比" />

          <div className="relative h-[180px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fixedPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill="#D49B24" />
                  <Cell fill="var(--color-border-light)" />
                </Pie>
                <Tooltip content={<CTip />} />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[11px] text-[var(--color-text-muted)] font-medium">总支出</span>
              <span className="text-xl font-bold tracking-tight text-[var(--color-text)]">¥{s.total_expense.toFixed(0)}</span>
            </div>
          </div>

          <div className="space-y-3 mt-4">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2 text-[var(--color-text-secondary)] font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D49B24]" />
                <span>固定费用 {fixedRatio.toFixed(0)}%</span>
              </div>
              <span className="font-bold tabular-nums text-[var(--color-text)]">¥{fixedTotal}</span>
            </div>
            
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2 text-[var(--color-text-secondary)] font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-border-light)]" />
                <span>弹性预算 {(100 - fixedRatio).toFixed(0)}%</span>
              </div>
              <span className="font-bold tabular-nums text-[var(--color-text)]">¥{elasticTotal}</span>
            </div>
          </div>
        </Card>

        <Card className="!p-7 flex flex-col">
          <SectionHeader title="预算使用率" />

          <div className="flex flex-col items-center justify-center flex-1 space-y-6">
            <div className="relative w-[150px] h-[150px]">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-bg-muted)" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#2E5B3E"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.min(100, s.budget_usage) * 2.63} 263`}
                  transform="rotate(-90 50 50)"
                  style={{ transition: 'stroke-dasharray 1s ease-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-[var(--color-text)] tracking-tight">{s.budget_usage.toFixed(0)}%</span>
                <span className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] font-bold">已使用</span>
              </div>
            </div>

            <div className="text-center w-full bg-[var(--color-bg-alt)] border border-[var(--color-border-light)] rounded-[16px] py-4">
              <div className="text-sm font-bold text-[var(--color-text-secondary)]">¥{s.total_expense.toFixed(0)} / ¥{d?.monthly_budget || 2200}</div>
              <div className="text-xs text-[var(--color-brand)] font-bold mt-1.5 flex items-center justify-center gap-1">
                ✓ 预算使用良好
              </div>
            </div>
          </div>
        </Card>
      </div>
    </PageShell>
  )
}