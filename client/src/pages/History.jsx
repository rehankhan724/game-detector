import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import HistoryList from '../components/HistoryList';
import api from '../services/api';

export default function History() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/check/history');
        setHistory(res.data);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <h1 className="font-orbitron text-3xl font-black text-white md:text-4xl">History</h1>
      <p className="mt-2 text-gray-400">Your recent compatibility checks</p>

      <div className="glass-card mt-8 rounded-3xl p-6 md:p-8">
        <HistoryList history={history} />
      </div>
    </motion.div>
  );
}
