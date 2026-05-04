import React from 'react';
import StarRating from './StarRating';
import './ReviewsList.css';

const ReviewsList = ({ reviews, loading }) => {
  if (loading) {
    return (
      <div className="reviews-list">
        <div className="loading">Loading reviews...</div>
      </div>
    );
  }

  if (!reviews || reviews.length === 0) {
    return (
      <div className="reviews-list">
        <div className="no-reviews">
          <p>No reviews yet. Be the first to review this game!</p>
        </div>
      </div>
    );
  }

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="reviews-list">
      <h3>Reviews ({reviews.length})</h3>
      
      <div className="reviews-container">
        {reviews.map((review) => (
          <div key={review.id} className="review-card">
            <div className="review-header">
              <div className="reviewer-info">
                <span className="reviewer-name">{review.user_name}</span>
                <StarRating rating={review.rating} readonly size="small" />
              </div>
              <span className="review-date">{formatTimeAgo(review.created_at)}</span>
            </div>
            
            {review.review_text && (
              <div className="review-content">
                <p>{review.review_text}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewsList;
