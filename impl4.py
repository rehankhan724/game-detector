from pathlib import Path
Path("client/src/components/chat/UserSearch.jsx").write_text("""import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../../services/api';
import './UserSearch.css';

const UserSearch = ({ onRequestSent }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [statusMap, setStatusMap] = useState({});
  const [sendingId, setSendingId] = useState(null);
  const searchTimeoutRef = useRef(null);
  const dropdownRef = useRef(null);

  const loadStatus = async (users) => {
    const entries = await Promise.all(
      users.map(async (u) => {
        try {
          const res = await api.get(`/users/friends/status/${u.id}`);
          return [u.id, res.data.status];
        } catch {
          return [u.id, 'none'];
        }
      })
    );
    setStatusMap(Object.fromEntries(entries));
  };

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
      const users = response.data.users || [];
      setSearchResults(users);
      setShowDropdown(true);
      await loadStatus(users);
    } catch (err) {
      setError('Something went wrong');
      setSearchResults([]);
      setShowDropdown(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSendRequest = async (e, user) => {
    e.stopPropagation();
    try {
      setSendingId(user.id);
      await api.post('/users/friends/request', { receiverId: user.id });
      setStatusMap((prev) => ({ ...prev, [user.id]: 'pending_sent' }));
      if (onRequestSent) onRequestSent();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to send friend request');
    } finally {
      setSendingId(null);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (value.trim().length >= 2) {
      searchTimeoutRef.current = setTimeout(() => searchUsers(value), 300);
    } else {
      setSearchResults([]);
      setShowDropdown(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const renderAction = (user) => {
    const status = statusMap[user.id] || 'none';
    if (status === 'accepted') return <span className="text-green-400 text-xs">Friends</span>;
    if (status === 'pending_sent') return <span className="text-yellow-400 text-xs">Pending</span>;
    if (status === 'pending_received') return <span className="text-blue-400 text-xs">Respond in Requests</span>;
    return (
      <button type="button" disabled={sendingId === user.id} onClick={(e) => handleSendRequest(e, user)} className="px-3 py-1 text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg disabled:opacity-50">
        {sendingId === user.id ? 'Sending...' : 'Add Friend'}
      </button>
    );
  };

  return (
    <div className="user-search p-4 border-b border-zinc-800" ref={dropdownRef}>
      <div className="search-input-container">
        <input type="text" value={searchTerm} onChange={handleInputChange} placeholder="Search users to add as friend..." className="user-search-input w-full" autoComplete="off" />
      </motion.div>
      {showDropdown && (
        <div className="search-dropdown mt-2">
          {error ? <motion.div className="search-error">{error}</motion.div> : searchResults.length === 0 ? <motion.div className="search-no-results">No users found</motion.div> : (
            <div className="search-results-list">
              {searchResults.map((user) => (
                <div key={user.id} className="search-result-item flex items-center justify-between gap-2 p-3 hover:bg-zinc-800 rounded-lg">
                  <div>
                    <div className="search-result-name text-white">{user.name}</div>
                    <div className="search-result-email text-xs text-zinc-400">{user.email}</div>
                  </motion.div>
                  {renderAction(user)}
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
};

export default UserSearch;
""".replace('motion.div','motion.div'), encoding='utf-8')
print('usersearch written')
