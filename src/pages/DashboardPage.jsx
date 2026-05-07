import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, LogOut, Wallet, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ExpenseForm from '../features/expenses/components/ExpenseForm';
import TransactionList from '../features/expenses/components/TransactionList';
import RunwayCard from '../features/insights/components/RunwayCard';
import SpendingAlertsCard from '../features/insights/components/SpendingAlertsCard';
import NotificationBanner from '../features/insights/components/NotificationBanner';
import { getTransactions } from '../features/expenses/api/expenseApi';
import api from '../services/api';

const formatINR = (n) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;
const greet = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [insights, setInsights] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loadingTx, setLoadingTx] = useState(true);
  const [loadingInsights, setLoadingInsights] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoadingTx(true);
    setLoadingInsights(true);
    try {
      const [txData, insightData, notifData, freshUser] = await Promise.all([
        getTransactions({ limit: 30 }),
        api.get('/insights').then((r) => r.data.data),
        api.get('/notifications').then((r) => r.data.data.notifications),
        refreshUser(),
      ]);
      setTransactions(txData);
      setInsights(insightData);
      setNotifications(notifData);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoadingTx(false);
      setLoadingInsights(false);
    }
  }, [refreshUser]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleNewTransaction = (tx) => {
    setTransactions((prev) => [tx, ...prev]);
    // Re-fetch insights after a new transaction
    setTimeout(() => {
      api.get('/insights').then((r) => setInsights(r.data.data)).catch(() => {});
      refreshUser().catch(() => {});
    }, 300);
  };

  const handleDeleted = (id) => setTransactions((prev) => prev.filter((t) => t.id !== id));

  // Summary stats
  const mtdExpenses = transactions
    .filter((t) => t.type === 'expense' && new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((s, t) => s + parseFloat(t.amount), 0);
  const mtdIncome = transactions
    .filter((t) => t.type === 'income' && new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  return (
    <div className="min-h-screen">
      {/* Top Nav */}
      <header className="sticky top-0 z-40 glass-card !rounded-none border-b-white/10 border-t-0 border-x-0 !shadow-none">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: 10 }}
              className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30"
            >
              <Wallet className="w-5 h-5 text-primary-foreground" />
            </motion.div>
            <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">FinanceIQ</span>
          </div>
          <div className="flex items-center gap-3">
            <button id="refresh-dashboard" onClick={fetchAll} className="p-2.5 rounded-xl hover:bg-primary/10 transition-colors text-muted-foreground hover:text-primary">
              <RefreshCw className="w-5 h-5" />
            </button>
            <button id="logout-btn" onClick={logout} className="p-2.5 rounded-xl hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-10">
        {/* Greeting */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl font-bold">{greet()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-muted-foreground text-lg mt-1.5">Your financial snapshot is looking sharp.</p>
        </motion.div>

        {/* Notification Banner */}
        {notifications.length > 0 && (
          <NotificationBanner
            notifications={notifications}
            onDismiss={() => setNotifications([])}
          />
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'Balance', value: formatINR(user?.balance), accent: 'text-primary', bg: 'bg-primary/10' },
            { label: 'MTD Spend', value: formatINR(mtdExpenses), accent: 'text-destructive', bg: 'bg-destructive/10' },
            { label: 'MTD Income', value: formatINR(mtdIncome), accent: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i, duration: 0.5 }}
              className="glass-card rounded-[2rem] p-8 hover:scale-[1.02] transition-all duration-300 group"
            >
              <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <Wallet className={`w-6 h-6 ${stat.accent}`} />
              </div>
              <div className={`text-3xl font-bold ${stat.accent} mb-1`}>{stat.value}</div>
              <div className="text-sm font-medium text-muted-foreground tracking-wide uppercase">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Main 2-col layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Transactions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-2xl font-bold">Recent Transactions</h2>
              <motion.button
                id="add-transaction-btn"
                onClick={() => setShowForm(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary text-primary-foreground font-bold hover:shadow-xl hover:shadow-primary/30 transition-all"
              >
                <Plus className="w-5 h-5" />
                Add
              </motion.button>
            </div>

            <div className="glass-card rounded-[2.5rem] p-6 overflow-hidden">
              {loadingTx
                ? <div className="flex justify-center py-20"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>
                : <TransactionList transactions={transactions} onDeleted={handleDeleted} />
              }
            </div>
          </div>

          {/* Right: Insights */}
          <div className="lg:col-span-5 space-y-8">
            <h2 className="text-2xl font-bold px-2">Intelligence</h2>
            <div className="space-y-6">
              <RunwayCard runway={insights?.runway} loading={loadingInsights} />
              <SpendingAlertsCard alerts={insights?.alerts} overspending={insights?.overspending} loading={loadingInsights} />
            </div>
          </div>
        </div>
      </main>

      {/* Add Expense Modal */}
      {showForm && (
        <ExpenseForm onClose={() => setShowForm(false)} onSuccess={handleNewTransaction} />
      )}
    </div>
  );
}
