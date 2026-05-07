import api from '../../../services/api';

export const getTransactions = (params) =>
  api.get('/transactions', { params }).then((r) => r.data.data.transactions);

export const createTransaction = (payload) =>
  api.post('/transactions', payload).then((r) => r.data.data.transaction);

export const deleteTransaction = (id) =>
  api.delete(`/transactions/${id}`).then((r) => r.data);

export const getBudgets = (month) =>
  api.get('/budgets', { params: { month } }).then((r) => r.data.data.budgets);

export const upsertBudget = (payload) =>
  api.post('/budgets', payload).then((r) => r.data.data.budget);
