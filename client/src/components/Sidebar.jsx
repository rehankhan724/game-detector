import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Gamepad2, History, User, LogOut, Menu, X, MessageCircle, Users, Crown, Settings as SettingsIcon, Cpu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import RoleGuard from './Auth/RoleGuard';

const navClass = ({ isActive }) =>
  [
    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300',
    isActive
      ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/25 text-white shadow-[0_0_20px_rgba(59,130,246,0.35)] border border-cyan-500/40'
      : 'text-gray-400 hover:text-white hover:bg-white/5 hover:shadow-[0_0_16px_rgba(139,92,246,0.25)] border border-transparent',
  ].join(' ');

const items = [
  { to: '/', end: true, icon: Home, label: 'Home' },
  { to: '/superadmin', end: false, icon: Users, label: 'Dashboard', allowedRoles: ['manager', 'team_leader', 'superadmin'] },
  { to: '/check', end: false, icon: Gamepad2, label: 'Check Game' },
  { to: '/build-pc', end: false, icon: Cpu, label: '3D Builder' },
  { to: '/history', end: false, icon: History, label: 'History' },
  { to: '/chat', end: false, icon: MessageCircle, label: 'Chat', allowedRoles: ['user', 'best_employee', 'tester', 'qa', 'superadmin'] },
  { to: '/users', end: false, icon: Users, label: 'Users', allowedRoles: ['admin', 'superadmin'] },
  { to: '/profile', end: false, icon: User, label: 'Profile' },
  { to: '/settings', end: false, icon: SettingsIcon, label: 'Settings' },
  { to: '/premium', end: false, icon: Crown, label: 'Premium', special: true },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  const sidebarInner = (
    <>
      <div className="border-b border-white/10 px-6 py-6">
        <NavLink to="/" className="block" onClick={() => setMobileOpen(false)}>
          <span className="font-orbitron text-xl font-black neon-text-primary">Game Checker</span>
        </NavLink>
        <p className="mt-2 truncate text-xs text-gray-500">PC compatibility</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-4">
        {items.map(({ to, end, icon: Icon, label, special, allowedRoles }) => {
          const navLink = (
            <NavLink 
              key={to} 
              to={to} 
              end={end} 
              className={({ isActive }) => 
                special 
                  ? `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 ${isActive ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'text-yellow-500/80 hover:text-yellow-400 hover:bg-yellow-500/10 border border-transparent'}`
                  : navClass({ isActive })
              } 
              onClick={() => setMobileOpen(false)}
            >
              <Icon className={`h-5 w-5 shrink-0 ${special ? 'text-yellow-400' : 'text-cyan-400/90'}`} aria-hidden />
              {label}
              {special && <span className="ml-auto flex h-2 w-2 rounded-full bg-yellow-400 animate-pulse"></span>}
            </NavLink>
          );

          if (allowedRoles) {
            return (
              <RoleGuard key={to} allowedRoles={allowedRoles}>
                {navLink}
              </RoleGuard>
            );
          }

          return navLink;
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-xl bg-black/30 px-3 py-2">
          <p className="truncate text-sm font-medium text-white">{user?.name}</p>
          <p className="truncate text-xs text-gray-500">{user?.email}</p>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/20"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </motion.button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-slate-900/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          className="rounded-lg p-2 text-gray-300 hover:bg-white/10 hover:text-white"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>
        <span className="font-orbitron text-sm font-bold text-white">Game Checker</span>
        <div className="w-10" />
      </div>

      {/* Desktop sidebar */}
      <motion.aside
        initial={false}
        className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col overflow-hidden border-r border-white/10 bg-slate-900/95 backdrop-blur-xl lg:flex"
      >
        {sidebarInner}
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="fixed left-0 top-0 z-50 flex h-full w-64 max-w-[85vw] flex-col overflow-hidden border-r border-white/10 bg-slate-900 shadow-2xl lg:hidden"
            >
              <div className="flex justify-end border-b border-white/10 p-2">
                <button
                  type="button"
                  className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              {sidebarInner}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
