import { useState, useEffect } from 'react'
import { fetchAlerts, fetchDashboard, createTransaction } from '../api'

const LEVEL = {
  danger:  { bg: 'var(--color-danger-bg)', border: 'var(--color-danger-border)', color: 'var(--color-danger)', icon: '⚠️', tag: '危险' },
  warning: { bg: 'var(--color-warning-bg)', border: 'var(--color-warning-border)', color: 'var(--color-warning)', icon: '⚡', tag: '警告' },
  info:    { bg: 'var(--color-info-bg)', border: 'var(--color-info-border)', color: 'var(--color-info)', icon: 'ℹ️', tag: '提示' },
  success: { bg: 'var(--color-safe-bg)', border: 'var(--color-safe-border)', color: 'var(--color-safe)', icon: '✓', tag: '正常' },
}

export default function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [transferring, setTransferring] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([fetchAlerts(), fetchDashboard()])
      .then(([a, d]) => { setAlerts(a); setDashboard(d) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }
  
  useEffect(load, [])

  const handleTransfer = async (amount) => {
    if (amount <= 0) return
    setTransferring(true)
    try {
      await createTransaction({
        amount,
        date: new Date().toISOString().slice(0, 10),
        type: 'save_to_emergency',
        category: '应急池',
        note: '结余转存'
      })
      load()
    } catch (e) { alert(e.message) }
    setTransferring(false)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-8 h-8 border-2 border-[var(--color-border)] border-t-[var(--color-brand)] rounded-full animate-spin" />
    </div>
  )

  const surplus = dashboard && dashboard.predicted_end_balance > dashboard.target_end_balance
    ? Math.floor(dashboard.predicted_end_balance - dashboard.target_end_balance) : 0
  
  const emgPct = dashboard && dashboard.emergency_target > 0
    ? Math.min(100, (dashboard.emergency_balance / dashboard.emergency_target) * 100) : 0

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="header-container">
        <div className="header-title-block">
          <h1>风险提醒与结余</h1>
          <p>基于规则引擎的财务健康建议，助力安全度过月末剩余时光。</p>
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
          <button className="config-btn">
            <span>⚙️ 规则设置</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Two-Column Layout */}
      {dashboard && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Alerts List (approx 65-70%) */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-gray-400 mb-1">提醒列表</h3>
            
            <div className="flex flex-col gap-3">
              {alerts.map((a, i) => {
                const st = LEVEL[a.level] || LEVEL.info
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between p-4 bg-white rounded-[24px] border border-[var(--color-border-light)] hover:shadow-sm transition-all min-h-[72px]"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: st.bg, color: st.color }}>
                        <span className="text-lg">{st.icon}</span>
                      </div>
                      <div className="min-w-0 pr-4">
                        <h4 className="text-[14px] font-bold text-[var(--color-text)] truncate">{a.title}</h4>
                        <p className="text-[12.5px] text-[var(--color-text-secondary)] mt-0.5 truncate">{a.message}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="py-1 px-3 rounded-full text-[11.5px] font-bold" style={{ background: st.bg, color: st.color }}>
                        {st.tag}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Column: Status & CTA (approx 30-35%) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Status Cards */}
            <div className="flex flex-col gap-4">
              {/* Card 1: 预计月底余额 */}
              <div className="card-new p-5 flex flex-col justify-between bg-white rounded-[24px]">
                <div>
                  <div className="flex items-center justify-between text-[var(--color-text-muted)]">
                    <span className="text-[12px] font-semibold">预计月底余额</span>
                    <span className="text-sm opacity-50">💰</span>
                  </div>
                  <p className="text-[24px] font-bold text-[#2D9D5A] mt-2">
                    ¥{dashboard.predicted_end_balance.toFixed(0)}
                  </p>
                </div>
                <p className="text-[11px] text-[var(--color-text-muted)] mt-1.5">
                  目标 ¥{dashboard.target_end_balance}
                </p>
              </div>

              {/* Card 2: 应急存款池 */}
              <div className="card-new p-5 flex flex-col justify-between bg-white rounded-[24px]">
                <div>
                  <div className="flex items-center justify-between text-[var(--color-text-muted)]">
                    <span className="text-[12px] font-semibold">应急存款池</span>
                    <span className="text-sm opacity-50">🛡️</span>
                  </div>
                  <p className="text-[24px] font-bold text-[var(--color-text)] mt-2">
                    ¥{dashboard.emergency_balance.toFixed(0)}
                  </p>
                </div>
                <div className="mt-3">
                  <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${emgPct}%` }} />
                  </div>
                  <p className="text-[10px] text-[var(--color-text-muted)] mt-1.5 font-semibold">
                    {emgPct.toFixed(0)}% · 目标 ¥{dashboard.emergency_target}
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Card */}
            <div className="card-new p-5 bg-[#F4F7F5] border border-[#E2EDE5] rounded-[24px] flex flex-col gap-4">
              <div>
                <div className="flex items-center gap-2 text-[var(--color-text)] font-bold text-[14px]">
                  <span className="text-emerald-600">🪙</span>
                  <span>可转存结余</span>
                </div>
                <p className="text-[28px] font-extrabold text-[#2D9D5A] mt-2">
                  ¥{surplus}
                </p>
                <div className="text-[11px] text-[var(--color-text-secondary)] mt-1">
                  {surplus > 0 ? "建议转入应急池以巩固防线" : "当前暂无多余结余可转存"}
                </div>
              </div>
              
              <div className="flex flex-col gap-3 pt-2">
                <button
                  onClick={() => handleTransfer(surplus || 300)}
                  disabled={transferring || (surplus <= 0)}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-[var(--color-brand)] text-white font-bold rounded-[12px] hover:bg-[var(--color-brand-hover)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                  转入应急池
                </button>
                <button className="w-full py-2.5 text-[12px] font-bold text-[var(--color-text-secondary)] border border-[var(--color-border)] rounded-[12px] hover:bg-[var(--color-bg-hover)] transition-all">
                  暂不处理
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
