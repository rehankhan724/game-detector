import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import SpecForm from '../components/SpecForm';
import ResultCard from '../components/ResultCard';
import api from '../services/api';

export default function CheckGame() {
  const location = useLocation();
  const [initialGame, setInitialGame] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const name = location.state?.gameName;
    if (typeof name === 'string' && name.trim()) {
      setInitialGame(name.trim());
    } else {
      setInitialGame('');
    }
  }, [location.state]);

  const handleCheck = async (formData) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/check', formData);
      setResult({
        result: res.data.result,
        fps: res.data.fps,
        settings: res.data.settings,
        message: res.data.reason,
      });
    } catch (err) {
      setResult({
        result: 'ERROR',
        message: err.response?.data?.error || 'Failed to connect to the server. Is it running?',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-4xl"
    >
      <div className="mb-8">
        <h1 className="font-orbitron text-3xl font-black text-white md:text-4xl">Check Game</h1>
        <p className="mt-2 text-gray-400">Select your hardware and run an AI compatibility check.</p>
      </div>

      <div className="glass-card rounded-3xl p-6 md:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-8 w-2 rounded-full bg-primary" />
          <h2 className="font-orbitron text-xl font-bold text-white">Hardware specs</h2>
        </div>

        <SpecForm
          key={initialGame ? initialGame : 'no-prefill'}
          onSubmit={handleCheck}
          isLoading={loading}
          onReset={() => setResult(null)}
          initialGameName={initialGame}
        />

        {result && (
          <div className="mt-8">
            <ResultCard
              result={result.result}
              fps={result.fps}
              settings={result.settings}
              message={result.message}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
