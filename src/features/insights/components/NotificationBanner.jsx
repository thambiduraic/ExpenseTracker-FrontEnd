import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import api from '../../../services/api';

export default function NotificationBanner({ notifications, onDismiss }) {
  if (!notifications || notifications.length === 0) return null;

  const handleDismiss = async () => {
    try {
      await api.patch('/notifications/read-all');
    } catch { /* no-op */ }
    onDismiss();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        className="flex items-start gap-3 px-4 py-3 rounded-xl bg-primary/10 border border-primary/20 text-sm mb-4"
      >
        <Bell className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-medium text-primary">Reminder</p>
          <p className="text-muted-foreground text-xs mt-0.5">{notifications[0].message}</p>
        </div>
        <button id="dismiss-notification" onClick={handleDismiss} className="text-muted-foreground hover:text-foreground transition flex-shrink-0">
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
