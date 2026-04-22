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

const GRID_SIZE = 50;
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
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [drawMode, setDrawMode] = useState(false);
  const [brushColor, setBrushColor] = useState('#0f3460');
  const [isDrawing, setIsDrawing] = useState(false);
  const lastDrawPos = useRef(null);
  const [objects, setObjects] = useState([]);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPos, setLastPanPos] = useState({ x: 0, y: 0 });
  const gridRef = useRef(null);
  const drawCanvasRef = useRef(null);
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
      if (data.drawings) {
        const canvas = drawCanvasRef.current;
        if (canvas && data.drawings) {
          const img = new Image();
          img.onload = () => {
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
          };
          img.src = data.drawings;
        }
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

    socketRef.current.on('canvasSaved', () => {
      console.log('Canvas saved to server');
    });

    socketRef.current.on('drawLine', ({ x1, y1, x2, y2, color }) => {
      const canvas = drawCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    });

    socketRef.current.on('drawingCleared', () => {
      clearCanvas();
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

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(z => Math.max(0.25, Math.min(2, z + delta)));
  };

  const getCanvasCoords = (clientX, clientY) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = (GRID_SIZE * CELL_SIZE) / rect.width;
    const scaleY = (GRID_SIZE * CELL_SIZE) / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const drawLine = (x1, y1, x2, y2) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

const handleMouseDown = (e) => {
    if (drawMode && isGM) {
      e.preventDefault();
      handleDrawStart(e.clientX, e.clientY);
    } else {
      setIsPanning(true);
      setLastPanPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e) => {
    if (isDrawing && drawMode) {
      handleDrawMove(e.clientX, e.clientY);
    } else if (isPanning) {
      const dx = e.clientX - lastPanPos.x;
      const dy = e.clientY - lastPanPos.y;
      setPan(p => ({ x: p.x + dx, y: p.y + dy }));
      setLastPanPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    handleDrawEnd();
  };

  const handleDrawStart = (clientX, clientY) => {
    if (!isGM || !drawMode) return;
    const coords = getCanvasCoords(clientX, clientY);
    if (!coords) return;
    setIsDrawing(true);
    lastDrawPos.current = coords;
    const ctx = drawCanvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    }
  };

  const handleDrawMove = (clientX, clientY) => {
    if (!isDrawing || !isGM || !drawMode) return;
    const coords = getCanvasCoords(clientX, clientY);
    if (!coords || !lastDrawPos.current) return;
    const ctx = drawCanvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastDrawPos.current.x, lastDrawPos.current.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      
      if (socketRef.current) {
        socketRef.current.emit('drawLine', {
          sessionCode: session.code,
          x1: lastDrawPos.current.x,
          y1: lastDrawPos.current.y,
          x2: coords.x,
          y2: coords.y,
          color: brushColor
        });
      }
    }
    lastDrawPos.current = coords;
  };

  const handleDrawEnd = () => {
    if (!isDrawing || !isGM) {
      setIsDrawing(false);
      lastDrawPos.current = null;
      return;
    }
    setIsDrawing(false);
    const canvas = drawCanvasRef.current;
    if (canvas && socketRef.current) {
      const imageData = canvas.toDataURL('image/png');
      socketRef.current.emit('saveCanvas', {
        sessionCode: session.code,
        imageData
      });
    }
    lastDrawPos.current = null;
  };
  
  const handlePanStart = (e) => {
    setIsPanning(true);
    setLastPanPos({ x: e.clientX, y: e.clientY });
  };

  const handlePanMove = (e) => {
    if (isPanning) {
      const dx = e.clientX - lastPanPos.x;
      const dy = e.clientY - lastPanPos.y;
      setPan(p => ({ x: p.x + dx, y: p.y + dy }));
      setLastPanPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handlePanEnd = () => {
    setIsPanning(false);
  };

  const clearCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, GRID_SIZE * CELL_SIZE, GRID_SIZE * CELL_SIZE);
    }
    lastDrawPos.current = null;
    if (socketRef.current) {
      socketRef.current.emit('clearDrawing', { sessionCode: session.code });
    }
  };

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
          {isGM && (
            <div className="gm-tools">
              <button
                className={`tool-btn ${drawMode ? 'active' : ''}`}
                onClick={() => setDrawMode(!drawMode)}
              >
                ✏️ Кисть
              </button>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                title="Цвет кисти"
              />
              <button onClick={clearCanvas} className="tool-btn">
                🗑️ Очистить
              </button>
            </div>
          )}
          <div
            className="grid-viewport"
            onWheel={handleWheel}
          >
            <div
              ref={gridRef}
              className="game-grid"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center'
              }}
            >
              <canvas
                width={GRID_SIZE * CELL_SIZE}
                height={GRID_SIZE * CELL_SIZE}
                className="grid-background"
              />
              <svg
                width={GRID_SIZE * CELL_SIZE}
                height={GRID_SIZE * CELL_SIZE}
                className="grid-lines"
              >
                {Array.from({ length: GRID_SIZE + 1 }, (_, i) => (
                  <React.Fragment key={i}>
                    <line x1={i * CELL_SIZE} y1={0} x2={i * CELL_SIZE} y2={GRID_SIZE * CELL_SIZE} stroke="#333" strokeWidth="1" />
                    <line x1={0} y1={i * CELL_SIZE} x2={GRID_SIZE * CELL_SIZE} y2={i * CELL_SIZE} stroke="#333" strokeWidth="1" />
                  </React.Fragment>
                ))}
              </svg>
<canvas
                ref={drawCanvasRef}
                width={GRID_SIZE * CELL_SIZE}
                height={GRID_SIZE * CELL_SIZE}
                className="grid-draw"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onContextMenu={(e) => e.preventDefault()}
              />
            </div>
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