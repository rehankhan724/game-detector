import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, AlertOctagon, XCircle, Zap, Settings as SettingsIcon, Gamepad2 } from 'lucide-react';

function ResultCard({ result, fps, settings, message }) {
  // result comes as HIGH, MEDIUM, LOW, NOT RUN, or ERROR
  
  const getConfig = () => {
    switch (result) {
      case 'HIGH':
        return {
          color: 'text-green-400',
          borderColor: 'border-green-500/50',
          shadow: 'shadow-[0_0_20px_rgba(74,222,128,0.2)]',
          bg: 'bg-green-500/10',
          icon: <CheckCircle className="text-green-400" size={36} />
        };
      case 'MEDIUM':
        return {
          color: 'text-yellow-400',
          borderColor: 'border-yellow-500/50',
          shadow: 'shadow-[0_0_20px_rgba(250,204,21,0.2)]',
          bg: 'bg-yellow-500/10',
          icon: <AlertTriangle className="text-yellow-400" size={36} />
        };
      case 'LOW':
        return {
          color: 'text-orange-400',
          borderColor: 'border-orange-500/50',
          shadow: 'shadow-[0_0_20px_rgba(251,146,60,0.2)]',
          bg: 'bg-orange-500/10',
          icon: <AlertOctagon className="text-orange-400" size={36} />
        };
      case 'ERROR':
      default:
        // Assume NOT RUN or NOT SUPPORTED
        return {
          color: 'text-red-400',
          borderColor: 'border-red-500/50',
          shadow: 'shadow-[0_0_20px_rgba(248,113,113,0.2)]',
          bg: 'bg-red-500/10',
          icon: <XCircle className="text-red-400" size={36} />
        };
    }
  };

  const config = getConfig();
  const showDetails = result !== 'ERROR' && result !== 'NOT SUPPORTED' && result !== 'NOT RUN';

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      className={`mt-8 p-6 rounded-xl border ${config.borderColor} ${config.bg} ${config.shadow} backdrop-blur-md flex flex-col gap-4`}
    >
      <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="flex-shrink-0"
        >
          {config.icon}
        </motion.div>
        <div className="flex flex-col gap-1">
          <h3 className={`font-orbitron font-bold text-3xl ${config.color} tracking-wider uppercase`}>
            {result === 'NOT RUN' ? 'NOT SUPPORTED' : result}
          </h3>
          <p className="text-gray-300 font-medium leading-relaxed">
            {message}
          </p>
        </div>
      </div>
      
      {showDetails && (fps || settings) && (
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/10">
          {fps && (
            <div className="flex items-center gap-3 bg-black/40 p-3 rounded-lg border border-white/5">
              <Zap className="text-yellow-400" size={20} />
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Estimated FPS</p>
                <p className="text-white font-medium">{fps}</p>
              </div>
            </div>
          )}
          {settings && (
            <div className="flex items-center gap-3 bg-black/40 p-3 rounded-lg border border-white/5">
              <SettingsIcon className="text-blue-400" size={20} />
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Rec. Settings</p>
                <p className="text-white font-medium">{settings}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default ResultCard;
