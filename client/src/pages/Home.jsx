import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Monitor, MessageSquare, Cloud, ChevronRight, Cpu } from 'lucide-react';
import api from '../services/api';

export default function Home() {
  const [games, setGames] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const res = await api.get('/games');
        setGames(res.data.games?.slice(0, 8) || []);
      } catch (err) {
        console.error('Failed to fetch games:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGames();
  }, []);

  return (
    <div className="min-h-[90vh] bg-zinc-950 text-white font-sans rounded-[2rem] overflow-hidden relative shadow-2xl border border-zinc-800/60">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-6 border-b border-zinc-800/50 relative z-20">
        <div className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent tracking-wide">
          GameDetector
        </div>
        <div className="flex gap-3 sm:gap-6 items-center">
          <Link to="/login" className="text-sm font-medium text-zinc-300 hover:text-white px-3 py-2 transition-colors">Login</Link>
          <Link to="/signup" className="text-sm font-semibold bg-white text-black hover:bg-zinc-200 px-5 py-2 rounded-full transition-colors">Register</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-32 flex flex-col items-center justify-center text-center z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[600px] h-[300px] md:h-[400px] bg-gradient-to-r from-zinc-800 to-zinc-900 blur-3xl -z-10 opacity-60 rounded-full"></div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight"
        >
          Can Your PC Run It? <br />
          <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Find Out Instantly.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-zinc-400 text-base sm:text-lg md:text-xl max-w-2xl mb-10 px-4"
        >
          Check system requirements, explore our game database, and chat with gamers in real-time.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-6"
        >
          <Link to="/check" className="px-8 py-4 bg-white text-black font-semibold rounded-full hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)]">
            Get Started <ChevronRight size={18} />
          </Link>
          <a href="#recent-games" className="px-8 py-4 bg-transparent border border-zinc-700 text-white font-semibold rounded-full hover:bg-zinc-800 transition-colors flex items-center justify-center">
            Browse Games
          </a>
        </motion.div>
      </section>

      {/* Features Showcase */}
      <section className="px-6 py-20 border-t border-zinc-800/50 bg-zinc-950/80 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold mb-4"
            >
              What's Inside
            </motion.h2>
            <p className="text-zinc-400">Everything you need to level up your gaming experience.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Feature 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
              className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 hover:-translate-y-1 hover:bg-zinc-800/50 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-6">
                <Cpu className="text-blue-400" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-zinc-100">Instant Hardware Check</h3>
              <p className="text-zinc-400 leading-relaxed">Compare your RAM and GPU against the top games to see if your rig can handle them smoothly.</p>
            </motion.div>
            {/* Feature 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
              className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 hover:-translate-y-1 hover:bg-zinc-800/50 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center mb-6">
                <MessageSquare className="text-purple-400" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-zinc-100">Real-Time Community Chat</h3>
              <p className="text-zinc-400 leading-relaxed">Connect with other gamers instantly via our live socket.io powered chat rooms and presence.</p>
            </motion.div>
            {/* Feature 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}
              className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 hover:-translate-y-1 hover:bg-zinc-800/50 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center mb-6">
                <Cloud className="text-cyan-400" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-zinc-100">Cloud-Powered Database</h3>
              <p className="text-zinc-400 leading-relaxed">High-quality game covers and real-time specs fetched directly from our Cloudinary database.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Recently Added Games */}
      <section id="recent-games" className="px-6 py-20 bg-zinc-950 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-12 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Recently Added Games</h2>
              <p className="text-zinc-400">Discover the latest additions to our platform.</p>
            </div>
            <Link to="/check" className="hidden md:flex text-cyan-400 hover:text-cyan-300 items-center gap-1 font-medium transition-colors pb-1">
              View All <ChevronRight size={18} />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-zinc-900/80 border border-zinc-800/80 animate-pulse relative overflow-hidden">
                  <div className="absolute bottom-0 left-0 right-0 p-5 flex flex-col justify-end gap-3">
                    <div className="h-8 w-3/4 bg-zinc-800/80 rounded"></div>
                    <div className="flex gap-2">
                      <div className="h-6 w-16 bg-zinc-800/80 rounded"></div>
                      <div className="h-6 w-16 bg-zinc-800/80 rounded"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : games.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {games.map((game) => (
                <Link to="/check" key={game.id} className="group relative overflow-hidden aspect-[3/4] rounded-xl bg-zinc-900 block cursor-pointer shadow-lg border border-zinc-800/50 hover:border-zinc-700/80 transition-colors">
                  {/* The Image */}
                  <img
                    src={game.image_url || 'https://via.placeholder.com/300x400'}
                    alt={game.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover' }}
                  />

                  {/* The Hover Overlay & Details */}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-900/80 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="flex flex-col justify-end p-5 h-full">
                      {/* The Title */}
                      <h3 className="text-2xl font-black text-white uppercase tracking-wider translate-y-4 group-hover:translate-y-0 transition-transform duration-300 line-clamp-2 drop-shadow-lg">
                        {game.title}
                      </h3>

                      {/* The Specs */}
                      <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-100">
                        <span className="bg-zinc-800/80 text-xs px-2 py-1 rounded border border-zinc-700/50 font-medium">
                          RAM: {game.min_ram}GB
                        </span>
                        <span className="bg-zinc-800/80 text-xs px-2 py-1 rounded border border-zinc-700/50 font-medium">
                          GPU: {game.min_gpu}
                        </span>
                      </div>

                      {/* The Action Button */}
                      <div className="mt-5 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-150">
                        <span className="inline-block w-full text-center px-4 py-2.5 bg-cyan-500/10 text-cyan-400 font-semibold rounded hover:bg-cyan-500 hover:text-white transition-colors duration-300 shadow-[0_0_15px_rgba(34,211,238,0.1)] group-hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                          Check Specs
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-zinc-900/50 rounded-3xl border border-zinc-800">
              <p className="text-zinc-400 text-lg">No games found in the database yet.</p>
            </div>
          )}
          <div className="mt-10 text-center md:hidden">
            <Link to="/check" className="inline-flex text-cyan-400 hover:text-cyan-300 items-center gap-1 font-medium transition-colors">
              View All Games <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 py-8 px-6 relative z-10 bg-zinc-950">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-lg font-bold text-white tracking-wide">
            GameDetector
          </div>
          <p className="text-zinc-500 text-sm">
            © {new Date().getFullYear()} GameDetector. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="#" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">Privacy</Link>
            <Link to="#" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
