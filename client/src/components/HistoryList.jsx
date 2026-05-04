import React from 'react';
import { motion } from 'framer-motion';
import { History, Cpu } from 'lucide-react';

function HistoryList({ history }) {
  if (!history || history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-gray-500">
        <History size={48} className="mb-4 opacity-20" />
        <p>No recent checks found.</p>
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemAnim = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0, transition: { type: 'spring' } }
  };

  const getBadgeColor = (result) => {
    if (result === 'HIGH') return 'bg-green-500/20 text-green-400 border border-green-500/30';
    if (result === 'MEDIUM') return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
    if (result === 'LOW') return 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
    return 'bg-red-500/20 text-red-400 border border-red-500/30';
  };

  return (
    <motion.ul 
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-3"
    >
      {history.map((item) => (
        <motion.li 
          variants={itemAnim}
          whileHover={{ scale: 1.02, backgroundColor: 'rgba(30, 41, 59, 0.8)' }}
          key={item.id} 
          className="glass-card rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center transition-colors duration-300"
        >
          <div className="flex flex-col gap-1 w-full sm:w-auto flex-1 pr-4">
            <div className="font-orbitron font-bold text-lg text-white tracking-wide">
              {item.game_name}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-400 font-medium mt-1">
              <Cpu size={12} className="text-primary" />
              <span>{item.processor} • {item.ram} • {item.gpu}</span>
            </div>
            {(item.fps && item.fps !== 'N/A' || item.settings && item.settings !== 'N/A') && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-300 mt-1.5 bg-black/30 p-2 rounded-md border border-white/5 inline-block">
                {item.fps && item.fps !== 'N/A' && (
                  <span className="flex items-center gap-1">
                    <span className="text-yellow-400">⚡</span> {item.fps}
                  </span>
                )}
                {item.settings && item.settings !== 'N/A' && (
                  <span className="flex items-center gap-1">
                    <span className="text-blue-400">⚙️</span> {item.settings}
                  </span>
                )}
              </div>
            )}
            <div className="text-xs text-gray-500 mt-2">
              {new Date(item.created_at).toLocaleString()}
            </div>
          </div>
          
          <span className={`mt-3 sm:mt-0 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getBadgeColor(item.result)}`}>
            {item.result === 'NOT RUN' ? 'NOT SUPPORTED' : item.result}
          </span>
        </motion.li>
      ))}
    </motion.ul>
  );
}

export default HistoryList;
