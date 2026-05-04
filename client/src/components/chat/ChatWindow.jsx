import React, { useEffect, useRef, useState } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import MessageInput from './MessageInput';
import api from '../../services/api';
import './ChatWindow.css';

const ChatWindow = () => {
  const { user } = useAuth();
  const { 
    currentChat, 
    typingUsers, 
    isUserOnline,
    sendMessage,
    socket
  } = useChat();
  
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load message history when currentChat changes
  useEffect(() => {
    if (currentChat && currentChat.id) {
      loadMessageHistory(currentChat.id);
    } else {
      setMessages([]);
    }
  }, [currentChat?.id]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    // Add 100ms delay to ensure DOM has finished rendering new message bubbles
    setTimeout(() => {
      scrollToBottom();
    }, 100);
  }, [messages.length]); // Trigger specifically when messages array length changes

  // Listen for new messages via socket
  useEffect(() => {
    if (!currentChat || !socket) return;

    const handleReceiveMessage = (newMessage) => {
      // Only add message if it's for the current chat
      if ((newMessage.sender_id === currentChat.id && newMessage.receiver_id === user.id) ||
          (newMessage.receiver_id === currentChat.id && newMessage.sender_id === user.id)) {
        setMessages(prev => [...prev, newMessage]);
        
        // Check if this is an incoming message and I'm actively looking at this chat
        if (newMessage.sender_id === currentChat.id && newMessage.receiver_id === user.id) {
          // I'm actively looking at this chat, mark as read immediately
          socket.emit('mark_as_read', { message_ids: [newMessage.id] });
        } else if (newMessage.sender_id !== user.id) {
          // This is an incoming message but I'm not looking at this chat, mark as delivered
          socket.emit('mark_as_delivered', { message_ids: [newMessage.id] });
        }
      }
    };

    const handleMessageStatusUpdate = (statusUpdate) => {
      // Update message status in local state
      setMessages(prev => prev.map(msg => 
        statusUpdate.message_ids.includes(msg.id) 
          ? { ...msg, status: statusUpdate.status }
          : msg
      ));
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('message_status_update', handleMessageStatusUpdate);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('message_status_update', handleMessageStatusUpdate);
    };
  }, [currentChat, user.id, socket]);

  const loadMessageHistory = async (otherUserId) => {
    setLoading(true);
    try {
      console.log('🔄 Loading message history for user:', otherUserId);
      const response = await api.get(`/messages/${otherUserId}`);
      const messageHistory = response.data.messages || [];
      console.log('✅ Loaded message history:', messageHistory.length, 'messages');
      setMessages(messageHistory);
    } catch (error) {
      console.error('❌ Error loading message history:', error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Format message time like WhatsApp
  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).replace(' ', '');
  };

  // Check if message is sent by current user
  const isOwnMessage = (message) => {
    return message.sender_id === user.id;
  };

  // WhatsApp-style read receipt ticks
  const ReadReceiptIcon = ({ status }) => {
    switch (status) {
      case 'sent':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-gray-400">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="currentColor"/>
          </svg>
        );
      case 'delivered':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-gray-400">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="currentColor"/>
            <path d="M19 16.17L15.83 12l-1.42 1.41L19 19l6-6-1.41-1.41L19 16.17z" fill="currentColor"/>
          </svg>
        );
      case 'read':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-blue-500">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="currentColor"/>
            <path d="M19 16.17L15.83 12l-1.42 1.41L19 19l6-6-1.41-1.41L19 16.17z" fill="currentColor"/>
          </svg>
        );
      default:
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-gray-400">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="currentColor"/>
          </svg>
        );
    }
  };

  if (!currentChat) {
    return (
      <div className="chat-window">
        <div className="empty-chat">
          <div className="empty-chat-icon">💬</div>
          <h3>Select a conversation</h3>
          <p>Choose a user from the list to start chatting</p>
        </div>
      </div>
    );
  }

  const isTyping = typingUsers[currentChat.id];
  const online = isUserOnline(currentChat.id);

  return (
    <div className="chat-window">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-user-info">
          <div className="user-avatar">
            <div className="avatar-circle">
              {currentChat.name.charAt(0).toUpperCase()}
            </div>
            <div className={`online-indicator ${online ? 'online' : 'offline'}`}></div>
          </div>
          <div className="user-details">
            <h4>{currentChat.name}</h4>
            <span className="user-status">
              {online ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="messages-container">
        {loading ? (
          <div className="loading-messages">
            <div className="loading-spinner"></div>
            <p>Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="no-messages">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${isOwnMessage(message) ? 'sent' : 'received'}`}
              >
                <div className="message-content">
                  <div className="message-bubble">
                    <p>{message.message}</p>
                    <span className="message-time">
                      {formatMessageTime(message.created_at)}
                      {isOwnMessage(message) && (
                        <ReadReceiptIcon status={message.status || 'sent'} />
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="typing-indicator">
                <div className="typing-bubble">
                  <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <span className="typing-text">typing...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <MessageInput 
        onSendMessage={(messageText) => {
          if (messageText.trim() && currentChat) {
            sendMessage(currentChat.id, messageText);
          }
        }}
      />
    </div>
  );
};

export default ChatWindow;
