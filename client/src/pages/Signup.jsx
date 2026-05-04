import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import PasswordField from '../components/ui/PasswordField';
import { isPasswordValid } from '../utils/passwordRules';

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signup, user, isLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated and loading is complete
  if (!isLoading && user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await signup(name, email, password);
      navigate('/login'); // Redirect to login after successful signup
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Background Animated Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/20 blur-[120px] animate-glow-pulse pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] animate-glow-pulse pointer-events-none" style={{ animationDelay: '1s' }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card rounded-2xl w-full max-w-md p-8 relative z-10 mx-4"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black font-orbitron neon-text-primary mb-2">Create Account</h2>
          <p className="text-gray-400 text-sm">Join the PC Game Checker community</p>
        </div>
        
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-center mb-6 text-sm"
          >
            {error}
          </motion.div>
        )}
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-gray-400 font-medium ml-1">Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              className="glass-input" 
              placeholder="Enter your name"
              required 
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm text-gray-400 font-medium ml-1">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="glass-input" 
              placeholder="Enter your email"
              required 
            />
          </div>
          
          <PasswordField
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            showStrength
            showValidationHints
          />

          <motion.button
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="btn-primary mt-4"
            disabled={!name.trim() || !email.trim() || !isPasswordValid(password)}
          >
            <span className="font-orbitron tracking-wide">Sign Up</span>
          </motion.button>
        </form>
        
        <div className="mt-8 text-center text-sm text-gray-400">
          Already have an account? <Link to="/login" className="text-primary hover:text-primary-glow font-medium transition-colors ml-1">Log in</Link>
        </div>
      </motion.div>
    </div>
  );
}

export default Signup;
