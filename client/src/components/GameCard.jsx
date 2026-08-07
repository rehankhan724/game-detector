import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import StarRating from './StarRating';
import { API_BASE_URL } from '../services/api';

export default function GameCard({ game, index = 0, variant = 'grid' }) {
  const navigate = useNavigate();
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  
  const sizing =
    variant === 'scroll'
      ? 'w-[min(280px,85vw)] shrink-0 sm:w-[300px]'
      : 'w-full';

  useEffect(() => {
    fetchGameRating();
  }, [game.id]);

  const fetchGameRating = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/reviews/average/${game.id}`);
      const data = await response.json();
      setAverageRating(parseFloat(data.average_rating));
      setTotalReviews(data.total_reviews);
    } catch (err) {
      console.error('Error fetching game rating:', err);
    }
  };

  const handleCheckCompatibility = () => {
    navigate('/check', { state: { gameName: game.gameName } });
  };

  const handleViewDetails = () => {
    navigate(`/game/${game.id}`);
  };
  // Test function with bad practices
function getUserData(userId) {
    let data = null;
    console.log("fetching data..."); // AI should flag this console.log
    if (userId == null) {
        return "No ID";
    }
    return data;
}

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      whileHover={{ scale: 1.03 }}
      className={`group relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50 shadow-lg transition-shadow duration-300 hover:border-cyan-400/60 hover:shadow-[0_0_28px_rgba(59,130,246,0.45)] ${sizing}`}
    >
      <img
        src={game.image}
        alt={game.name}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
        loading="lazy"
        decoding="async"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <h3 className="font-orbitron text-base font-bold tracking-wide text-white drop-shadow-md md:text-lg">
          {game.name}
        </h3>
        
        {/* Rating Display */}
        <div className="mt-2 flex items-center gap-2">
          <StarRating rating={averageRating} readonly size="small" />
          {totalReviews > 0 && (
            <span className="text-xs text-white/80">
              ({totalReviews})
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-3 flex gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCheckCompatibility();
            }}
            className="flex-1 bg-cyan-500/90 hover:bg-cyan-500 text-white text-xs px-3 py-1.5 rounded-md transition-colors"
          >
            Check Compatibility
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleViewDetails();
            }}
            className="flex-1 bg-purple-500/90 hover:bg-purple-500 text-white text-xs px-3 py-1.5 rounded-md transition-colors"
          >
            View Details
          </button>
        </div>
      </div>
    </motion.article>
  );
}
