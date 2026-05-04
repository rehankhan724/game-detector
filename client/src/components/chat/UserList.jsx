import React, { useState, useEffect } from 'react';
import { useChat } from '../../contexts/ChatContext';
import UserSearch from './UserSearch';
import api from '../../services/api';
import './UserList.css';

const UserList = () => {
  const { onlineUsers, currentChat, setCurrentChat, conversations, loading, messages } = useChat();
  const [searchTerm, setSearchTerm] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  
  console.log('UserList - onlineUsers:', onlineUsers);
  console.log('UserList - onlineUsers.length:', onlineUsers.length);

  // Load real users from database
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await api.get('/users');
        const users = response.data.users || [];
        setAllUsers(users);
        console.log('Loaded users from database:', users);
      } catch (error) {
        console.error('Error loading users:', error);
        // Fallback to empty array if API fails
        setAllUsers([]);
      }
    };

    loadUsers();
  }, []);

  // Filter users based on search term
  const filteredUsers = allUsers.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Check if user is online
  const isUserOnline = (userId) => {
    console.log('Checking if user', userId, 'is online. Online users:', onlineUsers);
    // onlineUsers is an array of user objects, check if any user has matching id
    return onlineUsers.some(user => user.id === userId);
  };

  // Get last message for user
  const getLastMessage = (userId) => {
    const conversation = conversations.find(conv => conv.otherUser.id === userId);
    return conversation?.lastMessage;
  };

  // Get unread message count for user
  const getUnreadCount = (userId) => {
    const userMessages = messages[userId] || [];
    return userMessages.filter(msg => 
      msg.sender_id === userId && 
      msg.status !== 'read' && 
      msg.receiver_id === currentChat?.user?.id
    ).length;
  };

  // Format last message time
  const formatLastMessageTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="user-list">
        <div className="user-list-header">
          <h3>Messages</h3>
        </div>
        <div className="loading-users">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-list">
      <div className="user-list-header">
        <h3>Messages</h3>
        <div className="connection-status">
          <div className={`status-dot ${onlineUsers.length > 0 ? 'online' : 'offline'}`}></div>
          <span>{onlineUsers.length} online</span>
        </div>
      </div>

      <div className="search-container">
        <UserSearch />
      </div>

      <div className="users-container">
        {filteredUsers.length === 0 ? (
          <div className="no-users">
            <p>No users found</p>
          </div>
        ) : (
          filteredUsers.map(user => {
            const lastMessage = getLastMessage(user.id);
            const isOnline = isUserOnline(user.id);
            const isSelected = currentChat?.id === user.id;
            const unreadCount = getUnreadCount(user.id);

            return (
              <div
                key={user.id}
                className={`user-item ${isSelected ? 'selected' : ''}`}
                onClick={() => setCurrentChat(user)}
              >
                <div className="user-avatar">
                  <div className="avatar-circle">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className={`online-indicator ${isOnline ? 'online' : 'offline'}`}></div>
                </div>
                
                <div className="user-info">
                  <div className="user-name-with-status">
                    <div className="user-name">{user.name}</div>
                    <div className={`user-status-text ${isOnline ? 'online' : 'offline'}`}>
                      {isOnline ? '🟢 Online' : '⚪ Offline'}
                    </div>
                    {unreadCount > 0 && (
                      <div className="unread-badge">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </div>
                    )}
                  </div>
                  {lastMessage && (
                    <div className="last-message">
                      <span className="message-preview">
                        {lastMessage.message.length > 30 
                          ? `${lastMessage.message.substring(0, 30)}...`
                          : lastMessage.message
                        }
                      </span>
                      <span className="message-time">
                        {formatLastMessageTime(lastMessage.created_at)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default UserList;
