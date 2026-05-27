import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import BudgetPage from './pages/BudgetPage'
import Statistics from './pages/Statistics'
import Alerts from './pages/Alerts'
import { seedDemo } from './api'

const NAV = [
  { path: '/', label: '仪表盘', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  )},
  { path: '/transactions', label: '收支记录', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  )},
  { path: '/budget', label: '预算管理', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/>
    </svg>
  )},
  { path: '/statistics', label: '统计分析', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>
    </svg>
  )},
  { path: '/alerts', label: '风险提醒', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  )},
]

export default function App() {
  const location = useLocation()
  const [seeding, setSeeding] = useState(false)

  const handleSeed = async () => {
    if (!confirm('将清空现有数据并加载示例数据，确定吗？')) return
    setSeeding(true)
    try {
      await seedDemo()
      window.location.reload()
    } catch (e) {
      alert('加载失败: ' + e.message)
    }
    setSeeding(false)
  }

  return (
    <div className="app-layout">
      {/* ─── Sidebar ─── */}
      <aside className="sidebar">
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 8c.7-1 1-2.2 1-3.5C18 2 16 0 16 0s-2 2-2 4.5c0 .8.2 1.5.5 2.2"/>
              <path d="M12 19c-4.3 0-7-2.7-7-7 0-3 1.5-5.5 4-7 .8 2 2.5 3.5 4 4.5 1.5-1 3.2-2.5 4-4.5 2.5 1.5 4 4 4 7 0 4.3-2.7 7-7 7z"/>
              <path d="M12 22v-3"/>
            </svg>
          </div>
          <span className="sidebar-brand-text">月末生存模拟器</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {NAV.map((n) => (
            <NavLink
              key={n.path}
              to={n.path}
              end={n.path === '/'}
              className={({ isActive }) =>
                `sidebar-nav-item ${isActive ? 'active' : ''}`
              }
            >
              <span className="sidebar-nav-icon">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Quote Card with Landscape */}
        <div className="sidebar-quote-card">
          <div className="sidebar-quote-marks">"</div>
          <p className="sidebar-quote-text">
            稳住当下，<br/>
            抵达月底的你<br/>
            会感谢努力的自己。
          </p>
          <div className="sidebar-landscape">
            <img src="/sidebar-landscape.png" alt="风景" />
          </div>
        </div>

        {/* User Profile */}
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">林</div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">林小北</span>
            <span className="sidebar-user-desc">认真生活，理性消费</span>
          </div>
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="sidebar-user-action"
            title="加载示例数据"
          >
            {seeding ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            )}
          </button>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main className="main-content">
        <div className="main-content-inner">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budget" element={<BudgetPage />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/alerts" element={<Alerts />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
