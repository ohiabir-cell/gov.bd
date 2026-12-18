const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const publicDir = path.join(__dirname, 'Public');
app.use(express.static(publicDir, { index: 'Index.html' }));
app.get('/index.html', (req, res) => {
  res.sendFile(path.join(publicDir, 'Index.html'));
});

const users = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('location', (data) => {
    users[socket.id] = {
      latitude: data.lat,
      longitude: data.lon,
      accuracy: data.accuracy,
      timestamp: new Date().toISOString(),
      userAgent: data.userAgent
    };
    console.log('Location updated for', socket.id, data);
    io.to('admin').emit('userLocation', users[socket.id]);
  });

  socket.on('join', (room) => {
    socket.join(room);
    console.log('Joined room:', room);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
