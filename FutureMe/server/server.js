const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'FutureMe Server',
    aiMode: process.env.AI_PROVIDER || 'demo',
  });
});

// Phase 4 placeholder for AI Future Coach
app.post('/api/coach', (_req, res) => {
  res.status(501).json({
    error: 'AI Future Coach endpoint will be implemented in Phase 4.',
  });
});

// Fallback to index.html for root/unknown routes
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`FutureMe server running at http://localhost:${PORT}`);
});
