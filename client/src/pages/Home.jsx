import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import { GAME_CATEGORIES, POPULAR_GAMES, getGamesByCategory } from '../constants/popularGames';

const sectionVariants = {
  hidden: { opacity: 0, y: 28 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Home() {
  const scrollToPopular = () => {
    document.getElementById('popular')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* Hero */}
      <motion.section
        id="hero"
        custom={0}
        variants={sectionVariants}
        initial="hidden"
        animate="show"
        className="dashboard-hero relative overflow-hidden rounded-3xl border border-white/10 px-6 py-16 text-center shadow-2xl md:px-12 md:py-24"
      >
        <div className="relative z-10 mx-auto max-w-3xl">
          <motion.h1
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="font-orbitron text-4xl font-black tracking-tight text-white md:text-5xl lg:text-6xl"
          >
            Welcome to Game Checker
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mt-4 text-lg text-gray-300 md:text-xl"
          >
            Check your PC performance instantly
          </motion.p>
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={scrollToPopular}
            className="mt-8 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-3 font-orbitron text-sm font-bold tracking-wide text-white shadow-[0_0_24px_rgba(59,130,246,0.45)]"
          >
            Browse games
          </motion.button>
        </div>
      </motion.section>

      {/* Popular */}
      <motion.section
        id="popular"
        custom={1}
        variants={sectionVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
      >
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-orbitron text-2xl font-bold text-white md:text-3xl">Popular games</h2>
            <p className="mt-1 text-sm text-gray-500">Click a card to run a compatibility check</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {POPULAR_GAMES.map((game, i) => (
            <GameCard key={game.id} game={game} index={i} variant="grid" />
          ))}
        </div>
      </motion.section>

      {/* Categories */}
      <motion.section
        id="categories"
        custom={2}
        variants={sectionVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
      >
        <h2 className="font-orbitron text-2xl font-bold text-white md:text-3xl">Categories</h2>
        <p className="mt-1 text-sm text-gray-500">Swipe sideways on mobile — same picks, sorted by genre</p>

        <div className="mt-8 space-y-10">
          {GAME_CATEGORIES.map((category, ci) => {
            const games = getGamesByCategory(category);
            if (games.length === 0) return null;
            return (
              <div key={category}>
                <h3 className="mb-4 font-orbitron text-lg font-semibold text-cyan-300/90">{category}</h3>
                <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory scrollbar-thin sm:mx-0 sm:px-0">
                  {games.map((game, i) => (
                    <div key={`${category}-${game.id}`} className="snap-start">
                      <GameCard game={game} index={ci * 3 + i} variant="scroll" />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
}
