import React, { useState, useContext, useCallback, useMemo } from 'react';
import StarRating from './StarRating';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../services/api';
import './ReviewForm.css';

const ReviewForm = ({ gameId, onReviewSubmitted, userReview }) => {
  const { user } = useAuth();
  const [rating, setRating] = useState(userReview?.rating || 0);
  const [reviewText, setReviewText] = useState(userReview?.review_text || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    setIsSubmitting(true);

    try {
      // Check if user is logged in
      if (!user) {
        setError('You must be logged in to submit a review');
        setIsSubmitting(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include', // Important for cookie-based authentication
        body: JSON.stringify({
          game_id: gameId,
          rating,
          review_text: reviewText.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      onReviewSubmitted && onReviewSubmitted(data);
      
      // Show success message
      setSuccess(userReview ? 'Review updated successfully!' : 'Review submitted successfully!');
      
      // Reset form if not editing
      if (!userReview) {
        setRating(0);
        setReviewText('');
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTextChange = useCallback((e) => {
    const text = e.target.value;
    setReviewText(text);
    setShowPreview(text.length > 0);
  }, []);

  const characterCountColor = useMemo(() => {
    const percentage = (reviewText.length / 1000) * 100;
    if (percentage >= 90) return '#dc3545';
    if (percentage >= 75) return '#ffc107';
    return '#28a745';
  }, [reviewText.length]);

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="review-form">
      <h3>{userReview ? 'Edit Your Review' : 'Write a Review'}</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Rating *</label>
          <StarRating 
            rating={rating} 
            onRatingChange={setRating}
            size="large"
          />
        </div>

        <div className="form-group">
          <label htmlFor="review-text">Review</label>
          <textarea
            id="review-text"
            value={reviewText}
            onChange={handleTextChange}
            placeholder="Share your experience with this game..."
            rows={4}
            maxLength={1000}
          />
          <div className="character-count" style={{ color: characterCountColor }}>
            {reviewText.length}/1000 characters
            {reviewText.length > 0 && (
              <span className="typing-indicator"> • Typing...</span>
            )}
          </div>
        </div>

        {/* Live Preview */}
        {showPreview && reviewText.trim() && (
          <div className="live-preview">
            <h4>Live Preview:</h4>
            <div className="preview-content">
              <div className="preview-header">
                <span className="preview-author">{user?.name || 'Anonymous'}</span>
                <StarRating rating={rating} readonly size="small" />
              </div>
              <p className="preview-text">{reviewText}</p>
              <div className="preview-time">
                {formatTimeAgo(new Date())}
              </div>
            </div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <button 
          type="submit" 
          className="submit-btn"
          disabled={isSubmitting || rating === 0}
        >
          {isSubmitting ? 'Submitting...' : (userReview ? 'Update Review' : 'Submit Review')}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;
