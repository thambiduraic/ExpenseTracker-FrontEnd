import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Loader2, Zap } from 'lucide-react';

export default function SpendingAlertsCard({ alerts, overspending, loading }) {
  const [dismissed, setDismissed] = useState(new Set());
  const [expanded, setExpanded] = useState(true);

  if (loading) {
    return (
      <div className="glass-card rounded-[2rem] p-8 flex items-center justify-center h-40 border-white/10">
        <Loader2 className="w-8 h-8 animate-spin text-primary/40" />
      </div>
    );
  }

  const visibleAlerts = (alerts || []).filter((_, i) => !dismissed.has(i));

  const SeverityIcon = ({ severity }) =>
    severity === 'critical'
      ? <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
      : <AlertCircle className="w-5 h-5 text-accent flex-shrink-0" />;

  return (
    <div className="glass-card rounded-[2.5rem] p-8 border-white/10">
      {/* Header */}
      <button
        id="alerts-toggle"
        className="w-full flex items-center justify-between group"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 10 }}
            className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner"
          >
            <Zap className="w-6 h-6 text-primary" />
          </motion.div>
          <div className="text-left">
            <h3 className="text-xl font-bold">Smart Alerts</h3>
            <p className="text-sm text-muted-foreground font-medium">
              {visibleAlerts.length === 0 ? 'All systems nominal 🎉' : `${visibleAlerts.length} insight${visibleAlerts.length !== 1 ? 's' : ''} detected`}
            </p>
          </div>
        </div>
        <div className="p-2 rounded-xl bg-muted/20 group-hover:bg-muted/40 transition-colors">
          {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-8">
              {visibleAlerts.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-10 text-center glass-card border-none bg-primary/5 rounded-[2rem]"
                >
                  <CheckCircle2 className="w-12 h-12 text-primary mb-4" />
                  <p className="text-lg font-bold">Excellent work!</p>
                  <p className="text-sm text-muted-foreground mt-1 opacity-80">Your spending patterns are optimized.</p>
                </motion.div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence>
                    {visibleAlerts.map((alert, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, height: 0, marginTop: 0 }}
                        transition={{ delay: i * 0.05, duration: 0.3 }}
                        className={`rounded-2xl border p-5 backdrop-blur-sm transition-all hover:translate-x-1 ${
                          alert.severity === 'critical'
                            ? 'bg-destructive/5 border-destructive/20'
                            : 'bg-accent/5 border-accent/20'
                        }`}
                      >
                        <div className="flex gap-3 mb-3">
                          <SeverityIcon severity={alert.severity} />
                          <p className="text-sm font-semibold leading-relaxed">{alert.message}</p>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                          <div className="px-3 py-1 rounded-full bg-background/50 border border-white/10 text-xs font-bold text-primary uppercase tracking-wider">
                            Recommendation
                          </div>
                          <p className="text-sm font-bold text-primary flex-1 mx-3 text-right">
                            {alert.action}
                          </p>
                          <button
                            id={`dismiss-alert-${i}`}
                            onClick={() => setDismissed((prev) => new Set([...prev, i]))}
                            className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors p-1.5"
                          >
                            Dismiss
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}

              {/* Category spend summary */}
              {overspending && overspending.length > 0 && (
                <div className="mt-10 pt-8 border-t border-white/10">
                  <p className="text-xs font-black text-muted-foreground mb-6 uppercase tracking-widest">Real-time Budget Analysis</p>
                  <ul className="space-y-4">
                    {overspending.map((cat) => (
                      <li key={cat.category} className="group">
                        <div className="flex items-center justify-between mb-2 px-1">
                          <span className="text-sm font-bold truncate">{cat.category}</span>
                          <span className="text-xs font-black text-muted-foreground">
                            ₹{Math.round(cat.spent).toLocaleString('en-IN')}
                            {cat.hasBudget && <span className="opacity-40"> / ₹{Math.round(cat.budget).toLocaleString('en-IN')}</span>}
                          </span>
                        </div>
                        <div className="w-full bg-white/5 border border-white/5 rounded-full h-2.5 overflow-hidden shadow-inner">
                          {cat.hasBudget ? (
                            <motion.div
                              className={`h-2.5 rounded-full ${cat.isOverBudget ? 'bg-destructive' : cat.isNearLimit ? 'bg-accent' : 'bg-primary'} shadow-lg shadow-current/20`}
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(cat.percentUsed, 100)}%` }}
                              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                            />
                          ) : (
                            <div className="h-2.5 rounded-full bg-muted/20 w-full" />
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

