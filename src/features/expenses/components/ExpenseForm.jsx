import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, IndianRupee, Tag, FileText, Calendar, Loader2, TrendingDown, TrendingUp } from 'lucide-react';
import { createTransaction } from '../api/expenseApi';

const CATEGORIES = {
  expense: ['Food & Dining', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Utilities', 'Rent', 'Education', 'Other'],
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
};

export default function ExpenseForm({ onClose, onSuccess }) {
  const [type, setType] = useState('expense');
  const [form, setForm] = useState({
    amount: '',
    category: '',
    note: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.amount || !form.category || !form.date) {
      setError('Amount, category, and date are required.');
      return;
    }
    setLoading(true);
    try {
      const tx = await createTransaction({ ...form, type, amount: parseFloat(form.amount) });
      onSuccess(tx);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          key="modal"
          initial={{ opacity: 0, y: 60, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 60, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-2xl bg-card border shadow-2xl p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold">Add Transaction</h2>
            <button id="expense-form-close" onClick={onClose} className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center transition">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Type Toggle */}
          <div className="flex rounded-xl border p-1 mb-5 gap-1">
            {['expense', 'income'].map((t) => (
              <button
                key={t}
                type="button"
                id={`type-${t}`}
                onClick={() => { setType(t); setForm({ ...form, category: '' }); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                  type === t
                    ? t === 'expense'
                      ? 'bg-destructive text-white shadow'
                      : 'bg-primary text-primary-foreground shadow'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t === 'expense' ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 px-3 py-2 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Amount */}
            <div>
              <label htmlFor="tx-amount" className="text-sm font-medium mb-1.5 block">Amount</label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input id="tx-amount" type="number" name="amount" value={form.amount} onChange={handleChange}
                  min="0" step="0.01" required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition"
                  placeholder="0.00" />
              </div>
            </div>

            {/* Category */}
            <div>
              <label htmlFor="tx-category" className="text-sm font-medium mb-1.5 block">Category</label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <select id="tx-category" name="category" value={form.category} onChange={handleChange} required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition appearance-none">
                  <option value="">Select category</option>
                  {CATEGORIES[type].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Date */}
            <div>
              <label htmlFor="tx-date" className="text-sm font-medium mb-1.5 block">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input id="tx-date" type="date" name="date" value={form.date} onChange={handleChange} required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition" />
              </div>
            </div>

            {/* Note */}
            <div>
              <label htmlFor="tx-note" className="text-sm font-medium mb-1.5 block">
                Note <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <textarea id="tx-note" name="note" value={form.note} onChange={handleChange} rows={2}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition resize-none"
                  placeholder="e.g. Lunch with team" />
              </div>
            </div>

            <button id="tx-submit" type="submit" disabled={loading}
              className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-60">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Saving…' : 'Save Transaction'}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
