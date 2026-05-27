import React, { useState, useEffect } from 'react'
import {
  fetchBudget, saveBudget, fetchFixedExpenses, createFixedExpense,
  deleteFixedExpense, fetchCategories, createCategory, deleteCategory, fetchEmergencyFund
} from '../api'
import { PageShell } from '../components/PageShell'
import { Card } from '../components/Card'
import { SectionHeader } from '../components/SectionHeader'
import { Check, Settings2, Wallet, Receipt, Shield, Target, Plus, X, Tag, Trash2 } from 'lucide-react'

export default function BudgetPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [budget, setBudget] = useState({ living_allowance: 0, monthly_budget: 0, target_end_balance: 0, emergency_target: 0 })
  const [fixedExpenses, setFixed] = useState([])
  const [categories, setCategories] = useState([])
  const [emgBalance, setEmgBalance] = useState(0)
  
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showFeForm, setShowFeForm] = useState(false)
  const [feForm, setFeForm] = useState({ name: '', amount: '', period: 'monthly', category: '其他', note: '' })
  
  const [showCatForm, setShowCatForm] = useState(false)
  const [newCat, setNewCat] = useState({ name: '', type: 'expense' })

  const [isEditingBudget, setIsEditingBudget] = useState(false)
  const [tempBudget, setTempBudget] = useState({ living_allowance: 0, monthly_budget: 0, target_end_balance: 0, emergency_target: 0 })

  const loadData = async () => {
    try {
      const [b, fe, c, emg] = await Promise.all([fetchBudget(month), fetchFixedExpenses(), fetchCategories(), fetchEmergencyFund()])
      const currentBudget = {
        living_allowance: b.living_allowance,
        monthly_budget: b.monthly_budget,
        target_end_balance: b.target_end_balance,
        emergency_target: b.emergency_target
      }
      setBudget(currentBudget)
      setTempBudget(currentBudget)
      setFixed(fe)
      setCategories(c)
      setEmgBalance(emg.balance)
    } catch (e) { console.error(e) }
  }

  useEffect(() => { loadData() }, [month])

  const handleSaveBudget = async () => {
    setSaving(true)
    try {
      await saveBudget({ month, ...tempBudget })
      setBudget(tempBudget)
      setIsEditingBudget(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e) {
      alert(e.message)
    }
    setSaving(false)
  }

  const handleAddFe = async (e) => {
    e.preventDefault()
    if (!feForm.name || !feForm.amount) return
    try {
      await createFixedExpense({ ...feForm, amount: parseFloat(feForm.amount) })
      setFeForm({ name: '', amount: '', period: 'monthly', category: '其他', note: '' })
      setShowFeForm(false)
      loadData()
    } catch (e) { alert(e.message) }
  }

  const handleDeleteFe = async (id) => {
    if (!confirm('确定删除？')) return
    await deleteFixedExpense(id)
    loadData()
  }

  const handleAddCat = async (e) => {
    e.preventDefault()
    if (!newCat.name) return
    try {
      await createCategory(newCat)
      setNewCat({ name: '', type: 'expense' })
      setShowCatForm(false)
      loadData()
    } catch (e) { alert(e.message) }
  }

  const handleDeleteCat = async (id) => {
    if (!confirm('确定删除？')) return
    try { await deleteCategory(id); loadData() } catch (e) { alert(e.message) }
  }

  const fixedMonthlyTotal = fixedExpenses.reduce((s, f) => s + (f.period === 'monthly' ? f.amount : f.amount / 12), 0)
  const emgPct = budget.emergency_target > 0 ? Math.min(100, (emgBalance / budget.emergency_target) * 100) : 0

  return (
    <PageShell 
      title="预算与固定费用" 
      action={
        <div className="flex gap-3">
          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="px-4 py-2 bg-white rounded-xl border border-[var(--color-border)] text-sm font-medium outline-none"
          />
          <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-[var(--color-border)] hover:bg-[var(--color-bg-hover)] transition-colors text-sm font-medium">
            <Settings2 size={16} className="text-[var(--color-text-secondary)]" />
            <span>规则设置</span>
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="space-y-8">
          <Card>
            <SectionHeader 
              title="月度预算配置" 
              action={
                isEditingBudget ? (
                  <div className="flex gap-2">
                    <button onClick={() => setIsEditingBudget(false)} className="px-3 py-1.5 text-xs text-[var(--color-text-secondary)] font-medium hover:bg-[var(--color-bg-hover)] rounded-md transition-colors">取消</button>
                    <button onClick={handleSaveBudget} disabled={saving} className="px-3 py-1.5 text-xs text-white bg-[var(--color-brand)] font-bold rounded-md hover:bg-opacity-90 transition-colors flex items-center gap-1">
                      {saved ? <Check size={14}/> : '保存'}
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setIsEditingBudget(true)} className="px-3 py-1.5 text-xs text-[var(--color-text-secondary)] bg-[var(--color-bg-muted)] font-medium hover:bg-[var(--color-bg-hover)] rounded-md transition-colors flex items-center gap-1">
                    编辑
                  </button>
                )
              }
            />

            {isEditingBudget ? (
              <div className="space-y-4 pt-2">
                {[
                  { key: 'living_allowance', label: '本月生活费', icon: Wallet, ph: '如 2500' },
                  { key: 'monthly_budget', label: '本月预算', icon: Receipt, ph: '如 2200' },
                  { key: 'target_end_balance', label: '目标月底余额', icon: Target, ph: '如 300' },
                  { key: 'emergency_target', label: '应急池目标', icon: Shield, ph: '如 1500' },
                ].map(f => (
                  <div key={f.key} className="flex items-center gap-4 p-2">
                    <div className="w-8 h-8 rounded-full bg-[var(--color-bg-muted)] flex items-center justify-center text-[var(--color-text-secondary)]">
                      <f.icon size={16} />
                    </div>
                    <label className="w-[100px] text-sm text-[var(--color-text)] font-semibold shrink-0">{f.label}</label>
                    <input
                      type="number"
                      value={tempBudget[f.key] || ''}
                      placeholder={f.ph}
                      onChange={e => setTempBudget({ ...tempBudget, [f.key]: parseFloat(e.target.value) || 0 })}
                      className="flex-1 px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)] transition-colors"
                    />
                  </div>
                ))}
            </div>
            ) : (
              <div className="grid grid-cols-2 gap-6 pt-2">
                <div className="bg-[var(--color-bg-alt)] border border-[var(--color-border-light)] p-5 rounded-[20px] flex items-start gap-4 hover:shadow-sm transition-shadow">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Wallet size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-text-muted)] font-medium mb-1">本月生活费</div>
                    <div className="text-xl font-bold text-[var(--color-text)] tracking-tight">¥{budget.living_allowance.toLocaleString()}</div>
                  </div>
                </div>

                <div className="bg-[var(--color-bg-alt)] border border-[var(--color-border-light)] p-5 rounded-[20px] flex items-start gap-4 hover:shadow-sm transition-shadow">
                  <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <Receipt size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-text-muted)] font-medium mb-1">本月预算</div>
                    <div className="text-xl font-bold text-[var(--color-text)] tracking-tight">¥{budget.monthly_budget.toLocaleString()}</div>
                  </div>
                </div>

                <div className="bg-[var(--color-bg-alt)] border border-[var(--color-border-light)] p-5 rounded-[20px] flex items-start gap-4 hover:shadow-sm transition-shadow">
                  <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                    <Target size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-text-muted)] font-medium mb-1">目标月底余额</div>
                    <div className="text-xl font-bold text-[var(--color-text)] tracking-tight">¥{budget.target_end_balance.toLocaleString()}</div>
                  </div>
                </div>

                <div className="bg-[var(--color-bg-alt)] border border-[var(--color-border-light)] p-5 rounded-[20px] flex items-start gap-4 hover:shadow-sm transition-shadow">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Shield size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-text-muted)] font-medium mb-1">应急池目标</div>
                    <div className="text-xl font-bold text-[var(--color-text)] tracking-tight">¥{budget.emergency_target.toLocaleString()}</div>
                  </div>
                </div>
              </div>
            )}
          </Card>

          <Card>
            <SectionHeader title="应急存款池" action={<Shield size={20} className="text-[var(--color-brand)]" />} />
            
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative w-[100px] h-[100px] shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="var(--color-bg-muted)" strokeWidth="6" />
                  <circle
                    cx="50" cy="50" r="44" fill="none"
                    stroke="var(--color-brand)" strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="276"
                    strokeDashoffset={276 * (1 - emgPct / 100)}
                    transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-[var(--color-brand)]">{emgPct.toFixed(0)}%</span>
                  <span className="text-[10px] text-[var(--color-text-muted)]">达成率</span>
                </div>
              </div>

              <div className="flex-1 space-y-4 w-full">
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-xs text-[var(--color-text-secondary)] mb-1">已存金额</div>
                    <div className="text-2xl font-bold text-[var(--color-text)]">¥{emgBalance.toLocaleString()}</div>
                  </div>
                  <div className="text-sm font-medium text-[var(--color-text-muted)] text-right">
                    <div className="text-[10px] mb-1">目标金额</div>
                    <div>¥{budget.emergency_target.toLocaleString()}</div>
                  </div>
                </div>

                <div className="w-full h-2 bg-[var(--color-bg-muted)] rounded-full overflow-hidden">
                  <div className="h-full bg-[var(--color-brand)] rounded-full transition-all duration-1000" style={{ width: `${emgPct}%` }} />
                </div>

                {emgPct >= 100 && (
                  <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-sm">
                    <strong>优秀！已达成目标 🎉</strong>
                    <div className="text-xs mt-1 text-emerald-600 opacity-90">继续保持安全的财务缓冲距离。</div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        <Card className="flex flex-col">
          <SectionHeader 
            title="固定费用" 
            description={`每月将自动支出的项目。月均：¥${fixedMonthlyTotal.toFixed(0)}`}
            action={
              <button onClick={() => setShowFeForm(!showFeForm)} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[var(--color-brand)] hover:bg-[var(--color-brand-muted)] rounded-md transition-colors">
                <Plus size={14} /> 添加
              </button>
            }
          />

          {showFeForm && (
            <form onSubmit={handleAddFe} className="mb-6 p-5 bg-[var(--color-bg-alt)] rounded-[20px] border border-[var(--color-border-light)] space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1.5">名称</label>
                  <input type="text" value={feForm.name} onChange={e => setFeForm({ ...feForm, name: e.target.value })} placeholder="例如：宽带费" className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1.5">金额</label>
                  <input type="number" step="0.01" value={feForm.amount} onChange={e => setFeForm({ ...feForm, amount: e.target.value })} placeholder="0.00" className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1.5">周期</label>
                  <select value={feForm.period} onChange={e => setFeForm({ ...feForm, period: e.target.value })} className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)]">
                    <option value="monthly">每月</option>
                    <option value="yearly">每年</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1.5">类别</label>
                  <input type="text" value={feForm.category} onChange={e => setFeForm({ ...feForm, category: e.target.value })} placeholder="例如：通信" className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)]" />
                </div>
              </div>
              <div className="flex gap-3">
                <input type="text" value={feForm.note} onChange={e => setFeForm({ ...feForm, note: e.target.value })} placeholder="选填备注..." className="flex-1 px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)]" />
                <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-[var(--color-brand)] hover:opacity-90 transition-colors whitespace-nowrap">添加</button>
              </div>
            </form>
          )}

          {fixedExpenses.length === 0 ? (
            <div className="text-center py-16 flex-1 flex flex-col justify-center items-center">
              <Receipt size={32} className="text-[var(--color-text-faint)] mb-4" />
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">暂未配置固定支出项目</p>
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left">
                <tbody>
                  {fixedExpenses.map(f => {
                    const isYearly = f.period === 'yearly'
                    return (
                      <tr key={f.id} className="group hover:bg-[var(--color-bg-hover)] transition-colors border-b border-[var(--color-border-light)] last:border-0">
                        <td className="py-4 px-2">
                          <div className="font-semibold text-[var(--color-text)] mb-1">{f.name}</div>
                          <div className="text-xs text-[var(--color-text-muted)]">{f.note || '固定支出'}</div>
                        </td>
                        <td className="py-4 px-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[var(--color-bg-alt)] text-[var(--color-text-secondary)] font-medium text-[11px] border border-[var(--color-border-light)]">
                            {f.category}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-xs text-[var(--color-text-muted)]">
                          {isYearly ? `≈ ¥${(f.amount/12).toFixed(0)}/月` : '每月'}
                        </td>
                        <td className="py-4 px-2 text-right font-bold text-[var(--color-text)] tabular-nums">
                          ¥{f.amount.toLocaleString()}
                        </td>
                        <td className="py-4 pl-4 pr-2 text-right w-12">
                          <button
                            onClick={() => handleDeleteFe(f.id)}
                            className="p-1.5 text-[var(--color-text-faint)] hover:text-red-500 rounded-md opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <SectionHeader 
          title="支收类别管理" 
          action={
            <button onClick={() => setShowCatForm(!showCatForm)} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] bg-[var(--color-bg-muted)] hover:bg-[var(--color-bg-hover)] rounded-md transition-colors">
               <Settings2 size={14} /> 管理
            </button>
          }
        />

        {showCatForm && (
          <form onSubmit={handleAddCat} className="mb-8 p-5 bg-[var(--color-bg-alt)] rounded-[20px] border border-[var(--color-border-light)] flex flex-wrap gap-4 items-end animate-slide-up">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1.5">类别名称</label>
              <input type="text" value={newCat.name} onChange={e => setNewCat({ ...newCat, name: e.target.value })} className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)]" placeholder="如：娱乐" />
            </div>
            <div className="w-32">
              <label className="block text-xs font-semibold text-[var(--color-text-muted)] mb-1.5">类型</label>
              <select value={newCat.type} onChange={e => setNewCat({ ...newCat, type: e.target.value })} className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)]">
                <option value="expense">支出</option>
                <option value="income">收入</option>
              </select>
            </div>
            <button type="submit" className="h-[38px] px-5 rounded-xl text-sm font-medium text-white bg-[var(--color-brand)] hover:opacity-90 transition-colors whitespace-nowrap">添加类别</button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-faint)] mb-4 flex items-center gap-2"><Tag size={12}/> 支出类别</h4>
            <div className="flex flex-wrap gap-3">
              {categories.filter(c => c.type === 'expense').map(c => (
                <div key={c.id} className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-[var(--color-border)] rounded-full text-sm font-medium text-[var(--color-text)] shadow-sm hover:border-[var(--color-border-focus)] transition-colors group">
                  <span className="mr-2">{c.name}</span>
                  {!c.is_default && (
                    <button onClick={() => handleDeleteCat(c.id)} className="p-0.5 rounded-full text-[var(--color-text-faint)] hover:bg-red-50 hover:text-red-500 transition-colors focus:outline-none">
                      <X size={12} />
                    </button>
                  )}
                  {c.is_default && <span className="w-4"></span>}
                </div>
              ))}
              <button onClick={() => { setShowCatForm(true); setNewCat({ name: '', type: 'expense' }) }} className="inline-flex items-center px-4 py-1.5 bg-[var(--color-bg-alt)] border border-dashed border-[var(--color-border-focus)] rounded-full text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-brand)] hover:border-[var(--color-brand)] transition-colors">
                <Plus size={14} className="mr-1" /> 添加
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-faint)] mb-4 flex items-center gap-2"><Tag size={12}/> 收入类别</h4>
            <div className="flex flex-wrap gap-3">
              {categories.filter(c => c.type === 'income').map(c => (
                <div key={c.id} className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-[var(--color-border)] rounded-full text-sm font-medium text-[var(--color-text)] shadow-sm hover:border-[var(--color-border-focus)] transition-colors group">
                  <span className="mr-2">{c.name}</span>
                  {!c.is_default && (
                    <button onClick={() => handleDeleteCat(c.id)} className="p-0.5 rounded-full text-[var(--color-text-faint)] hover:bg-red-50 hover:text-red-500 transition-colors focus:outline-none">
                      <X size={12} />
                    </button>
                  )}
                  {c.is_default && <span className="w-4"></span>}
                </div>
              ))}
              <button onClick={() => { setShowCatForm(true); setNewCat({ name: '', type: 'income' }) }} className="inline-flex items-center px-4 py-1.5 bg-[var(--color-bg-alt)] border border-dashed border-[var(--color-border-focus)] rounded-full text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-brand)] hover:border-[var(--color-brand)] transition-colors">
                <Plus size={14} className="mr-1" /> 添加
              </button>
            </div>
          </div>
        </div>
      </Card>
    </PageShell>
  )
}