import React, { useEffect } from 'react';
import { ChatProvider, useChat } from '../../contexts/ChatContext';
import UserList from './UserList';
import UserSearch from './UserSearch';
import ChatWindow from './ChatWindow';
import Toast, { showToast } from './Toast';
import './Chat.css';

// Inner component that uses the chat context
const ChatContent = () => {
  const { connected, loading } = useChat();

  // Make showToast globally available
  useEffect(() => {
    window.showToast = showToast;
    return () => {
      delete window.showToast;
    };
  }, []);

  // Show loading state
  if (loading) {
    return (
      <div className="chat-container">
        <div className="chat-loading">
          <div className="loading-spinner"></div>
          <p>Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-layout">
        {/* Left Panel - User List */}
        <div className="chat-sidebar flex flex-col">
          <UserSearch />
          <UserList />
        </div>
        
        {/* Right Panel - Chat Window */}
        <div className="chat-main">
          <ChatWindow />
        </div>
      </div>
      
      {/* Toast Notifications */}
      <Toast />
    </div>
  );
};

// Main Chat component that provides the context
const Chat = () => {
  return (
    <ChatProvider>
      <ChatContent />
    </ChatProvider>
  );
};

export default Chat;
