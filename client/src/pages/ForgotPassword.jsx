import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import PasswordField from '../components/ui/PasswordField';
import { isPasswordValid } from '../utils/passwordRules';

function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', { email, otp });
      setResetToken(res.data.resetToken);
      setMessage(res.data.message);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      return setError('Passwords do not match');
    }
    if (!isPasswordValid(newPassword)) {
      return setError('Password must be at least 6 characters and include a number');
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, newPassword, resetToken });
      setMessage('Password reset successful. Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const slideVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Background Animated Orbs */}
      <div className="absolute top-[-10%] left-[50%] translate-x-[-50%] w-[40%] h-[40%] rounded-full bg-purple-500/20 blur-[120px] animate-glow-pulse pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-card rounded-2xl w-full max-w-md p-8 relative z-10 mx-4"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black font-orbitron neon-text-primary mb-2">
            {step === 1 && 'Reset Password'}
            {step === 2 && 'Verify Code'}
            {step === 3 && 'New Password'}
          </h2>
          <p className="text-gray-400 text-sm">
            {step === 1 && 'Enter your email to receive an OTP'}
            {step === 2 && 'Enter the 6-digit code sent to your email'}
            {step === 3 && 'Create a strong new password'}
          </p>
        </div>
        
        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-center mb-6 text-sm"
            >
              {error}
            </motion.div>
          )}
          {message && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-green-500/10 border border-green-500/50 text-green-400 p-3 rounded-lg text-center mb-6 text-sm"
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.form 
                key="step1"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.3 }}
                onSubmit={handleRequestOTP} 
                className="flex flex-col gap-5"
              >
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-400 font-medium ml-1">Email Address</label>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    className="glass-input" 
                    required 
                    placeholder="Enter your registered email"
                  />
                </div>
                <motion.button whileTap={{ scale: 0.95 }} type="submit" className="btn-primary mt-2 flex justify-center items-center gap-2" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <span className="font-orbitron tracking-wide">Send OTP</span>}
                </motion.button>
              </motion.form>
            )}

            {step === 2 && (
              <motion.form 
                key="step2"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.3 }}
                onSubmit={handleVerifyOTP} 
                className="flex flex-col gap-5"
              >
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-400 font-medium ml-1">OTP Code</label>
                  <input 
                    type="text" 
                    value={otp} 
                    onChange={e => setOtp(e.target.value)} 
                    className="glass-input text-center text-2xl tracking-[0.5em] font-orbitron font-bold" 
                    required 
                    placeholder="000000"
                    maxLength={6}
                  />
                </div>
                <motion.button whileTap={{ scale: 0.95 }} type="submit" className="btn-primary mt-2 flex justify-center items-center gap-2" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <span className="font-orbitron tracking-wide">Verify OTP</span>}
                </motion.button>
                <div className="text-center mt-2 text-sm text-gray-400">
                  Didn't receive code? <button type="button" onClick={handleRequestOTP} className="text-primary hover:text-primary-glow font-medium ml-1 transition-colors">Resend</button>
                </div>
              </motion.form>
            )}

            {step === 3 && (
              <motion.form 
                key="step3"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.3 }}
                onSubmit={handleResetPassword} 
                className="flex flex-col gap-5"
              >
                <PasswordField
                  label="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  showStrength
                  showValidationHints
                />
                <PasswordField
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  showStrength={false}
                  showValidationHints={false}
                />
                <motion.button whileTap={{ scale: 0.95 }} type="submit" className="btn-primary mt-2 flex justify-center items-center gap-2" disabled={loading || !isPasswordValid(newPassword) || newPassword !== confirmPassword}>
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <span className="font-orbitron tracking-wide">Reset Password</span>}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {step === 1 && (
          <div className="mt-8 text-center text-sm text-gray-400">
            Remembered your password? <Link to="/login" className="text-primary hover:text-primary-glow font-medium transition-colors ml-1">Log in</Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default ForgotPassword;
