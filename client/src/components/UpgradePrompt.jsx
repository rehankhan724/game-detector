import React from 'react';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UpgradePrompt() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-2xl border border-gray-700 bg-gray-800/50 p-8 text-center shadow-2xl backdrop-blur-xl"
      >
        <motion.div
          animate={{
            boxShadow: [
              '0 0 20px rgba(234, 179, 8, 0.3)',
              '0 0 40px rgba(234, 179, 8, 0.5)',
              '0 0 20px rgba(234, 179, 8, 0.3)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-yellow-500/40 bg-yellow-500/10"
        >
          <Crown className="h-8 w-8 text-yellow-400" aria-hidden />
        </motion.div>

        <h1 className="mb-3 text-2xl font-bold tracking-tight text-white">
          Premium Feature Locked
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-gray-400">
          You need an active Premium subscription to access this feature.
        </p>

        <Link
          to="/premium"
          className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 px-6 py-3 text-sm font-semibold text-gray-900 shadow-[0_0_24px_rgba(234,179,8,0.45)] transition-all hover:from-yellow-400 hover:to-amber-400 hover:shadow-[0_0_32px_rgba(234,179,8,0.6)]"
        >
          View Premium Plans
        </Link>
      </motion.div>
    </div>
  );
}
