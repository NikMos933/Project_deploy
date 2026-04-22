import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';
import './GameRoom.css';

const getServerURL = () => {
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:5000';
  }
  return `http://${window.location.hostname}:5000`;
};

const GRID_SIZE = 20;
const CELL_SIZE = 40;

function rollDice(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

function parseDiceCommand(text) {
  const match = text.match(/^\/d(\d+)\s*([+-]\d+)?$/);
  if (match) {
    const sides = parseInt(match[1]);
    const modifier = match[2] ? parseInt(match[2]) : 0;
    const result = rollDice(sides);
    return {
      type: 'dice',
      dice: `d${sides}`,
      result,
      modifier,
      total: result + modifier
    };
  }
  return null;
}

export default function GameRoom({ session, onLeave }) {
  const [messages, setMessages] = useState([]);
  const [players, setPlayers] = useState([]);
  const [message, setMessage] = useState('');
  const { user } = useAuth();
  const socketRef = useRef(null);
  const chatEndRef = useRef(null);
  const SERVER_URL = getServerURL();

  useEffect(() => {
    if (!user?.username) return;
    
    socketRef.current = io(SERVER_URL);

    socketRef.current.emit('joinSession', {
      sessionCode: session.code,
      username: user.username
    });

    socketRef.current.on('sessionData', (data) => {
      console.log('sessionData received:', data);
      setPlayers(data.players || []);
      if (data.messages && data.messages.length > 0) {
        console.log('Loading messages:', data.messages.length);
        setMessages(data.messages.map(m => ({
          ...m,
          type: m.type || 'message',
          timestamp: m.created_at
        })));
      } else {
        console.log('No messages in sessionData');
      }
    });

    socketRef.current.on('playerJoined', ({ username, players: newPlayers }) => {
      setPlayers(newPlayers);
      setMessages(prev => [...prev, {
        type: 'system',
        text: `${username} присоединился`,
        timestamp: new Date().toISOString()
      }]);
    });

    socketRef.current.on('playerLeft', ({ username }) => {
      setMessages(prev => [...prev, {
        type: 'system',
        text: `${username} покинул комнату`,
        timestamp: new Date().toISOString()
      }]);
    });

    socketRef.current.on('sessionMessage', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socketRef.current.on('diceRolled', (roll) => {
      setMessages(prev => [...prev, {
        type: 'dice',
        username: roll.username,
        dice: roll.dice,
        result: roll.result,
        modifier: roll.modifier,
        total: roll.total,
        timestamp: roll.timestamp
      }]);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leaveSession', {
          sessionCode: session.code,
          username: user.username
        });
        socketRef.current.disconnect();
      }
    };
  }, [session.code, user?.username]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const diceRoll = parseDiceCommand(message.trim());
    if (diceRoll) {
      socketRef.current.emit('rollDice', {
        sessionCode: session.code,
        username: user.username,
        dice: diceRoll.dice,
        result: diceRoll.result,
        modifier: diceRoll.modifier
      });
    } else {
      socketRef.current.emit('sessionMessage', {
        sessionCode: session.code,
        username: user.username,
        text: message
      });
    }
    setMessage('');
  };

  const isGM = players.find(p => p.username === user?.username)?.is_gm;

  return (
    <div className="game-room">
      <div className="game-header">
        <h2>🎲 {session.name}</h2>
        <span className="session-code">Код: {session.code}</span>
        <button onClick={onLeave} className="btn btn-danger">Покинуть</button>
      </div>

      <div className="game-layout">
        <div className="grid-container">
          <div className="game-grid">
            {Array.from({ length: GRID_SIZE }, (_, row) => (
              Array.from({ length: GRID_SIZE }, (_, col) => (
                <div
                  key={`${row}-${col}`}
                  className="grid-cell"
                  data-row={row}
                  data-col={col}
                />
              ))
            ))}
          </div>
        </div>

        <div className="sidebar">
          <div className="sidebar-panel">
            <div className="chat-section">
              <h4>💬 Чат</h4>
              <div className="chat-messages">
                {messages.map((msg, i) => (
                  <div key={i} className={`chat-message ${msg.type}`}>
                    {msg.type === 'system' ? (
                      <span className="system-text">{msg.text}</span>
                    ) : msg.type === 'dice' ? (
                      <div className="dice-roll">
                        <span className="dice-user">{msg.username}:</span>
                        <span className="dice-result">
                          🎲 {msg.dice} = {msg.result}
                          {msg.modifier !== 0 && ` ${msg.modifier > 0 ? '+' : ''}${msg.modifier}`}
                        </span>
                        <span className="dice-total">= {msg.total}</span>
                      </div>
                    ) : (
                      <>
                        <span className="msg-user">{msg.username}:</span>
                        <span className="msg-text">{msg.text}</span>
                      </>
                    )}
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <form onSubmit={sendMessage} className="chat-form">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="/d20, /d6+3, сообщение..."
                />
                <button type="submit">→</button>
              </form>
            </div>

            <div className="players-section">
              <h4>👥 Участники ({players.length})</h4>
              {isGM && <span className="gm-badge">GM</span>}
              <ul>
                {players.map((p, i) => (
                  <li key={i} className={p.is_gm ? 'gm' : ''}>
                    {p.username} {p.is_gm && '👑'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}