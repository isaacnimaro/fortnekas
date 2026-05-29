import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;
const PASSCODE = 'fortnekas2026';

const DATA_FILE = path.join(__dirname, 'data', 'ventures.json');
const LEADS_FILE = path.join(__dirname, 'data', 'leads.json');

app.use(cors());
app.use(express.json());

// ==========================================
// DB Helper Functions
// ==========================================

function getVenturesData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const dir = path.dirname(DATA_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      return {};
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading ventures file:', error);
    return {};
  }
}

function saveVenturesData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing to ventures file:', error);
    return false;
  }
}

function getLeadsData() {
  try {
    if (!fs.existsSync(LEADS_FILE)) {
      const dir = path.dirname(LEADS_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      return [];
    }
    const raw = fs.readFileSync(LEADS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading leads file:', error);
    return [];
  }
}

function saveLeadsData(data) {
  try {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing to leads file:', error);
    return false;
  }
}

// ==========================================
// API Routes: Ventures
// ==========================================

app.get('/api/ventures', (req, res) => {
  const data = getVenturesData();
  res.json(data);
});

app.post('/api/ventures', (req, res) => {
  const { passcode, id, updatedData } = req.body;

  if (passcode !== PASSCODE) {
    return res.status(401).json({ error: 'Unauthorized: Invalid passcode' });
  }

  if (!id || !updatedData) {
    return res.status(400).json({ error: 'Bad Request: Missing venture id or updatedData' });
  }

  const database = getVenturesData();
  if (!database[id]) {
    return res.status(404).json({ error: 'Not Found: Venture does not exist' });
  }

  database[id] = {
    ...database[id],
    ...updatedData,
    id
  };

  if (saveVenturesData(database)) {
    broadcast({
      type: 'VENTURE_UPDATE',
      ventureId: id,
      data: database[id]
    });
    return res.json({ success: true, venture: database[id] });
  } else {
    return res.status(500).json({ error: 'Failed to save venture' });
  }
});

// ==========================================
// API Routes: Admin Authentication
// ==========================================

app.post('/api/verify-passcode', (req, res) => {
  const { passcode } = req.body;
  if (passcode === PASSCODE) {
    res.json({ success: true });
  } else {
    res.status(401).json({ success: false, error: 'Invalid passcode' });
  }
});

// ==========================================
// API Routes: Lead Capture Inbox
// ==========================================

app.post('/api/leads', (req, res) => {
  const { name, email, phone, interest, message } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Missing name or email' });
  }

  const leads = getLeadsData();
  const newLead = {
    id: Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
    name,
    email,
    phone: phone || '',
    interest: interest || 'General Inquiry',
    message: message || '',
    timestamp: new Date().toISOString(),
    status: 'unread'
  };

  leads.push(newLead);
  if (saveLeadsData(leads)) {
    // Broadcast notification of a new lead in real-time
    broadcast({
      type: 'NEW_LEAD',
      lead: newLead
    });
    return res.json({ success: true, lead: newLead });
  } else {
    return res.status(500).json({ error: 'Failed to record lead request' });
  }
});

app.get('/api/leads', (req, res) => {
  const passcode = req.headers['x-admin-passcode'] || req.query.passcode;

  if (passcode !== PASSCODE) {
    return res.status(401).json({ error: 'Unauthorized: Access Denied' });
  }

  const leads = getLeadsData();
  // Sort: newest first
  const sorted = [...leads].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json(sorted);
});

app.delete('/api/leads/:id', (req, res) => {
  const passcode = req.headers['x-admin-passcode'] || req.query.passcode || req.body.passcode;

  if (passcode !== PASSCODE) {
    return res.status(401).json({ error: 'Unauthorized: Access Denied' });
  }

  const { id } = req.params;
  let leads = getLeadsData();
  const initialLength = leads.length;
  leads = leads.filter(lead => lead.id !== id);

  if (leads.length === initialLength) {
    return res.status(404).json({ error: 'Lead not found' });
  }

  if (saveLeadsData(leads)) {
    broadcast({
      type: 'LEAD_DELETED',
      leadId: id
    });
    return res.json({ success: true });
  } else {
    return res.status(500).json({ error: 'Failed to delete lead record' });
  }
});

// ==========================================
// HTTP & WebSocket Server Setup
// ==========================================

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log(`WebSocket client connected. Total clients: ${clients.size}`);

  const currentData = getVenturesData();
  ws.send(JSON.stringify({
    type: 'INITIAL_STATE',
    data: currentData
  }));

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`WebSocket client disconnected. Total clients: ${clients.size}`);
  });

  ws.on('error', (err) => {
    console.error('WebSocket client error:', err);
    clients.delete(ws);
  });
});

function broadcast(message) {
  const payload = JSON.stringify(message);
  clients.forEach((client) => {
    if (client.readyState === 1) { // 1 = OPEN
      client.send(payload);
    }
  });
}

server.listen(port, () => {
  console.log(`===================================================`);
  console.log(`Fort Nekas Backend is running on port ${port} (ES Modules)`);
  console.log(`REST API: http://localhost:${port}/api/ventures`);
  console.log(`WebSocket: ws://localhost:${port}`);
  console.log(`===================================================`);
});
