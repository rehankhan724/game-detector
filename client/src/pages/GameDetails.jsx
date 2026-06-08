import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StarRating from '../components/StarRating';
import ReviewForm from '../components/ReviewForm';
import ReviewsList from '../components/ReviewsList';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../services/api';
import './GameDetails.css';

const GameDetails = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [game, setGame] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userReview, setUserReview] = useState(null);

  useEffect(() => {
    if (gameId) {
      fetchGameData();
      fetchReviews();
      fetchAverageRating();
    }
  }, [gameId]);

  const fetchGameData = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!gameId) {
        setError('Invalid game ID');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/games/${gameId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          setError('Game not found. Please check the game ID and try again.');
          return;
        } else if (response.status >= 500) {
          setError('Server error. Please try again later.');
          return;
        } else {
          setError('Failed to fetch game data. Please try again.');
          return;
        }
      }
      
      const data = await response.json();
      
      if (!data || !data.id) {
        setError('Invalid game data received');
        return;
      }
      
      setGame(data);
    } catch (err) {
      console.error('Error fetching game data:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      if (!gameId) return;
      
      const response = await fetch(`${API_BASE_URL}/reviews/${gameId}`);
      
      if (!response.ok) {
        console.error('Failed to fetch reviews:', response.status);
        setReviews([]);
        return;
      }
      
      const data = await response.json();
      setReviews(Array.isArray(data) ? data : []);
      
      // Check if current user has reviewed this game
      if (user) {
        try {
          const existingReview = data.find(review => review.user_name === user.name);
          setUserReview(existingReview || null);
        } catch (userErr) {
          console.error('Error finding user review:', userErr);
        }
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setReviews([]);
    }
  };

  const fetchAverageRating = async () => {
    try {
      if (!gameId) return;
      
      const response = await fetch(`${API_BASE_URL}/reviews/average/${gameId}`);
      
      if (!response.ok) {
        console.error('Failed to fetch average rating:', response.status);
        setAverageRating(0);
        setTotalReviews(0);
        return;
      }
      
      const data = await response.json();
      setAverageRating(parseFloat(data.average_rating) || 0);
      setTotalReviews(parseInt(data.total_reviews) || 0);
    } catch (err) {
      console.error('Error fetching average rating:', err);
      setAverageRating(0);
      setTotalReviews(0);
    }
  };

  const handleReviewSubmitted = (newReview) => {
    // Refresh reviews and average rating
    fetchReviews();
    fetchAverageRating();
    setUserReview(newReview);
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="game-details loading">
        <div className="loading-container">
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
          <div className="loading-text">
            <h2>Loading game details...</h2>
            <p>Please wait while we fetch the latest information</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="game-details error">
        <div className="error-message">
          <div className="error-icon">⚠️</div>
          <h2>Oops! Something went wrong</h2>
          <p>{error || 'Game not found. Please check the game ID and try again.'}</p>
          <div className="error-actions">
            <button onClick={handleBack} className="back-btn">← Go Back</button>
            <button onClick={fetchGameData} className="retry-btn">🔄 Retry</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-details">
      <div className="game-header" style={{ animation: 'fadeIn 0.5s ease-in' }}>
        <button onClick={handleBack} className="back-btn">
          ← Back to Games
        </button>
        
        <div className="game-info">
          <h1>{game.name}</h1>
          <div className="rating-summary">
            <StarRating rating={averageRating} readonly size="large" />
            <div className="rating-text">
              <span className="average-rating">{averageRating.toFixed(1)}</span>
              <span className="total-reviews">({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})</span>
            </div>
          </div>
        </div>
      </div>

      <div className="game-content" style={{ animation: 'slideUp 0.6s ease-out 0.2s both' }}>
        <div className="game-description">
          <h2>About this game</h2>
          <p>{game.description}</p>
        </div>

        <div className="reviews-section">
          <div className="review-form-section">
            <ReviewForm 
              gameId={gameId} 
              onReviewSubmitted={handleReviewSubmitted}
              userReview={userReview}
            />
          </div>

          <div className="reviews-list-section">
            <ReviewsList reviews={reviews} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameDetails;
