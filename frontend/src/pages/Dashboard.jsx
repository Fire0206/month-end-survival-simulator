import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { fetchDashboard, fetchAlerts } from '../api'

const RISK_CONFIG = {
  safe:    { label: '安全', color: 'var(--color-safe)', bg: 'var(--color-safe-bg)', bg2: 'var(--color-safe-bg2)' },
  warning: { label: '预警', color: 'var(--color-warning)', bg: 'var(--color-warning-bg)', bg2: 'var(--color-warning-bg2)' },
  danger:  { label: '危险', color: 'var(--color-danger)', bg: 'var(--color-danger-bg)', bg2: 'var(--color-danger-bg2)' },
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchDashboard(), fetchAlerts()])
      .then(([d, a]) => { setData(d); setAlerts(a) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[var(--color-border)] border-t-[var(--color-brand)] rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-[var(--color-text-muted)]">加载中…</p>
      </div>
    </div>
  )
  if (!data) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="text-center">
        <p className="text-4xl mb-3">📊</p>
        <p className="text-[var(--color-text-secondary)] font-medium">暂无数据</p>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">请在侧边栏点击加载示例数据</p>
      </div>
    </div>
  )

  const budgetPct = data.monthly_budget > 0 ? (data.total_expense / data.monthly_budget * 100) : 0
  const fixedRatio = data.monthly_budget > 0 ? (data.fixed_monthly_cost / data.monthly_budget * 100) : 0
  const emgPct = data.emergency_target > 0 ? Math.min(100, (data.emergency_balance / data.emergency_target) * 100) : 0

  // Circular gauge config
  const r = 38
  const circumference = 2 * Math.PI * r
  const scorePct = Math.min(100, Math.max(0, data.health_score)) / 100
  const offset = circumference * (1 - scorePct)

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="header-container">
        <div className="header-title-block">
          <h1>生存状态</h1>
          <p>{data.month} · 距月底还有 {data.remaining_days} 天</p>
        </div>
        <div className="header-actions">
          <button className="date-selector-btn">
            <span>2026年 05月</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </button>
          <Link to="/budget" className="config-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
            <span>预算设置</span>
          </Link>
        </div>
      </div>

      {/* Main Grid: Left Gauge Card + Right Metrics Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Health Score Card */}
        <div className="lg:col-span-2 card-new relative overflow-hidden flex flex-col justify-between min-h-[300px]" style={{
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFAF8 100%)'
        }}>
          {/* Decorative image background */}
          <div className="absolute right-0 bottom-0 left-0 h-[140px] opacity-15 pointer-events-none">
            <img src="/sidebar-landscape.png" alt="" className="w-full h-full object-cover" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 flex-1">
            {/* Left Gauge */}
            <div className="flex flex-col items-center shrink-0">
              <div className="relative w-[150px] h-[150px]">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-bg-muted)" strokeWidth="6" />
                  <circle
                    cx="50" cy="50" r={r} fill="none"
                    stroke="var(--color-brand)" strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[12px] text-gray-400 font-medium">财务健康分</span>
                  <span className="text-[38px] font-bold text-[var(--color-brand)] -mt-1">{data.health_score}</span>
                  <span className="badge-txn bg-[var(--color-brand-bg)] text-[var(--color-brand)] text-[10.5px] px-2 py-0.5 mt-0.5 rounded-full font-bold">
                    良好
                  </span>
                </div>
              </div>
            </div>

            {/* Middle text & Status */}
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div>
                <h2 className="text-[20px] font-bold text-[var(--color-text)]">状态稳健，继续保持</h2>
                <p className="text-[13px] text-[var(--color-text-secondary)] mt-1">
                  预算使用 {budgetPct.toFixed(0)}%，一切尽在掌控中。
                </p>
              </div>

              {/* Bottom 3 Mini Badges */}
              <div className="flex flex-wrap items-center gap-4 justify-center md:justify-start pt-2">
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--color-text-secondary)]">
                  <span className="text-gray-400">🛡️</span>
                  <span>安全日均额度 <strong className="text-[var(--color-text)]">¥{data.safe_daily_spend.toFixed(0)}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--color-text-secondary)]">
                  <span className="text-gray-400">⌛</span>
                  <span>还能撑 <strong className="text-[var(--color-text)]">{data.survive_days.toFixed(0)} 天</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--color-text-secondary)]">
                  <span className="text-gray-400">📈</span>
                  <span>近7日日均 <strong className="text-[var(--color-text)]">¥{data.recent_daily_avg.toFixed(0)}</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Vertical Metric Items (Split into small cards) */}
        <div className="grid grid-cols-2 gap-4 lg:flex lg:flex-col justify-between">
          <div className="flex gap-4 h-full">
            {/* Item 1 */}
            <div className="card-new p-4 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-[var(--color-brand-bg)] text-[var(--color-brand)] flex items-center justify-center shrink-0">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                  </svg>
                </div>
                <div className="text-[11.5px] text-[var(--color-text-muted)] font-medium">本月可用</div>
              </div>
              <div className="text-[18px] font-bold text-[var(--color-text)]">¥{data.available_balance.toFixed(0)}</div>
            </div>

            {/* Item 2 */}
            <div className="card-new p-4 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-[#FAF0EC] text-[#D95F30] flex items-center justify-center shrink-0">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                  </svg>
                </div>
                <div className="text-[11.5px] text-[var(--color-text-muted)] font-medium">已支出</div>
              </div>
              <div className="text-[18px] font-bold text-[var(--color-text)]">¥{data.total_expense.toFixed(0)}</div>
            </div>
          </div>

          <div className="flex gap-4 h-full">
            {/* Item 3 */}
            <div className="card-new p-4 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-[#F5F8F6] text-[#2D9D5A] flex items-center justify-center shrink-0">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
                  </svg>
                </div>
                <div className="text-[11.5px] text-[var(--color-text-muted)] font-medium">月底余额</div>
              </div>
              <div className="text-[18px] font-bold text-[var(--color-text)]">¥{data.predicted_end_balance.toFixed(0)}</div>
            </div>

            {/* Item 4 */}
            <div className="card-new p-4 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-[#EBF2FC] text-[#3B7DD8] flex items-center justify-center shrink-0">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                </div>
                <div className="text-[11.5px] text-[var(--color-text-muted)] font-medium">应急池</div>
              </div>
              <div className="text-[18px] font-bold text-[var(--color-text)]">¥{data.emergency_balance.toFixed(0)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 3 Progress bars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress 1 */}
        <div className="card-new py-4 px-5 min-h-[104px] flex flex-col justify-center">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-[12.5px] text-[var(--color-text-secondary)] font-semibold">预算使用进度</span>
            <span className="text-[13px] font-bold text-[var(--color-text)]">{budgetPct.toFixed(0)}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill brand" style={{ width: `${Math.min(100, budgetPct)}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-[var(--color-text-muted)] mt-1.5">
            <span>¥{data.total_expense.toFixed(0)}</span>
            <span>¥{data.monthly_budget}</span>
          </div>
        </div>

        {/* Progress 2 */}
        <div className="card-new py-4 px-5 min-h-[104px] flex flex-col justify-center">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-[12.5px] text-[var(--color-text-secondary)] font-semibold">固定费用占比</span>
            <span className="text-[13px] font-bold text-[var(--color-text)]">{fixedRatio.toFixed(0)}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill bg-amber-500" style={{ width: `${Math.min(100, fixedRatio)}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-[var(--color-text-muted)] mt-1.5">
            <span>¥{data.fixed_monthly_cost.toFixed(0)}</span>
            <span>¥{data.monthly_budget}</span>
          </div>
        </div>

        {/* Progress 3 */}
        <div className="card-new py-4 px-5 min-h-[104px] flex flex-col justify-center">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-[12.5px] text-[var(--color-text-secondary)] font-semibold">应急存款池目标</span>
            <span className="text-[13px] font-bold text-[var(--color-text)]">{emgPct.toFixed(0)}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill bg-emerald-500" style={{ width: `${Math.min(100, emgPct)}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-[var(--color-text-muted)] mt-1.5">
            <span>¥{data.emergency_balance.toFixed(0)}</span>
            <span>¥{data.emergency_target}</span>
          </div>
        </div>
      </div>

      {/* Row 3: Risk Alerts summary */}
      {alerts.length > 0 && (
        <div className="card-new">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-[14px] font-bold text-[var(--color-text)]">风险提醒</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {alerts.slice(0, 3).map((a, i) => {
              const iconColor = a.level === 'danger' ? 'text-red-500 bg-red-50' 
                             : a.level === 'warning' ? 'text-amber-500 bg-amber-50' 
                             : 'text-blue-500 bg-blue-50';
              return (
                <Link to="/alerts" key={i} className="flex items-center justify-between p-4 rounded-xl border border-[var(--color-border-light)] hover:bg-[var(--color-bg-hover)] transition-all">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconColor}`}>
                      {a.level === 'danger' ? '⚠️' : a.level === 'warning' ? '⚡' : 'ℹ️'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold text-[var(--color-text)] truncate">{a.title}</div>
                      <div className="text-[11px] text-[var(--color-text-muted)] truncate mt-0.5">{a.message}</div>
                    </div>
                  </div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </Link>
              )
            })}
          </div>

          <div className="text-center mt-4">
            <Link to="/alerts" className="text-[12px] font-bold text-[var(--color-brand)] hover:underline">
              查看全部提醒 ({alerts.length})
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
