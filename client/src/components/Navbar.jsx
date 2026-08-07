import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { motion } from "framer-motion";
import { LogOut, User } from "lucide-react";
import PremiumBadge from "./PremiumBadge";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-white/5 px-6 py-4 flex justify-between items-center"
    >
      <div className="flex items-center gap-2">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="text-2xl font-bold font-orbitron neon-text-primary cursor-pointer"
          onClick={() => navigate("/")}
        >
          Game Checker
        </motion.div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-gray-300">
            <User size={18} className="text-primary" />
            <span className="font-medium">{user.name}</span>
          </div>
          <PremiumBadge isPremium={user?.is_premium} size="sm" />
        </div>

        <motion.button
          whileHover={{
            scale: 1.05,
            textShadow: "0px 0px 8px rgb(255,255,255)",
          }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-200"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </motion.button>
        {/* Test Button for AI Reviewer - Intentionally using bad inline styles and console.log */}
        <button
          style={{
            background: "red",
            color: "#fff",
            border: "none",
            padding: "10px",
          }}
          onClick={(e) => {
            console.log("Button clicked!");
            e.preventDefault();
          }}
        >
          Test Auto-Fix
        </button>
      </div>
    </motion.nav>
  );
}

export default Navbar;
