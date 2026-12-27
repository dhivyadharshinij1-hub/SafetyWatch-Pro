/**
 * SafetyWatch Pro - Industrial IoT Server & REST API
 * Compatible with ESP8266 HTTP firmware and Mobile GPS tracker from:
 * https://github.com/abishek372006-crypto/Worker_Safety
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

let PORT = parseInt(process.env.PORT, 10) || 3000;

// Shared Worker State (from repo schema)
let workerState = {
  workerId: "worker_1",
  workerName: "Worker 1 (Live ESP8266)",
  role: "Safety Officer",
  mq5: 1.12,
  mq135: 39.27,
  co: 398.23,
  temperature: 22.74,
  humidity: 45.8,
  latitude: 11.2748,
  longitude: 77.6078,
  battery: 94,
  status: "active",
  lastUpdated: new Date().toISOString()
};

// History logs
let telemetryHistory = [];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  return addresses;
}

function parseJsonBody(req, callback) {
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
    if (body.length > 1e6) req.destroy(); // 1MB limit
  });
  req.on('end', () => {
    try {
      const data = body ? JSON.parse(body) : {};
      callback(null, data);
    } catch (err) {
      callback(err, null);
    }
  });
}

function createServer() {
  const server = http.createServer((req, res) => {
    // Enable CORS for all incoming requests (ESP8266, Mobile Browser, etc.)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const parsedUrl = req.url.split('?')[0];

    // =====================================================
    // REST API ENDPOINTS (From GitHub Repo)
    // =====================================================

    // 1. ESP8266 / ESP32 Sensor Ingestion POST
    if (req.method === 'POST' && parsedUrl === '/api/sensors') {
      parseJsonBody(req, (err, data) => {
        if (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Invalid JSON' }));
          return;
        }

        if (data.workerId) workerState.workerId = data.workerId;
        if (data.mq5 !== undefined) workerState.mq5 = parseFloat(data.mq5);
        if (data.mq135 !== undefined) workerState.mq135 = parseFloat(data.mq135);
        if (data.temperature !== undefined) workerState.temperature = parseFloat(data.temperature);
        if (data.humidity !== undefined) workerState.humidity = parseFloat(data.humidity);

        // Also scale/map to standard ppm units if raw ADC was received
        if (workerState.mq5 > 10) {
          // If analog ADC value (0-1023) was passed, calculate scaled ppm
          workerState.gasPpm = (workerState.mq5 / 102.3).toFixed(2);
        } else {
          workerState.gasPpm = workerState.mq5;
        }

        workerState.lastUpdated = new Date().toISOString();

        console.log(`[HTTP POST /api/sensors] Worker: ${workerState.workerId} | Gas: ${workerState.mq5} | Temp: ${workerState.temperature}°C | Hum: ${workerState.humidity}%`);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: "Sensor data updated successfully" }));
      });
      return;
    }

    // 2. Mobile GPS Tracker POST
    if (req.method === 'POST' && parsedUrl === '/api/location') {
      parseJsonBody(req, (err, data) => {
        if (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Invalid JSON' }));
          return;
        }

        if (data.latitude !== undefined) workerState.latitude = parseFloat(data.latitude);
        if (data.longitude !== undefined) workerState.longitude = parseFloat(data.longitude);
        if (data.battery !== undefined) workerState.battery = parseInt(data.battery, 10);
        workerState.lastUpdated = new Date().toISOString();

        console.log(`[HTTP POST /api/location] Lat: ${workerState.latitude}, Lng: ${workerState.longitude}, Battery: ${workerState.battery}%`);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: "Location updated" }));
      });
      return;
    }

    // 3. Worker State GET (Polled by SafetyWatch Pro Dashboard)
    if (req.method === 'GET' && parsedUrl === '/api/worker') {
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      });
      res.end(JSON.stringify(workerState));
      return;
    }

    // =====================================================
    // STATIC FILE SERVING (Dashboard & Mobile App)
    // =====================================================
    let reqPath = decodeURI(parsedUrl);
    if (reqPath === '/' || reqPath === '') {
      reqPath = '/index.html';
    }

    const safeRelativePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
    const filePath = path.join(__dirname, safeRelativePath);

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        const indexPath = path.join(__dirname, 'index.html');
        fs.readFile(indexPath, (indexErr, indexData) => {
          if (indexErr) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(indexData);
          }
        });
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      fs.readFile(filePath, (readErr, content) => {
        if (readErr) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('500 Internal Error: ' + readErr.message);
          return;
        }

        res.writeHead(200, {
          'Content-Type': contentType,
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        });
        res.end(content);
      });
    });
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[!] Port ${PORT} is busy, trying ${PORT + 1}...`);
      PORT++;
      server.listen(PORT, '0.0.0.0');
    } else {
      console.error('[!] Server Error:', err);
    }
  });

  server.listen(PORT, '0.0.0.0', () => {
    const ips = getLocalIpAddresses();
    console.log(`\n=============================================================`);
    console.log(`  🛡️  SafetyWatch Pro - Industrial IoT Server & REST API`);
    console.log(`  Kongu Engineering College - Dept. of EIE`);
    console.log(`=============================================================`);
    console.log(`  Local URL:        http://localhost:${PORT}`);
    if (ips.length > 0) {
      console.log(`  Network IP (LAN): http://${ips[0]}:${PORT}`);
      console.log(`  ESP8266 serverURL: http://${ips[0]}:${PORT}/api/sensors`);
      console.log(`  Mobile GPS App:   http://${ips[0]}:${PORT}/mobile/tracker.html`);
    }
    console.log(`=============================================================\n`);
  });

  return server;
}

createServer();
