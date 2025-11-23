// ChatPanel.jsx - Интегрированная панель чатов для главного меню
import React, { useState, useEffect, useRef } from 'react';

function ChatPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [unreadTotal, setUnreadTotal] = useState(0);
  const messagesEndRef = useRef(null);

  // Загрузка чатов
  useEffect(() => {
    loadChats();
  }, []);

  // Подсчёт непрочитанных
  useEffect(() => {
    const total = chats.reduce((sum, chat) => sum + chat.unreadCount, 0);
    setUnreadTotal(total);
  }, [chats]);

  // Автоскролл
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChats = () => {
    const savedChats = localStorage.getItem('dnd_chats');
    if (savedChats) {
      setChats(JSON.parse(savedChats));
    } else {
      // Демо-чаты
      const demoChats = [
        {
          id: 1,
          name: 'DungeonMaster',
          avatar: 'DM',
          lastMessage: 'Готовы к игре?',
          lastMessageTime: new Date().toISOString(),
          unreadCount: 2,
          online: true
        },
        {
          id: 2,
          name: 'ElfArcher',
          avatar: 'EA',
          lastMessage: 'Спасибо!',
          lastMessageTime: new Date(Date.now() - 3600000).toISOString(),
          unreadCount: 0,
          online: false
        },
        {
          id: 3,
          name: 'DwarfWarrior',
          avatar: 'DW',
          lastMessage: 'До встречи',
          lastMessageTime: new Date(Date.now() - 86400000).toISOString(),
          unreadCount: 1,
          online: true
        }
      ];
      setChats(demoChats);
      localStorage.setItem('dnd_chats', JSON.stringify(demoChats));
    }
  };

  const loadMessages = (chatId) => {
    const savedMessages = localStorage.getItem(`dnd_messages_${chatId}`);
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    } else {
      const demoMessages = [
        {
          id: 1,
          text: 'Привет! Как дела?',
          sender: 'user',
          timestamp: new Date(Date.now() - 7200000).toISOString()
        },
        {
          id: 2,
          text: 'Отлично! Готовлюсь к игре',
          sender: 'other',
          timestamp: new Date(Date.now() - 7100000).toISOString()
        }
      ];
      setMessages(demoMessages);
      localStorage.setItem(`dnd_messages_${chatId}`, JSON.stringify(demoMessages));
    }
  };

  const handleOpenChat = (chat) => {
    setActiveChat(chat);
    loadMessages(chat.id);

    // Обнулить непрочитанные
    const updatedChats = chats.map(c =>
      c.id === chat.id ? { ...c, unreadCount: 0 } : c
    );
    setChats(updatedChats);
    localStorage.setItem('dnd_chats', JSON.stringify(updatedChats));
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    const message = {
      id: Date.now(),
      text: newMessage,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    localStorage.setItem(`dnd_messages_${activeChat.id}`, JSON.stringify(updatedMessages));

    // Обновить последнее сообщение
    const updatedChats = chats.map(c =>
      c.id === activeChat.id
        ? { ...c, lastMessage: newMessage, lastMessageTime: message.timestamp }
        : c
    );
    setChats(updatedChats);
    localStorage.setItem('dnd_chats', JSON.stringify(updatedChats));

    setNewMessage('');
  };

  const handleClose = () => {
    setIsOpen(false);
    setActiveChat(null);
    setMessages([]);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'сейчас';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}м`;
    if (diff < 86400000) return date.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString('ru', { day: 'numeric', month: 'short' });
  };

  return (
    <>
      {/* ИКОНКА ЧАТА В НАВИГАЦИИ */}
      <button
        className="chat-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Открыть чаты"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        {unreadTotal > 0 && (
          <span className="chat-badge">{unreadTotal}</span>
        )}
      </button>

      {/* ВЫДВИЖНАЯ ПАНЕЛЬ */}
      {isOpen && (
        <>
          {/* Overlay */}
          <div className="chat-overlay" onClick={handleClose}></div>

          {/* Панель чатов */}
          <div className="chat-panel">
            <div className="chat-panel-header">
              <h2>💬 Сообщения</h2>
              <button onClick={handleClose} className="btn-close">✕</button>
            </div>

            {!activeChat ? (
              // СПИСОК ЧАТОВ
              <div className="chat-panel-list">
                {chats.length === 0 ? (
                  <div className="chat-empty">
                    <p>Нет чатов</p>
                  </div>
                ) : (
                  chats.map((chat) => (
                    <div
                      key={chat.id}
                      className="chat-panel-item"
                      onClick={() => handleOpenChat(chat)}
                    >
                      <div className="chat-panel-avatar">
                        {chat.avatar}
                        {chat.online && <span className="online-dot"></span>}
                      </div>
                      <div className="chat-panel-info">
                        <div className="chat-panel-top">
                          <h4>{chat.name}</h4>
                          <span className="chat-panel-time">{formatTime(chat.lastMessageTime)}</span>
                        </div>
                        <div className="chat-panel-bottom">
                          <p>{chat.lastMessage}</p>
                          {chat.unreadCount > 0 && (
                            <span className="unread-count">{chat.unreadCount}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              // ОКНО ЧАТА
              <div className="chat-panel-conversation">
                {/* Заголовок чата */}
                <div className="chat-conversation-header">
                  <button onClick={() => setActiveChat(null)} className="btn-back-mini">
                    ←
                  </button>
                  <div className="chat-conversation-user">
                    <div className="chat-panel-avatar-small">
                      {activeChat.avatar}
                      {activeChat.online && <span className="online-dot-small"></span>}
                    </div>
                    <div>
                      <h3>{activeChat.name}</h3>
                      <span className="status-mini">{activeChat.online ? 'В сети' : 'Не в сети'}</span>
                    </div>
                  </div>
                </div>

                {/* Сообщения */}
                <div className="chat-panel-messages">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`chat-message ${msg.sender === 'user' ? 'chat-message-user' : 'chat-message-other'}`}
                    >
                      <div className="chat-message-bubble">
                        <p>{msg.text}</p>
                        <span className="chat-message-time">
                          {new Date(msg.timestamp).toLocaleTimeString('ru', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Поле ввода */}
                <form onSubmit={handleSendMessage} className="chat-panel-input">
                  <input
                    type="text"
                    placeholder="Сообщение..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <button type="submit">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="22" y1="2" x2="11" y2="13"></line>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                  </button>
                </form>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

export default ChatPanel;
