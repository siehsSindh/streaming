const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // Allow all for dev
        methods: ['GET', 'POST']
    }
});

const STREAM_KEY = 'STREAM_KEY'; // Simple key for testing

io.use((socket, next) => {
    const key = socket.handshake.query.key;
    if (key === STREAM_KEY) {
        return next();
    }
    return next(new Error('Authentication error: Invalid STREAM_KEY'));
});

io.on('connection', (socket) => {
    console.log(`New connection: ${socket.id}`);

    socket.on('camera_frame', (data) => {
        // Broadcast the frame to all connected clients except the sender (optional, but usually dash is separate)
        io.emit('camera_frame', data);
    });

    socket.on('disconnect', () => {
        console.log(`Disconnected: ${socket.id}`);
    });
});

const PORT = 5001;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Relay server running on port ${PORT}`);
});

