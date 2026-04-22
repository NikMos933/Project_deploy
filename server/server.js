require('dotenv').config({ path: __dirname + '/.env' });

const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

const authRoutes = require('./routes/auth');
const charactersRoutes = require('./routes/characters');
const sessionsRoutes = require('./routes/sessions');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',  // ← Разрешить доступ с любых адресов
    methods: ["GET", "POST"]
  }
});

app.use(cors({
  origin: '*',  // ← Разрешить CORS со всех адресов
  credentials: true
}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/characters', charactersRoutes);
app.use('/api/sessions', sessionsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Сервер работает' });
});

const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('Новый пользователь подключился:', socket.id);

  socket.on('join', async (data) => {
    const username = data.username || data;
    const userId = data.userId;
    
    socket.username = username;
    socket.userId = userId;
    connectedUsers.set(username, socket.id);
    
    const onlineUsers = Array.from(connectedUsers.keys()).filter(u => u !== username);
    socket.emit('onlineUsers', onlineUsers);
    io.emit('userOnline', { username });

    try {
      const pool = require('./config/database');
      const result = await pool.query(
        'SELECT sender_id, receiver_id, text, created_at, read FROM messages WHERE receiver_id = $1 AND read = FALSE ORDER BY created_at DESC',
        [userId]
      );
      
      if (result.rows.length > 0) {
        const senderIds = [...new Set(result.rows.map(r => r.sender_id))];
        const usersResult = await pool.query('SELECT id, username FROM users WHERE id = ANY($1)', [senderIds]);
        const usersMap = {};
        usersResult.rows.forEach(u => usersMap[u.id] = u.username);

        const unreadMessages = result.rows.map(m => ({
          from: usersMap[m.sender_id],
          to: username,
          text: m.text,
          timestamp: m.created_at
        }));
        socket.emit('unreadMessages', unreadMessages);
      }

      await pool.query('UPDATE messages SET read = TRUE WHERE receiver_id = $1', [userId]);
    } catch (err) {
      console.error('Error loading unread messages:', err);
    }
  });

  socket.on('getOnlineUsers', () => {
    const onlineUsers = Array.from(connectedUsers.keys()).filter(u => u !== socket.username);
    socket.emit('onlineUsers', onlineUsers);
  });

  socket.on('getChatHistory', async ({ withUser }) => {
    try {
      const pool = require('./config/database');
      const senderResult = await pool.query('SELECT id FROM users WHERE username = $1', [withUser]);
      if (senderResult.rows.length === 0) return;
      
      const receiverId = senderResult.rows[0].id;
      const result = await pool.query(
        `SELECT m.text, m.created_at, u.username as sender 
         FROM messages m 
         JOIN users u ON m.sender_id = u.id 
         WHERE (m.sender_id = $1 AND m.receiver_id = $2) OR (m.sender_id = $2 AND m.receiver_id = $1)
         ORDER BY m.created_at ASC`,
        [socket.userId, receiverId]
      );
      
      const history = result.rows.map(row => ({
        from: row.sender,
        to: withUser,
        text: row.text,
        timestamp: row.created_at
      }));
      
      socket.emit('chatHistory', { withUser, history });
    } catch (err) {
      console.error('Error loading chat history:', err);
    }
  });

  socket.on('privateMessage', async ({ to, text }) => {
    console.log('Private message received:', { from: socket.username, to, text, userId: socket.userId });
    try {
      const pool = require('./config/database');
      
      const receiverResult = await pool.query('SELECT id FROM users WHERE username = $1', [to]);
      if (receiverResult.rows.length === 0) return;
      
      const receiverId = receiverResult.rows[0].id;
      
      await pool.query(
        'INSERT INTO messages (sender_id, receiver_id, text) VALUES ($1, $2, $3)',
        [socket.userId, receiverId, text]
      );

      const messageData = {
        id: Date.now(),
        from: socket.username,
        to: to,
        text: text,
        timestamp: new Date().toISOString()
      };

      const recipientSocketId = connectedUsers.get(to);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('privateMessage', messageData);
      }
      socket.emit('privateMessage', messageData);
    } catch (err) {
      console.error('Error saving message:', err);
    }
  });

  socket.on('startChat', (withUser) => {
    socket.emit('startChat', withUser);
  });

  // Игровые сессии
  socket.on('joinSession', async ({ sessionCode, username }) => {
    try {
      const pool = require('./config/database');
      const sessionResult = await pool.query(
        'SELECT * FROM sessions WHERE code = $1 AND is_active = TRUE',
        [sessionCode]
      );

      if (sessionResult.rows.length === 0) {
        socket.emit('sessionError', { error: 'Сессия не найдена' });
        return;
      }

      const sessionId = sessionResult.rows[0].id;
      socket.join(`session:${sessionCode}`);
      socket.sessionCode = sessionCode;
      socket.username = username;

      const playersResult = await pool.query(
        'SELECT user_id, username, is_gm FROM session_players WHERE session_id = $1',
        [sessionId]
      );

      const messagesResult = await pool.query(
        'SELECT username, text, type, created_at FROM session_messages WHERE session_id = $1 ORDER BY created_at ASC LIMIT 100',
        [sessionId]
      );

const drawingsResult = await pool.query(
        'SELECT image_data FROM session_drawings WHERE session_id = $1',
        [sessionId]
      );

      console.log('Sending sessionData with', messagesResult.rows.length, 'messages and', drawingsResult.rows.length, 'drawings');
      socket.emit('sessionData', {
        ...sessionResult.rows[0],
        players: playersResult.rows,
        messages: messagesResult.rows,
        drawings: drawingsResult.rows[0]?.image_data || null
      });
    } catch (err) {
      console.error('Error joining session:', err);
      socket.emit('sessionError', { error: 'Ошибка присоединения' });
    }
  });

  socket.on('leaveSession', ({ sessionCode, username }) => {
    socket.leave(`session:${sessionCode}`);
    io.to(`session:${sessionCode}`).emit('playerLeft', { username });
  });

  socket.on('sessionMessage', async ({ sessionCode, username, text, type = 'message' }) => {
    try {
      const pool = require('./config/database');
      const sessionResult = await pool.query(
        'SELECT id FROM sessions WHERE code = $1',
        [sessionCode]
      );

      if (sessionResult.rows.length === 0) return;

      const sessionId = sessionResult.rows[0].id;
      await pool.query(
        'INSERT INTO session_messages (session_id, username, text, type) VALUES ($1, $2, $3, $4)',
        [sessionId, username, text, type]
      );

      io.to(`session:${sessionCode}`).emit('sessionMessage', {
        username,
        text,
        type,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error('Error saving session message:', err);
    }
  });

  socket.on('rollDice', ({ sessionCode, username, dice, result, modifier = 0 }) => {
    io.to(`session:${sessionCode}`).emit('diceRolled', {
      username,
      dice,
      result,
      modifier,
      total: result + modifier,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('saveCanvas', async ({ sessionCode, imageData }) => {
    try {
      const pool = require('./config/database');
      const sessionResult = await pool.query(
        'SELECT id FROM sessions WHERE code = $1',
        [sessionCode]
      );
      if (sessionResult.rows.length === 0) return;

      const sessionId = sessionResult.rows[0].id;
      await pool.query(
        'DELETE FROM session_drawings WHERE session_id = $1',
        [sessionId]
      );
      await pool.query(
        `INSERT INTO session_drawings (session_id, image_data) VALUES ($1, $2)`,
        [sessionId, imageData]
      );

      io.to(`session:${sessionCode}`).emit('canvasSaved');
    } catch (err) {
      console.error('Error saving canvas:', err);
    }
  });

  socket.on('drawLine', ({ sessionCode, x1, y1, x2, y2, color }) => {
    io.to(`session:${sessionCode}`).emit('drawLine', { x1, y1, x2, y2, color });
  });

  socket.on('clearDrawing', async ({ sessionCode }) => {
    try {
      const pool = require('./config/database');
      const sessionResult = await pool.query(
        'SELECT id FROM sessions WHERE code = $1',
        [sessionCode]
      );
      if (sessionResult.rows.length === 0) return;
      await pool.query('DELETE FROM session_drawings WHERE session_id = $1', [sessionResult.rows[0].id]);
      io.to(`session:${sessionCode}`).emit('drawingCleared');
    } catch (err) {
      console.error('Error clearing drawing:', err);
    }
  });

  socket.on('disconnect', () => {
    if (socket.username) {
      connectedUsers.delete(socket.username);
      io.emit('userOffline', { username: socket.username });
    }

    if (socket.sessionCode) {
      io.to(`session:${socket.sessionCode}`).emit('playerLeft', {
        username: socket.username
      });
    }

    console.log('Пользователь отключился:', socket.id);
  });
});

// ВАЖНО: Слушайте на 0.0.0.0, а не на localhost!
const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`✓ Сервер запущен на http://0.0.0.0:${PORT}`);
  console.log(`✓ Локальный доступ: http://localhost:${PORT}`);
  console.log(`✓ Доступ из сети: http://<ваш_IP>:${PORT}`);
});