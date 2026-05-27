/**
 * API service layer – all backend calls go through here.
 */
const BASE = '/api';

async function request(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...opts.headers },
    ...opts,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

// ─── Transactions ───
export const fetchTransactions = (month) =>
  request(`/transactions${month ? `?month=${month}` : ''}`);

export const createTransaction = (data) =>
  request('/transactions', { method: 'POST', body: JSON.stringify(data) });

export const updateTransaction = (id, data) =>
  request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteTransaction = (id) =>
  request(`/transactions/${id}`, { method: 'DELETE' });

// ─── Categories ───
export const fetchCategories = (type) =>
  request(`/categories${type ? `?type=${type}` : ''}`);

export const createCategory = (data) =>
  request('/categories', { method: 'POST', body: JSON.stringify(data) });

export const deleteCategory = (id) =>
  request(`/categories/${id}`, { method: 'DELETE' });

// ─── Budget ───
export const fetchBudget = (month) =>
  request(`/budget?month=${month}`);

export const saveBudget = (data) =>
  request('/budget', { method: 'POST', body: JSON.stringify(data) });

// ─── Fixed Expenses ───
export const fetchFixedExpenses = () =>
  request('/fixed-expenses');

export const createFixedExpense = (data) =>
  request('/fixed-expenses', { method: 'POST', body: JSON.stringify(data) });

export const updateFixedExpense = (id, data) =>
  request(`/fixed-expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteFixedExpense = (id) =>
  request(`/fixed-expenses/${id}`, { method: 'DELETE' });

// ─── Dashboard ───
export const fetchDashboard = (month) =>
  request(`/dashboard${month ? `?month=${month}` : ''}`);

// ─── Alerts ───
export const fetchAlerts = (month) =>
  request(`/alerts${month ? `?month=${month}` : ''}`);

// ─── Monthly Summary ───
export const fetchMonthlySummary = (month) =>
  request(`/monthly-summary${month ? `?month=${month}` : ''}`);

// ─── Seed Demo ───
export const seedDemo = () =>
  request('/seed-demo', { method: 'POST' });

// ─── Emergency Fund ───
export const fetchEmergencyFund = () =>
  request('/emergency-fund');
