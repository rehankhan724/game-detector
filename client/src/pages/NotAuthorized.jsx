import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function NotAuthorized() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[10%] top-[20%] h-[40%] w-[40%] rounded-full bg-red-600/10 blur-[120px]" />
        <div className="absolute right-[10%] bottom-[20%] h-[40%] w-[40%] rounded-full bg-orange-600/10 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="glass-card rounded-3xl p-8 max-w-md w-full text-center relative z-10 border border-red-500/20 shadow-[0_0_50px_rgba(239,68,68,0.1)]"
      >
        <div className="w-20 h-20 mx-auto rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 mb-6 shadow-[0_0_20px_rgba(239,68,68,0.2)] animate-pulse">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <h1 className="font-orbitron text-3xl font-black text-white mb-3 tracking-wider">
          ACCESS DENIED
        </h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          You do not have the required permissions or roles to access this page. Please contact your system administrator if you believe this is an error.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-xl font-medium hover:from-red-700 hover:to-orange-700 transition-all duration-300 shadow-lg shadow-red-500/25 group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Return Home</span>
        </Link>
      </motion.div>
    </div>
  );
}
