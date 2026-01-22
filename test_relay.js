const io = require('socket.io-client');
const fs = require('fs');

const SERVER_URL = 'http://localhost:5001';
const STREAM_KEY = 'STREAM_KEY';

const socket = io(SERVER_URL, {
    query: { key: STREAM_KEY }
});

socket.on('connect', () => {
    console.log('Connected to relay server for testing');

    // Simulate sending frames
    setInterval(() => {
        const mockFrame = {
            cameraId: 'test-cam',
            ts: Date.now(),
            img: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' // Tiny red dot
        };
        socket.emit('camera_frame', mockFrame);
        console.log('Sent mock frame');
    }, 1000);
});

socket.on('connect_error', (err) => {
    console.error('Connection error:', err.message);
});
