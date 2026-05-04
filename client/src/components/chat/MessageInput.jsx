import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../contexts/ChatContext';
import './MessageInput.css';

const MessageInput = ({ onSendMessage }) => {
  const { currentChat, startTyping, stopTyping } = useChat();

  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // ✅ Focus input when chat changes
  useEffect(() => {
    if (currentChat && inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentChat]);

  // ✅ Handle typing
  const handleInputChange = (e) => {
    const value = e.target.value;
    setMessage(value);

    if (!currentChat) return;

    // start typing
    if (value.length > 0 && startTyping) {
      startTyping(currentChat.id);
    }

    // clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // stop typing after delay
    typingTimeoutRef.current = setTimeout(() => {
      if (stopTyping) {
        stopTyping(currentChat.id);
      }
    }, 1000);
  };

  // ✅ Send message
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim() || !currentChat || isSubmitting) return;

    setIsSubmitting(true);

    try {
      if (onSendMessage) {
        onSendMessage(message.trim());
      }
      setMessage('');

      // stop typing immediately after send
      if (stopTyping) {
        stopTyping(currentChat.id);
      }

      inputRef.current?.focus();
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ✅ Enter key send
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // ✅ Stop typing when cleared
  useEffect(() => {
    if (message.length === 0 && currentChat && stopTyping) {
      stopTyping(currentChat.id);
    }
  }, [message, currentChat, stopTyping]);

  // ✅ Cleanup (VERY IMPORTANT)
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (stopTyping && currentChat) {
        stopTyping(currentChat.id);
      }
    };
  }, [currentChat, stopTyping]);

  if (!currentChat) return null;

  return (
    <div className="message-input">
      <form onSubmit={handleSubmit} className="message-form">
        <div className="input-container">
          <textarea
            ref={inputRef}
            value={message}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="message-textarea"
            rows={1}
            disabled={isSubmitting}
          />

          <button
            type="submit"
            className={`send-button ${isSubmitting ? 'sending' : ''}`}
            disabled={!message.trim() || isSubmitting}
          >
            {isSubmitting ? (
              <div className="sending-spinner"></div>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" className="send-icon">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            )}
          </button>
        </div>
      </form>
    </div>
    
  );
};

export default MessageInput;