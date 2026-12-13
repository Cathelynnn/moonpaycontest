import { AnimatePresence, motion } from 'framer-motion';
import { Info, X } from 'lucide-react';

export function Toast({ message, onClose }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          className="toast"
          role="status"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <Info size={18} strokeWidth={1.75} />
          <span>{message}</span>
          <button className="toast-close" onClick={onClose} aria-label="Dismiss">
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
