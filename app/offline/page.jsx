'use client';
import { motion } from 'framer-motion';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-7xl mb-6">📶</div>
        <h1 className="text-3xl font-black text-white mb-3">You&apos;re Offline</h1>
        <p className="text-gray-400 mb-8 max-w-sm leading-relaxed">
          No internet connection. Some features may not be available. Your data will sync automatically when you&apos;re back online.
        </p>
        <motion.button
          onClick={() => window.location.reload()}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          className="bg-amber-400 text-gray-900 font-bold px-8 py-3 rounded-xl hover:bg-amber-300 transition"
        >
          Try Again
        </motion.button>
      </motion.div>
    </div>
  );
}
