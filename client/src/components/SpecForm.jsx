import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import GamerListbox from './ui/GamerListbox';
import GamerCombobox from './ui/GamerCombobox';
import { CPU_OPTIONS, GPU_OPTIONS, RAM_OPTIONS, STORAGE_OPTIONS } from '../constants/specOptions';
import { GAME_SUGGESTIONS } from '../constants/gameSuggestions';

const initialForm = () => ({
  processor: '',
  ram: '',
  gpu: '',
  storage: '',
  game_name: '',
});

function SpecForm({ onSubmit, isLoading, onReset, initialGameName = '' }) {
  const [formData, setFormData] = useState(() => ({
    ...initialForm(),
    game_name: initialGameName || '',
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [gameError, setGameError] = useState('');
  const [submitAttempted, setSubmitAttempted] = useState(false);

  useEffect(() => {
    if (initialGameName !== undefined && initialGameName !== null) {
      setFormData((prev) => ({ ...prev, game_name: initialGameName }));
    }
  }, [initialGameName]);

  const gameOk = useMemo(() => {
    const name = formData.game_name.trim();
    if (name.length < 3) return false;
    if (/^(.)\1+$/.test(name) || name.toLowerCase() === 'asdf' || name.toLowerCase() === '123') {
      return false;
    }
    return true;
  }, [formData.game_name]);

  const liveGameHint = useMemo(() => {
    const name = formData.game_name.trim();
    if (name.length === 0) return '';
    if (name.length < 3) return 'Enter at least 3 characters';
    if (/^(.)\1+$/.test(name) || name.toLowerCase() === 'asdf' || name.toLowerCase() === '123') {
      return 'Invalid game name, try again';
    }
    return '';
  }, [formData.game_name]);

  const canSubmit =
    Boolean(formData.processor && formData.ram && formData.gpu && formData.storage) && gameOk;

  const setField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (key === 'game_name') {
      setGameError('');
    }
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateFields = () => {
    const next = {};
    if (!formData.processor) next.processor = 'Please select your CPU';
    if (!formData.ram) next.ram = 'Please select RAM';
    if (!formData.gpu) next.gpu = 'Please select your GPU';
    if (!formData.storage) next.storage = 'Please select storage type';
    setFieldErrors(next);

    const name = formData.game_name.trim();
    let ge = '';
    if (name.length < 3) ge = 'Enter at least 3 characters';
    else if (/^(.)\1+$/.test(name) || name.toLowerCase() === 'asdf' || name.toLowerCase() === '123') {
      ge = 'Invalid game name, try again';
    }
    setGameError(ge);

    return Object.keys(next).length === 0 && !ge;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (!validateFields()) return;
    onSubmit(formData);
  };

  const handleReset = () => {
    setFormData(initialForm());
    setFieldErrors({});
    setGameError('');
    setSubmitAttempted(false);
    onReset?.();
  };

  const showSpecError = (key) => submitAttempted && fieldErrors[key];

  const inputVariants = {
    focus: { scale: 1.01, transition: { duration: 0.2 } },
    blur: { scale: 1, transition: { duration: 0.2 } },
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full" noValidate>
      <motion.div variants={inputVariants} initial="blur" className="flex flex-col gap-2 relative">
        <label htmlFor="game_name" className="text-sm text-gray-400 font-medium ml-1">
          Game Name
        </label>
        <motion.input
          whileFocus="focus"
          type="text"
          id="game_name"
          name="game_name"
          value={formData.game_name}
          onChange={(e) => setField('game_name', e.target.value)}
          className={`glass-input ${gameError || liveGameHint ? 'border-red-500 bg-red-500/10' : ''}`}
          placeholder="e.g. Cyberpunk 2077"
          list="game-suggestions-list"
          autoComplete="off"
        />
        <datalist id="game-suggestions-list">
          {GAME_SUGGESTIONS.map((g) => (
            <option key={g} value={g} />
          ))}
        </datalist>
        {(gameError || liveGameHint) && (
          <span className="text-red-400 text-xs ml-1 font-medium">{gameError || liveGameHint}</span>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <GamerListbox
          label="Processor"
          options={CPU_OPTIONS}
          value={formData.processor}
          onChange={(v) => setField('processor', v)}
          placeholder="Select your CPU"
          error={showSpecError('processor')}
        />
        <GamerListbox
          label="RAM"
          options={RAM_OPTIONS}
          value={formData.ram}
          onChange={(v) => setField('ram', v)}
          placeholder="Select RAM"
          error={showSpecError('ram')}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <GamerCombobox
          label="GPU (Graphics Card)"
          options={GPU_OPTIONS}
          value={formData.gpu}
          onChange={(v) => setField('gpu', v)}
          placeholder="Search or select GPU"
          error={showSpecError('gpu')}
        />
        <GamerListbox
          label="Storage Type"
          options={STORAGE_OPTIONS}
          value={formData.storage}
          onChange={(v) => setField('storage', v)}
          placeholder="Select storage"
          error={showSpecError('storage')}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-2">
        <motion.button
          type="submit"
          className="btn-primary flex justify-center items-center gap-2 sm:flex-1"
          disabled={isLoading || !canSubmit}
          whileTap={!isLoading && canSubmit ? { scale: 0.95 } : {}}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>Analyzing your PC...</span>
            </>
          ) : (
            <span className="font-orbitron tracking-wider">Check Game</span>
          )}
        </motion.button>
        <motion.button
          type="button"
          className="btn-secondary sm:flex-1 sm:max-w-[200px]"
          onClick={handleReset}
          disabled={isLoading}
          whileTap={!isLoading ? { scale: 0.98 } : {}}
        >
          <span className="font-orbitron tracking-wider text-sm">Reset</span>
        </motion.button>
      </div>
    </form>
  );
}

export default SpecForm;
