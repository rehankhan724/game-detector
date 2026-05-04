import { motion } from 'framer-motion';
import { User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-xl"
    >
      <h1 className="font-orbitron text-3xl font-black text-white md:text-4xl">Profile</h1>
      <p className="mt-2 text-gray-400">Your account details</p>

      <div className="glass-card mt-8 rounded-3xl p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600/40 to-purple-600/40 border border-white/10">
            <User className="h-8 w-8 text-cyan-300" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-gray-500">Display name</p>
            <p className="font-orbitron text-xl font-bold text-white">{user?.name}</p>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-8">
          <p className="text-xs uppercase tracking-wider text-gray-500">Email</p>
          <p className="mt-1 text-gray-200">{user?.email}</p>
        </div>
      </div>
    </motion.div>
  );
}
