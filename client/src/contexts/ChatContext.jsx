import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import api, { SOCKET_BASE_URL } from '../services/api';
import { useAuth } from './AuthContext';

const initialState = {
  socket: null,
  connected: false,
  onlineUsers: [],
  messages: {},
  currentChat: null,
  typingUsers: {},
  loading: false,
  error: null,
  conversations: [],
  messageRequests: []
};

const CHAT_ACTIONS = {
  SET_SOCKET: 'SET_SOCKET',
  SET_CONNECTED: 'SET_CONNECTED',
  SET_ONLINE_USERS: 'SET_ONLINE_USERS',
  SET_MESSAGES: 'SET_MESSAGES',
  ADD_MESSAGE: 'ADD_MESSAGE',
  SET_CURRENT_CHAT: 'SET_CURRENT_CHAT',
  SET_TYPING: 'SET_TYPING',
  MARK_MESSAGES_READ: 'MARK_MESSAGES_READ',
  SET_MESSAGE_REQUESTS: 'SET_MESSAGE_REQUESTS'
};

const chatReducer = (state, action) => {
  switch (action.type) {
    case CHAT_ACTIONS.SET_SOCKET:
      return { ...state, socket: action.payload };

    case CHAT_ACTIONS.SET_CONNECTED:
      return { ...state, connected: action.payload };

    case CHAT_ACTIONS.SET_ONLINE_USERS:
      return { ...state, onlineUsers: action.payload };

    case CHAT_ACTIONS.SET_MESSAGES:
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.userId]: action.payload.messages
        }
      };

    case CHAT_ACTIONS.ADD_MESSAGE: {
      const { message, userId } = action.payload;
      return {
        ...state,
        messages: {
          ...state.messages,
          [userId]: [...(state.messages[userId] || []), message]
        }
      };
    }

    case CHAT_ACTIONS.SET_CURRENT_CHAT:
      return { ...state, currentChat: action.payload };

    case CHAT_ACTIONS.SET_TYPING:
      return {
        ...state,
        typingUsers: {
          ...state.typingUsers,
          [action.payload.userId]: action.payload.isTyping
        }
      };

    case CHAT_ACTIONS.MARK_MESSAGES_READ: {
      const { senderId } = action.payload;
      return {
        ...state,
        messages: {
          ...state.messages,
          [senderId]: state.messages[senderId]?.map(msg => 
            msg.sender_id === senderId ? { ...msg, is_read: true } : msg
          ) || []
        }
      };
    }

    case CHAT_ACTIONS.SET_MESSAGE_REQUESTS:
      return { ...state, messageRequests: action.payload };

    default:
      return state;
  }
};

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const socketRef = useRef(null);
  const { user } = useAuth();

  // Show browser notification for incoming messages
  const showNotification = (message) => {
    // Request notification permission if not granted
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          sendNotification(message);
        }
      });
    } else if (Notification.permission === 'granted') {
      sendNotification(message);
    }
  };

  const sendNotification = (message) => {
    const notification = new Notification(`New message from ${message.sender_name}`, {
      body: message.message,
      icon: '/favicon.ico',
      tag: `message-${message.sender_id}`,
      requireInteraction: false
    });

    // Focus on the chat window when notification is clicked
    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    // Auto-close after 5 seconds
    setTimeout(() => {
      notification.close();
    }, 5000);
  };

  useEffect(() => {
    if (!user) return;

    // Get access token from sessionStorage for socket authentication
    const accessToken = sessionStorage.getItem('accessToken');
    
    console.log('🔍 Frontend Socket Debug:');
    console.log('- Current User:', user);
    console.log('- Access Token from sessionStorage:', accessToken ? '✅ Token found' : '❌ No token');
    console.log('- Token length:', accessToken?.length || 0);
    
    const socket = io(SOCKET_BASE_URL, {
      transports: ['websocket', 'polling'], // Allow polling as fallback
      withCredentials: true,
      auth: {
        token: accessToken // Pass JWT token for socket authentication
      }
    });

    socketRef.current = socket;
    dispatch({ type: CHAT_ACTIONS.SET_SOCKET, payload: socket });

    // ✅ CONNECT
    socket.on('connect', () => {
      console.log('✅ Socket connected successfully');
      dispatch({ type: CHAT_ACTIONS.SET_CONNECTED, payload: true });

      socket.emit('add-user', user.id);
      socket.emit('join', {
        userId: user.id,
        name: user.name
      });

      // Load message requests when connected
      loadMessageRequests();
    });

    // ✅ DISCONNECT
    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      dispatch({ type: CHAT_ACTIONS.SET_CONNECTED, payload: false });
    });

    // ✅ CONNECTION ERROR
    socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error);
    });

    // ✅ ONLINE USERS
    socket.on('online_users', (users) => {
      console.log('ONLINE USERS:', users);
      dispatch({ type: CHAT_ACTIONS.SET_ONLINE_USERS, payload: users });
    });

    // ✅ USER ONLINE
    socket.on('user_online', (data) => {
      if (window.showToast) {
        window.showToast(data.message, 'online');
      }
      dispatch({ type: CHAT_ACTIONS.SET_ONLINE_USERS, payload: data.onlineUsers || [] });
    });

    // ✅ USER OFFLINE
    socket.on('user_offline', (data) => {
      if (window.showToast) {
        window.showToast(data.message, 'offline');
      }
      dispatch({ type: CHAT_ACTIONS.SET_ONLINE_USERS, payload: data.onlineUsers || [] });
    });

    // ✅ GET ONLINE USERS (new event for user IDs array)
    socket.on('getOnlineUsers', (userIds) => {
      console.log('GET ONLINE USERS (user IDs array):', userIds);
      // Store both the user IDs array and convert to user objects for compatibility
      dispatch({ type: CHAT_ACTIONS.SET_ONLINE_USERS, payload: userIds });
    });

    // ✅ RECEIVE MESSAGE
    const handleIncomingMessage = (message) => {
      const otherUserId =
        message.sender_id === user.id
          ? message.receiver_id
          : message.sender_id;

      dispatch({
        type: CHAT_ACTIONS.ADD_MESSAGE,
        payload: { message, userId: otherUserId }
      });

      if (message.sender_id !== user.id && state.currentChat?.id !== message.sender_id) {
        showNotification(message);
      }
    };

    socket.on('receive_message', handleIncomingMessage);
    socket.on('msg-receive', handleIncomingMessage);

    // ✅ MESSAGES READ NOTIFICATION
    socket.on('messages_read', (data) => {
      console.log('Messages read notification:', data);
      // Update messages as read in state
      dispatch({
        type: CHAT_ACTIONS.MARK_MESSAGES_READ,
        payload: { senderId: data.reader_id }
      });
    });

    // ✅ TYPING
    socket.on('typing_start', (data) => {
      dispatch({
        type: CHAT_ACTIONS.SET_TYPING,
        payload: { userId: data.sender_id, isTyping: true }
      });
    });

    socket.on('typing_stop', (data) => {
      dispatch({
        type: CHAT_ACTIONS.SET_TYPING,
        payload: { userId: data.sender_id, isTyping: false }
      });
    });

    // ✅ CLEANUP
    return () => {
      // Remove all event listeners to prevent memory leaks
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('online_users');
      socket.off('user_online');
      socket.off('user_offline');
      socket.off('getOnlineUsers');
      socket.off('receive_message');
      socket.off('msg-receive');
      socket.off('messages_read');
      socket.off('typing_start');
      socket.off('typing_stop');
      socket.disconnect();
    };

  }, [user]);

  // SEND MESSAGE
  const sendMessage = (receiverId, message) => {
    if (!state.socket || !message.trim()) return;

    console.log('📤 Sending message:', { receiverId, message });
    state.socket.emit('send_message', {
      receiver_id: receiverId,
      message: message.trim()
    });
  };

  // LOAD MESSAGE REQUESTS
  const loadMessageRequests = async () => {
    try {
      const res = await api.get('/messages/requests');
      dispatch({ 
        type: CHAT_ACTIONS.SET_MESSAGE_REQUESTS, 
        payload: res.data.messageRequests || [] 
      });
    } catch (error) {
      console.error('Error loading message requests:', error);
    }
  };

  // MARK MESSAGES AS READ
  const markMessagesAsRead = (senderId) => {
    if (!state.socket) return;

    // Mark as read via WebSocket for real-time notification
    state.socket.emit('mark_messages_read', {
      sender_id: senderId
    });

    // Also update via API for persistence
    api.put(`/messages/read/${senderId}`).catch(console.error);
  };

  // START TYPING
  const startTyping = (receiverId) => {
    if (!state.socket) return;

    state.socket.emit('typing_start', {
      receiver_id: receiverId
    });
  };

  // STOP TYPING
  const stopTyping = (receiverId) => {
    if (!state.socket) return;

    state.socket.emit('typing_stop', {
      receiver_id: receiverId
    });
  };

  const setCurrentChat = async (user) => {
    dispatch({ type: CHAT_ACTIONS.SET_CURRENT_CHAT, payload: user });

    try {
      const res = await api.get(`/messages/${user.id}`);
      dispatch({
        type: CHAT_ACTIONS.SET_MESSAGES,
        payload: { userId: user.id, messages: res.data.messages }
      });

      // TODO: Re-enable markMessagesAsRead after fixing authentication
      // markMessagesAsRead(user.id);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const getCurrentMessages = () => {
    if (!state.currentChat) return [];
    return state.messages[state.currentChat.id] || [];
  };

  const isUserOnline = (userId) => {
    // Handle both array of user IDs and array of user objects
    if (state.onlineUsers.length === 0) return false;
    
    // If onlineUsers is an array of user IDs
    if (typeof state.onlineUsers[0] === 'number') {
      return state.onlineUsers.includes(userId);
    }
    
    // If onlineUsers is an array of user objects (backward compatibility)
    return state.onlineUsers.some(u => u.id === userId);
  };

  return (
    <ChatContext.Provider
      value={{
        ...state,
        sendMessage,
        setCurrentChat,
        getCurrentMessages,
        isUserOnline,
        startTyping,
        stopTyping,
        markMessagesAsRead,
        loadMessageRequests
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);