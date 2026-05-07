import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp, AlertTriangle, CheckCircle2, Clock, Loader2 } from 'lucide-react';

const formatINR = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

function RunwayBar({ pct }) {
  const clamped = Math.min(pct, 100);
  const color = pct >= 100 ? 'bg-destructive' : pct >= 75 ? 'bg-yellow-500' : 'bg-primary';
  return (
    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
      <motion.div
        className={`h-2 rounded-full ${color}`}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
      />
    </div>
  );
}

export default function RunwayCard({ runway, loading }) {
  if (loading) {
    return (
      <div className="glass-card rounded-[2rem] p-8 flex items-center justify-center h-48 border-white/10">
        <Loader2 className="w-8 h-8 animate-spin text-primary/40" />
      </div>
    );
  }

  if (!runway) return null;

  if (!runway.hasSufficientData) {
    return (
      <div className="glass-card rounded-[2rem] p-8 border-white/10 shadow-lg">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-muted/20 flex items-center justify-center border border-white/10">
            <Clock className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Money Runway</h3>
            <p className="text-sm text-muted-foreground">Prediction unavailable</p>
          </div>
        </div>
        <p className="text-muted-foreground leading-relaxed italic opacity-80">
          {runway.message}
        </p>
      </div>
    );
  }

  const statusColor = runway.isAtRisk ? 'text-destructive' : 'text-primary';
  const StatusIcon = runway.isAtRisk ? AlertTriangle : CheckCircle2;
  const bgAccent = runway.isAtRisk
    ? 'bg-destructive/10 border-destructive/20'
    : 'bg-primary/5 border-primary/10';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card rounded-[2.5rem] p-8 border-white/10"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <motion.div 
            whileHover={{ rotate: -10 }}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${runway.isAtRisk ? 'bg-destructive/10' : 'bg-primary/10'}`}
          >
            {runway.isAtRisk
              ? <TrendingDown className="w-7 h-7 text-destructive" />
              : <TrendingUp className="w-7 h-7 text-primary" />}
          </motion.div>
          <div>
            <h3 className="text-xl font-bold">Money Runway</h3>
            <p className="text-sm text-muted-foreground">{runway.daysLeftInMonth} days left this month</p>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-4xl font-black ${statusColor} tracking-tighter`}>{runway.daysOfMoneyLeft}<span className="text-base font-bold ml-1 uppercase opacity-60">days</span></div>
        </div>
      </div>

      <RunwayBar pct={Math.max(0, (1 - runway.daysOfMoneyLeft / Math.max(runway.daysLeftInMonth, 1)) * 100)} />

      <div className="mt-8 grid grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white/5 border border-white/5 p-5 transition-colors hover:bg-white/10">
          <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-2">Avg Daily Spend</div>
          <div className="text-lg font-bold">{formatINR(runway.avgDailySpend)}</div>
        </div>
        <div className="rounded-2xl bg-white/5 border border-white/5 p-5 transition-colors hover:bg-white/10">
          <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-2">Balance</div>
          <div className="text-lg font-bold">{formatINR(runway.balance)}</div>
        </div>
      </div>

      {runway.isAtRisk && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`mt-6 flex items-start gap-3 p-4 rounded-2xl border ${bgAccent} backdrop-blur-sm`}
        >
          <StatusIcon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${statusColor}`} />
          <span className="text-sm font-medium leading-relaxed">
            At this rate, your money runs out <strong className="text-foreground font-bold">before the month ends.</strong>
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}

