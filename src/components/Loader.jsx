import { AnimatePresence, motion } from 'framer-motion';

export function Loader({ done }) {
  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.2, ease: [0.65, 0, 0.35, 1] } }}
        >
          <motion.span
            className="loader-orb"
            animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span className="loader-label">Entering orbit</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
