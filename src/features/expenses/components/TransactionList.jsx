import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, TrendingDown, TrendingUp, Tag, Calendar } from 'lucide-react';
import { deleteTransaction } from '../api/expenseApi';

const formatINR = (n) => `₹${parseFloat(n).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;
const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const CATEGORY_COLORS = {
  'Food & Dining': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  'Transport': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'Shopping': 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  'Entertainment': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  'Health': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'Utilities': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  'Rent': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  'Education': 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  'Salary': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};
const defaultColor = 'bg-muted text-muted-foreground';

export default function TransactionList({ transactions, onDeleted }) {
  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);
      onDeleted(id);
    } catch {
      // silent fail — user can retry
    }
  };

  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3">
          <Tag className="w-7 h-7 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground text-sm">No transactions yet.</p>
        <p className="text-muted-foreground text-xs mt-1">Add your first one above ↑</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      <AnimatePresence initial={false}>
        {transactions.map((tx, i) => (
          <motion.li
            key={tx.id}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16, height: 0, marginBottom: 0 }}
            transition={{ delay: i * 0.03, duration: 0.2 }}
            className="flex items-center gap-3 p-3 rounded-xl border bg-card hover:bg-muted/40 transition group"
          >
            {/* Icon */}
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${tx.type === 'expense' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
              {tx.type === 'expense'
                ? <TrendingDown className="w-4 h-4" />
                : <TrendingUp className="w-4 h-4" />}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[tx.category] || defaultColor}`}>
                  {tx.category}
                </span>
                {tx.note && <span className="text-xs text-muted-foreground truncate">{tx.note}</span>}
              </div>
              <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                {formatDate(tx.date)}
              </div>
            </div>

            {/* Amount */}
            <span className={`font-semibold text-sm flex-shrink-0 ${tx.type === 'expense' ? 'text-destructive' : 'text-primary'}`}>
              {tx.type === 'expense' ? '−' : '+'}{formatINR(tx.amount)}
            </span>

            {/* Delete */}
            <button
              id={`delete-tx-${tx.id}`}
              onClick={() => handleDelete(tx.id)}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
