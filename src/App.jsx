import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';

const SERVER_URL = 'http://localhost:5001';
const STREAM_KEY = 'STREAM_KEY';

function App() {
  const [frame, setFrame] = useState(null);
  const [status, setStatus] = useState('Connecting');
  const [stats, setStats] = useState({
    fps: 0,
    lastUpdated: null,
    totalFrames: 0
  });
  const socketRef = useRef(null);
  const frameCountRef = useRef(0);

  useEffect(() => {
    socketRef.current = io(SERVER_URL, {
      query: { key: STREAM_KEY }
    });

    socketRef.current.on('connect', () => {
      setStatus('Live');
    });

    socketRef.current.on('camera_frame', (data) => {
      setFrame(data.img);
      setStats(prev => ({
        ...prev,
        lastUpdated: new Date().toLocaleTimeString(),
        totalFrames: prev.totalFrames + 1
      }));
      frameCountRef.current += 1;
    });

    socketRef.current.on('connect_error', (err) => {
      setStatus('Error');
      console.error('Connection error:', err.message);
    });

    socketRef.current.on('disconnect', () => {
      setStatus('Disconnected');
    });

    const fpsInterval = setInterval(() => {
      setStats(prev => ({ ...prev, fps: frameCountRef.current }));
      frameCountRef.current = 0;
    }, 1000);

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
      clearInterval(fpsInterval);
    };
  }, []);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Hikvision<span>Relay</span></h1>
        <div className={`status-badge ${status.toLowerCase()}`}>
          {status}
        </div>
      </header>

      <main className="viewer-section">
        <div className="frame-container">
          {frame ? (
            <img
              src={`data:image/jpeg;base64,${frame}`}
              alt="Live Stream"
              className="live-frame"
            />
          ) : (
            <div className="placeholder">
              <svg className="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <p>Waiting for source stream...</p>
            </div>
          )}
        </div>

        <aside className="stats-panel">
          <div className="stats-card">
            <h2>Live Performance</h2>
            <div className="stat-grid">
              <div className="stat-row">
                <span className="stat-label">Frame Rate</span>
                <span className="stat-value accent">{stats.fps} FPS</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Last Synchronization</span>
                <span className="stat-value">{stats.lastUpdated || '--:--:--'}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Total Frames</span>
                <span className="stat-value">{stats.totalFrames.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="server-info">
            <p><strong>Primary Relay:</strong> {SERVER_URL}</p>
            <p><strong>Method:</strong> WebSocket Snapshot (JPEG)</p>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;