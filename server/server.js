require('dotenv').config({ path: __dirname + '/.env' });

const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

const authRoutes = require('./routes/auth');
const charactersRoutes = require('./routes/characters');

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

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Сервер работает' });
});

io.on('connection', (socket) => {
  console.log('Новый пользователь подключился:', socket.id);

  socket.on('disconnect', () => {
    console.log('Пользователь отключился:', socket.id);
  });

  socket.on('message', (data) => {
    io.emit('message', data);
  });
});

// ВАЖНО: Слушайте на 0.0.0.0, а не на localhost!
const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`✓ Сервер запущен на http://0.0.0.0:${PORT}`);
  console.log(`✓ Локальный доступ: http://localhost:${PORT}`);
  console.log(`✓ Доступ из сети: http://<ваш_IP>:${PORT}`);
});