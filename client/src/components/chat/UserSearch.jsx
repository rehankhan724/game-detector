import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import './UserSearch.css';

const UserSearch = () => {
  const { setCurrentChat } = useChat();
  const { user: currentUser } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  
  const searchTimeoutRef = useRef(null);
  const dropdownRef = useRef(null);

  // Debounced search function
  const searchUsers = useCallback(async (query) => {
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const response = await api.get(`/users/search?q=${encodeURIComponent(query.trim())}`);
      setSearchResults(response.data.users || []);
      setShowDropdown(true);
    } catch (err) {
      console.error('Error searching users:', err);
      setError('Something went wrong');
      setSearchResults([]);
      setShowDropdown(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle input change with debounce
  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout for debounce (300ms)
    if (value.trim().length >= 2) {
      searchTimeoutRef.current = setTimeout(() => {
        searchUsers(value);
      }, 300);
    } else {
      setSearchResults([]);
      setShowDropdown(false);
    }
  };

  // Handle user selection
  const handleUserSelect = (user) => {
    setCurrentChat(user);
    setSearchTerm('');
    setSearchResults([]);
    setShowDropdown(false);
    
    // Focus back to input after selection
    setTimeout(() => {
      document.querySelector('.user-search-input')?.focus();
    }, 100);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowDropdown(false);
      setSearchTerm('');
    }
  };

  return (
    <div className="user-search" ref={dropdownRef}>
      <div className="search-input-container">
        <input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Search users by name or email..."
          className="user-search-input"
          autoComplete="off"
        />
        
        {isLoading && (
          <div className="search-loading">
            <div className="search-spinner"></div>
          </div>
        )}
        
        {!isLoading && searchTerm && (
          <div className="search-clear" onClick={() => {
            setSearchTerm('');
            setSearchResults([]);
            setShowDropdown(false);
          }}>
            ×
          </div>
        )}
      </div>

      {/* Dropdown Results */}
      {showDropdown && (
        <div className="search-dropdown">
          {error ? (
            <div className="search-error">
              {error}
            </div>
          ) : isLoading ? (
            <div className="search-loading-results">
              <div className="search-spinner"></div>
              <span>Searching users...</span>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="search-no-results">
              No registered users found
            </div>
          ) : (
            <div className="search-results-list">
              {searchResults.map((user) => (
                <div
                  key={user.id}
                  className="search-result-item"
                  onClick={() => handleUserSelect(user)}
                >
                  <div className="search-result-avatar">
                    <div className="avatar-circle">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  
                  <div className="search-result-info">
                    <div className="search-result-name">
                      {user.name}
                    </div>
                    <div className="search-result-email">
                      {user.email}
                    </div>
                  </div>
                  
                  <div className="search-result-action">
                    <span>Chat</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserSearch;
