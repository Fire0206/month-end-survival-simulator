import React, { useState, useEffect } from 'react'
import { fetchTransactions, createTransaction, deleteTransaction, fetchCategories } from '../api'
import { PageShell } from '../components/PageShell'
import { Card } from '../components/Card'
import { SectionHeader } from '../components/SectionHeader'
import { Plus, X, Pencil, Trash2, Tag, Calendar, CreditCard, ChevronLeft, ChevronRight } from 'lucide-react'

export default function Transactions() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [list, setList] = useState([])
  const [categories, setCategories] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  
  const [showDrawer, setShowDrawer] = useState(false)
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    amount: '',
    type: 'expense',
    category: '其他',
    note: ''
  })
  
  const [summary, setSummary] = useState({ income: 0, expense: 0 })

  const loadData = async () => {
    try {
      const data = await fetchTransactions(month)
      setList(data || [])
      setPages(1)
      
      const c = await fetchCategories()
      setCategories(c)

      const inc = (data || []).filter(x => x.type === 'income').reduce((s, x) => s + x.amount, 0)
      const exp = (data || []).filter(x => x.type === 'expense').reduce((s, x) => s + x.amount, 0)
      setSummary({ income: inc, expense: exp })

    } catch (e) { console.error(e) }
  }

  useEffect(() => { loadData() }, [page, month])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.amount || !formData.date) return
    try {
      await createTransaction({ ...formData, amount: parseFloat(formData.amount) })
      setShowDrawer(false)
      loadData()
      setFormData({ ...formData, amount: '', note: '' })
    } catch (e) { alert(e.message) }
  }

  const handleDelete = async (id) => {
    if (!confirm('确定删除这笔记录？')) return
    try {
      await deleteTransaction(id)
      loadData()
    } catch (e) { alert(e.message) }
  }

  const expenseCats = categories.filter(c => c.type === 'expense')
  const incomeCats = categories.filter(c => c.type === 'income')
  const currentCats = formData.type === 'expense' ? expenseCats : incomeCats

  return (
    <PageShell 
      title="收支明细" 
      action={
        <div className="flex gap-3">
          <input
            type="month"
            value={month}
            onChange={e => { setMonth(e.target.value); setPage(1) }}
            className="px-4 py-2 bg-white rounded-xl border border-[var(--color-border)] text-sm font-medium outline-none"
          />
          <button 
            onClick={() => setShowDrawer(true)}
            className="flex items-center gap-2 px-5 py-2 bg-[var(--color-brand)] text-white rounded-xl font-bold hover:bg-opacity-90 transition-colors shadow-sm"
          >
            <Plus size={18} />记一笔
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <Card className="flex items-center gap-5 !p-6 bg-[var(--color-bg-alt)] border-[var(--color-border-light)] hover:shadow-sm transition-shadow">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
             <CreditCard size={24} />
          </div>
          <div>
            <div className="text-sm font-bold text-[var(--color-text-secondary)] mb-1">本月总收入</div>
            <div className="text-3xl font-black text-[var(--color-text)] tracking-tight">¥{summary.income.toLocaleString()}</div>
          </div>
        </Card>
        
        <Card className="flex items-center gap-5 !p-6 bg-[var(--color-bg-alt)] border-[var(--color-border-light)] hover:shadow-sm transition-shadow">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
             <CreditCard size={24} />
          </div>
          <div>
            <div className="text-sm font-bold text-[var(--color-text-secondary)] mb-1">本月总支出</div>
            <div className="text-3xl font-black text-[var(--color-text)] tracking-tight">¥{summary.expense.toLocaleString()}</div>
          </div>
        </Card>
      </div>

      <Card className="flex flex-col">
        <SectionHeader title="交易列表" />

        {list.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
             <Calendar size={48} className="text-[var(--color-text-faint)] mb-4" />
            <p className="text-[var(--color-text-secondary)] font-medium">当前月份暂无记录</p>
          </div>
        ) : (
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-[2px] border-[var(--color-border)]">
                  <th className="py-3 px-4 text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">日期</th>
                  <th className="py-3 px-4 text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">分类</th>
                  <th className="py-3 px-4 text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">备注</th>
                  <th className="py-3 px-4 text-right text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">金额</th>
                  <th className="py-3 px-4 text-center text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider w-[80px]">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-light)]">
                {list.map(t => (
                  <tr key={t.id} className="group hover:bg-[var(--color-bg-hover)] transition-colors">
                    <td className="py-4 px-4 text-sm font-medium text-[var(--color-text)]">{t.date}</td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--color-bg-alt)] text-[var(--color-text-secondary)] text-xs font-medium border border-[var(--color-border-light)]">
                        {t.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-[var(--color-text-muted)] truncate max-w-[200px]">{t.note || '-'}</td>
                    <td className={`py-4 px-4 text-right font-bold tabular-nums ${t.type === 'expense' ? 'text-red-500' : 'text-emerald-500'}`}>
                      {t.type === 'expense' ? '-' : '+'}¥{t.amount.toLocaleString()}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button 
                        onClick={() => handleDelete(t.id)}
                        className="p-1.5 text-[var(--color-text-faint)] hover:text-red-500 transition-colors rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-[var(--color-border-light)]">
            <span className="text-xs font-semibold text-[var(--color-text-muted)]">
              第 {page} / {pages} 页
            </span>
            <div className="flex gap-2">
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)}
                className="p-2 border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)] disabled:opacity-50 transition-colors text-[var(--color-text-secondary)]"
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                disabled={page === pages} 
                onClick={() => setPage(p => p + 1)}
                className="p-2 border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)] disabled:opacity-50 transition-colors text-[var(--color-text-secondary)]"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Side Slider Drawer */}
      <div className={`fixed inset-0 z-50 bg-black/30 transition-opacity ${showDrawer ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setShowDrawer(false)} />
      
      <div className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white shadow-2xl transition-transform duration-300 ease-in-out z-50 flex flex-col ${showDrawer ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 border-b border-[var(--color-border-light)] flex justify-between items-center bg-[var(--color-bg-muted)]">
          <h2 className="text-lg font-black tracking-tight text-[var(--color-text)] flex items-center gap-2">
            <Plus size={20} className="text-[var(--color-brand)]"/> 新增记录
          </h2>
          <button onClick={() => setShowDrawer(false)} className="p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-border-light)] rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
          <div className="flex p-1 bg-[var(--color-bg-alt)] rounded-xl border border-[var(--color-border-light)]">
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${formData.type === 'expense' ? 'bg-white shadow-sm text-[var(--color-text)] border border-[var(--color-border)]' : 'text-[var(--color-text-muted)] hover:bg-[#f5f4ef]'}`}
              onClick={() => setFormData({ ...formData, type: 'expense', category: expenseCats[0]?.name || '其他' })}
            >支出</button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${formData.type === 'income' ? 'bg-white shadow-sm text-[var(--color-text)] border border-[var(--color-border)]' : 'text-[var(--color-text-muted)] hover:bg-[#f5f4ef]'}`}
              onClick={() => setFormData({ ...formData, type: 'income', category: incomeCats[0]?.name || '其他' })}
            >收入</button>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-text-muted)] mb-2 uppercase tracking-wide">金额</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] font-bold">¥</span>
              <input
                type="number"
                step="0.01"
                required
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                className="w-full pl-8 pr-4 py-3 bg-[var(--color-bg-alt)] border border-[var(--color-border)] rounded-xl text-lg font-bold outline-none focus:border-[var(--color-brand)] focus:ring-2 focus:ring-[var(--color-brand-muted)] transition-all"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-text-muted)] mb-2 uppercase tracking-wide">日期</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-3 bg-[var(--color-bg-alt)] border border-[var(--color-border)] rounded-xl text-sm font-medium outline-none focus:border-[var(--color-brand)] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-text-muted)] mb-3 uppercase tracking-wide">分类</label>
            <div className="flex flex-wrap gap-2">
              {currentCats.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: c.name })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    formData.category === c.name 
                      ? 'bg-[var(--color-brand)] text-white shadow-md' 
                      : 'bg-[var(--color-bg-alt)] border border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-border-focus)]'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-text-muted)] mb-2 uppercase tracking-wide">备注</label>
            <textarea
              rows="3"
              value={formData.note}
              onChange={e => setFormData({ ...formData, note: e.target.value })}
              className="w-full px-4 py-3 bg-[var(--color-bg-alt)] border border-[var(--color-border)] rounded-xl text-sm outline-none focus:border-[var(--color-brand)] transition-colors resize-none"
              placeholder="这笔钱花在哪里了..."
            />
          </div>
        </form>

        <div className="p-6 border-t border-[var(--color-border-light)] bg-[var(--color-bg-muted)]">
          <button onClick={handleSubmit} className="w-full py-3 bg-[var(--color-brand)] text-white rounded-xl font-bold hover:bg-opacity-90 transition-colors shadow-md">
            保存记录
          </button>
        </div>
      </div>
    </PageShell>
  )
}
