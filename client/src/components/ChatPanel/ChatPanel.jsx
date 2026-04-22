import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import './ChatPanel.css';
import { useAuth } from '../../hooks/useAuth';

const SERVER_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
  ? 'http://localhost:5000' 
  : `http://${window.location.hostname}:5000`;

const SOCKET_URL = SERVER_URL;

function ChatPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [conversations, setConversations] = useState({});
  const [newMessage, setNewMessage] = useState('');
  const [showUserList, setShowUserList] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const { user, token } = useAuth();

  useEffect(() => {
    console.log('Chat useEffect - user:', user, 'token:', !!token, 'userId:', user?.id, 'SOCKET_URL:', SOCKET_URL);
    if (token && user) {
      const userId = user.id || user.userId;
      console.log('Creating socket connection to:', SOCKET_URL, 'with userId:', userId);
      const socket = io(SOCKET_URL);
      socketRef.current = socket;

      socket.on('connect', () => {
        console.log('Socket connected, joining with:', { username: user.username, userId: userId });
        setSocketConnected(true);
        socket.emit('join', { username: user.username, userId: userId });
      });
      
      socket.on('disconnect', () => {
        console.log('Socket disconnected');
        setSocketConnected(false);
      });

      socket.on('onlineUsers', (users) => {
        setOnlineUsers(users);
      });

      socket.on('userOnline', ({ username }) => {
        setOnlineUsers(prev => prev.includes(username) ? prev : [...prev, username]);
      });

      socket.on('userOffline', ({ username }) => {
        setOnlineUsers(prev => prev.filter(u => u !== username));
      });

      socket.on('chatHistory', ({ withUser, history }) => {
        setConversations(prev => ({
          ...prev,
          [withUser]: history
        }));
      });

      socket.on('privateMessage', (message) => {
        const partner = message.from === user.username ? message.to : message.from;
        
        setConversations(prev => {
          const existing = prev[partner] || [];
          const newConv = [...existing, message];
          return { ...prev, [partner]: newConv };
        });

        if (selectedUser !== partner && message.from !== user.username) {
          setConversations(prev => ({
            ...prev,
            [`${message.from}_unread`]: [...(prev[`${message.from}_unread`] || []), message]
          }));
        }
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [token, user]);

  useEffect(() => {
    if (token) {
      fetchUsers();
    }
  }, [token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, selectedUser]);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.users) {
        setAllUsers(data.users);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    console.log('sendMessage called - selectedUser:', selectedUser, 'newMessage:', newMessage);
    console.log('socketRef.current:', socketRef.current);
    
    if (!socketRef.current || !socketConnected) {
      console.log('ERROR: No socket connection, connected:', socketConnected);
      alert('Подключение к чату... Попробуйте ещё раз');
      return;
    }
    
    if (!selectedUser) {
      console.log('ERROR: No user selected');
      return;
    }
    
    if (!newMessage.trim()) {
      console.log('ERROR: Empty message');
      return;
    }
    
    console.log('Emitting privateMessage to:', selectedUser);
    socketRef.current.emit('privateMessage', { 
      to: selectedUser, 
      text: newMessage.trim() 
    });
    console.log('Message emitted, clearing input');
    setNewMessage('');
  };

  const startChat = (username) => {
    setSelectedUser(username);
    setShowUserList(false);
    if (socketRef.current) {
      socketRef.current.emit('getChatHistory', { withUser: username });
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('ru-RU', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const currentMessages = selectedUser ? (conversations[selectedUser] || []) : [];

  const isUserOnline = (username) => onlineUsers.includes(username);

  if (!isOpen) {
    return (
      <button className="nav-btn chat-toggle" onClick={() => setIsOpen(true)}>
        💬
      </button>
    );
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <span>
          {showUserList ? '💬 Пользователи' : selectedUser ? `💬 ${selectedUser}` : '💬 Чат'}
        </span>
        <div className="header-buttons">
          {!showUserList && (
            <button className="header-btn" onClick={() => { setShowUserList(true); setSelectedUser(null); }}>👥</button>
          )}
          <button className="close-btn" onClick={() => setIsOpen(false)}>✕</button>
        </div>
      </div>

      {showUserList ? (
        <div className="user-list">
          <div className="user-list-header">Все пользователи ({allUsers.length})</div>
          {allUsers.length === 0 ? (
            <p className="no-users">Нет пользователей</p>
          ) : (
            <div className="user-items">
              {allUsers.map(u => (
                <div 
                  key={u.username} 
                  className="user-item"
                  onClick={() => startChat(u.username)}
                >
                  <span className={`user-status ${isUserOnline(u.username) ? 'online' : 'offline'}`}></span>
                  <span className="user-name">{u.username}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="chat-messages">
            {currentMessages.length === 0 ? (
              <p className="no-messages">Начните разговор с {selectedUser}</p>
            ) : (
              currentMessages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`message ${msg.from === user.username ? 'own' : ''}`}
                >
                  <div className="message-header">
                    <span className="message-username">{msg.from === user.username ? 'Вы' : msg.from}</span>
                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                  </div>
                  <div className="message-text">{msg.text}</div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input" onSubmit={sendMessage}>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Введите сообщение..."
            />
            <button type="submit" disabled={!newMessage.trim()}>➤</button>
          </form>
        </>
      )}
    </div>
  );
}

export default ChatPanel;