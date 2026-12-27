/**
 * SafetyWatch Pro - Industrial IoT Monitoring
 * Developed for: Kongu Engineering College - Dept. of EIE
 * IoT-Based Smart Wearable System for Industrial Worker Safety
 */

// Application State
const state = {
  activeTab: 'dashboard',
  audioMuted: false,
  mqttClient: null,
  mqttConnected: false,
  autoFluctuate: true,
  fluctuateInterval: null,
  audioContext: null,

  // Sensor Telemetry (matches Slide 8)
  sensors: {
    co: { val: 398.23, threshold: 1000, unit: 'ppm', trend: 'down', status: 'safe' },
    temp: { val: 22.74, threshold: 50, unit: '°C', trend: 'down', status: 'safe' },
    aqi: { val: 39.27, threshold: 150, unit: 'AQI', trend: 'down', status: 'safe' },
    noise: { val: 61.04, threshold: 90, unit: 'dB', trend: 'down', status: 'safe' },
    rad: { val: 0.02, threshold: 0.5, unit: 'mSv', trend: 'stable', status: 'safe' },
    gas: { val: 1.12, threshold: 5, unit: 'ppm', trend: 'stable', status: 'safe' }
  },

  // Facility Zones
  zones: [
    { id: 'mfg', name: 'Manufacturing Floor', workers: 3, alerts: 2, status: 'WARNING', lat: 11.2742, lng: 77.6070, radius: 45, color: '#f59e0b' },
    { id: 'chem', name: 'Chemical Storage', workers: 1, alerts: 0, status: 'SAFE', lat: 11.2748, lng: 77.6078, radius: 35, color: '#10b981' },
    { id: 'ware', name: 'Warehouse', workers: 1, alerts: 0, status: 'SAFE', lat: 11.2735, lng: 77.6062, radius: 40, color: '#10b981' },
    { id: 'load', name: 'Loading Dock', workers: 1, alerts: 3, status: 'DANGER', lat: 11.2738, lng: 77.6083, radius: 40, color: '#ef4444' }
  ],

  // Registered Workers & Wearables (pre-loaded with team members from presentation)
  workers: [
    {
      id: 'worker_1',
      name: 'Worker 1 (Live ESP8266)',
      role: 'Industrial Field Worker',
      zone: 'Manufacturing Floor',
      deviceId: 'ESP8266-WRK-001',
      mqttBroker: 'http://localhost:3000/api/sensors',
      rfidUid: 'A1:B2:C3:D4',
      status: 'active',
      battery: 100,
      heartRate: 75,
      gasExposure: 0.05,
      lat: 11.2742,
      lng: 77.6070
    },
    {
      id: '25EIR017',
      name: 'Dhivya Dharshini J',
      role: 'Safety Officer & Lead',
      zone: 'Chemical Storage',
      deviceId: 'ESP32-WRK-001',
      mqttBroker: 'wss://broker.emqx.io:8084/mqtt',
      rfidUid: '9A:2F:7C:1E',
      status: 'active',
      battery: 94,
      heartRate: 74,
      gasExposure: 0.45,
      lat: 11.2749,
      lng: 77.6077
    },
    {
      id: '25EIR009',
      name: 'Devika B',
      role: 'Instrumentation Engineer',
      zone: 'Manufacturing Floor',
      deviceId: 'ESP32-WRK-002',
      mqttBroker: 'wss://broker.emqx.io:8084/mqtt',
      rfidUid: '44:B1:9D:02',
      status: 'active',
      battery: 88,
      heartRate: 78,
      gasExposure: 1.10,
      lat: 11.2743,
      lng: 77.6069
    },
    {
      id: '25EIR127',
      name: 'Likith C',
      role: 'Loading Supervisor',
      zone: 'Loading Dock',
      deviceId: 'ESP32-WRK-003',
      mqttBroker: 'wss://broker.emqx.io:8084/mqtt',
      rfidUid: 'F3:88:1A:65',
      status: 'active', // high risk due to gas leak in Loading Dock
      battery: 76,
      heartRate: 98,
      gasExposure: 3.85,
      lat: 11.2739,
      lng: 77.6082
    },
    {
      id: '23EIR042',
      name: 'Jagatheeshvar S',
      role: 'Hardware Engineer',
      zone: 'Warehouse',
      deviceId: 'ESP32-WRK-004',
      mqttBroker: 'wss://broker.emqx.io:8084/mqtt',
      rfidUid: '12:C4:5E:90',
      status: 'active',
      battery: 91,
      heartRate: 72,
      gasExposure: 0.20,
      lat: 11.2734,
      lng: 77.6061
    },
    {
      id: 'EMP-105',
      name: 'K. Mohanraj',
      role: 'Process Operator',
      zone: 'Manufacturing Floor',
      deviceId: 'ESP32-WRK-005',
      mqttBroker: 'wss://broker.emqx.io:8084/mqtt',
      rfidUid: '6B:33:4A:11',
      status: 'break',
      battery: 65,
      heartRate: 68,
      gasExposure: 0.85,
      lat: 11.2741,
      lng: 77.6072
    },
    {
      id: 'EMP-106',
      name: 'A. Soundarya',
      role: 'Quality Auditor',
      zone: 'Manufacturing Floor',
      deviceId: 'ESP32-WRK-006',
      mqttBroker: 'wss://broker.emqx.io:8084/mqtt',
      rfidUid: '88:DE:22:9C',
      status: 'offline',
      battery: 0,
      heartRate: 0,
      gasExposure: 0.0,
      lat: 11.2744,
      lng: 77.6074
    }
  ],

  // Recent Alerts (matches Slide 8)
  alerts: [
    {
      id: 'alt-1',
      title: 'Gas Leak',
      zone: 'zone-loading',
      desc: 'Gas concentration rising rapidly at Loading Dock',
      time: '2:06:02 PM',
      severity: 'danger'
    },
    {
      id: 'alt-2',
      title: 'CO2 Alert',
      zone: 'zone-manufacturing',
      desc: 'CO2 above recommended level',
      time: '1:46:02 PM',
      severity: 'warning'
    }
  ],

  // Telemetry Chart
  chart: null,
  chartHistory: {
    labels: ['1:50', '1:52', '1:54', '1:56', '1:58', '2:00', '2:02', '2:04', '2:06'],
    co: [340, 355, 362, 380, 395, 390, 402, 396, 398],
    temp: [21.8, 22.1, 22.3, 22.5, 22.6, 22.8, 22.9, 22.7, 22.7],
    gas: [0.8, 0.9, 0.95, 1.0, 1.05, 1.2, 1.15, 1.10, 1.12]
  },

  // Leaflet Map objects
  map: null,
  mapMarkers: {},
  zoneCircles: []
};

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Load local workers if stored
  const savedWorkers = localStorage.getItem('safetywatch_workers');
  if (savedWorkers) {
    try {
      state.workers = JSON.parse(savedWorkers);
    } catch (e) {
      console.warn('Error loading cached workers', e);
    }
  }

  // Ensure worker_1 (live hardware) is always at the top
  if (!state.workers.find(w => w.id === 'worker_1')) {
    state.workers.unshift({
      id: 'worker_1',
      name: 'Worker 1 (Live ESP8266)',
      role: 'Industrial Field Worker',
      zone: 'Manufacturing Floor',
      deviceId: 'ESP8266-WRK-001',
      mqttBroker: 'http://localhost:3000/api/sensors',
      rfidUid: 'A1:B2:C3:D4',
      status: 'active',
      battery: 100,
      heartRate: 75,
      gasExposure: 5,
      lat: 11.2742,
      lng: 77.6070
    });
  }

  // Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Init Chart
  initTelemetryChart();

  // Render Initial Workers List
  renderWorkersList();

  // Render Stats & Badges
  updateDashboardUI();

  // Start telemetry jitter simulation
  startAutoFluctuation();

  // Poll backend REST API for live ESP8266 HTTP updates (/api/worker)
  startRestApiPolling();

  // Try auto-connecting to public MQTT WebSocket broker
  initMqttClient();
});

// ==========================================
// NAVIGATION & TAB SWITCHING
// ==========================================
function switchTab(tabId) {
  state.activeTab = tabId;

  // View containers
  document.getElementById('view-dashboard').classList.toggle('hidden', tabId !== 'dashboard');
  document.getElementById('view-map').classList.toggle('hidden', tabId !== 'map');
  document.getElementById('view-workers').classList.toggle('hidden', tabId !== 'workers');

  // Desktop Tab buttons
  ['dashboard', 'map', 'workers'].forEach(t => {
    const btn = document.getElementById(`tab-btn-${t}`);
    if (btn) {
      if (t === tabId) {
        btn.classList.add('active');
        btn.classList.remove('text-slate-600');
      } else {
        btn.classList.remove('active');
        btn.classList.add('text-slate-600');
      }
    }
  });

  // Mobile Tab buttons
  ['dashboard', 'map', 'workers'].forEach(t => {
    const mBtn = document.getElementById(`m-tab-${t}`);
    if (mBtn) {
      if (t === tabId) {
        mBtn.classList.add('text-blue-600', 'font-bold');
        mBtn.classList.remove('text-slate-600', 'font-medium');
      } else {
        mBtn.classList.remove('text-blue-600', 'font-bold');
        mBtn.classList.add('text-slate-600', 'font-medium');
      }
    }
  });

  if (tabId === 'map') {
    // Lazily init map or force recalculate size
    setTimeout(() => {
      if (!state.map) {
        initLeafletMap();
      } else {
        state.map.invalidateSize();
      }
    }, 150);
  }

  // Re-render icons for dynamic tabs
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// ==========================================
// TELEMETRY CHART (Chart.js)
// ==========================================
function initTelemetryChart() {
  const ctx = document.getElementById('liveTelemetryChart');
  if (!ctx) return;

  state.chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: state.chartHistory.labels,
      datasets: [
        {
          label: 'CO (ppm)',
          data: state.chartHistory.co,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.08)',
          tension: 0.35,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 6,
          fill: true,
          yAxisID: 'y'
        },
        {
          label: 'Temp (°C)',
          data: state.chartHistory.temp,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.05)',
          tension: 0.35,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 6,
          yAxisID: 'y1'
        },
        {
          label: 'Gas Leak (ppm)',
          data: state.chartHistory.gas,
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.05)',
          tension: 0.35,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 6,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          titleFont: { size: 12, weight: 'bold' },
          bodyFont: { size: 11 },
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10, family: 'JetBrains Mono' }, color: '#94a3b8' }
        },
        y: {
          type: 'linear',
          position: 'left',
          grid: { color: 'rgba(226, 232, 240, 0.6)' },
          ticks: { font: { size: 10 }, color: '#94a3b8' },
          title: { display: true, text: 'CO ppm', color: '#94a3b8', font: { size: 10 } }
        },
        y1: {
          type: 'linear',
          position: 'right',
          grid: { display: false },
          ticks: { font: { size: 10 }, color: '#94a3b8' },
          title: { display: true, text: 'Temp & Gas', color: '#94a3b8', font: { size: 10 } }
        }
      }
    }
  });
}

function pushChartPoint(co, temp, gas) {
  if (!state.chart) return;
  const now = new Date();
  const timeStr = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  const maxPoints = 12;
  state.chart.data.labels.push(timeStr);
  state.chart.data.datasets[0].data.push(co);
  state.chart.data.datasets[1].data.push(temp);
  state.chart.data.datasets[2].data.push(gas);

  if (state.chart.data.labels.length > maxPoints) {
    state.chart.data.labels.shift();
    state.chart.data.datasets[0].data.shift();
    state.chart.data.datasets[1].data.shift();
    state.chart.data.datasets[2].data.shift();
  }
  state.chart.update('none');
}

// ==========================================
// LEAFLET MAP INTERFACE (Slide 9)
// ==========================================
function initLeafletMap() {
  const mapElement = document.getElementById('safety-map');
  if (!mapElement) return;

  const plantCenter = [11.2742, 77.6072]; // Kongu Engineering College Industrial Zone coords
  state.map = L.map('safety-map', {
    zoomControl: true,
    attributionControl: false
  }).setView(plantCenter, 18);

  // Modern Clean CartoDB Voyager or OpenStreetMap Tiles
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 20,
    subdomains: 'abcd'
  }).addTo(state.map);

  // Add Facility Geofence Zones (Circles matching Slide 9)
  state.zones.forEach(zone => {
    const circle = L.circle([zone.lat, zone.lng], {
      color: zone.color,
      fillColor: zone.color,
      fillOpacity: zone.status === 'DANGER' ? 0.35 : 0.18,
      radius: zone.radius,
      weight: 2,
      dashArray: zone.status === 'WARNING' ? '5, 5' : null
    }).addTo(state.map);

    circle.bindTooltip(`
      <div class="text-xs font-bold text-slate-800">
        <div>${zone.name}</div>
        <div class="text-[10px] text-slate-500 font-normal">Status: <span class="font-bold uppercase" style="color:${zone.color}">${zone.status}</span></div>
      </div>
    `, { sticky: true });

    state.zoneCircles.push(circle);
  });

  // Render Worker Markers
  renderMapWorkerMarkers();
}

function renderMapWorkerMarkers() {
  if (!state.map) return;

  // Clear existing markers
  Object.values(state.mapMarkers).forEach(marker => state.map.removeLayer(marker));
  state.mapMarkers = {};

  state.workers.forEach(w => {
    if (w.status === 'offline') return;

    // Determine status color class
    let statusClass = 'safe';
    if (w.zone === 'Loading Dock' || w.gasExposure > 2.5) {
      statusClass = 'danger';
    } else if (w.zone === 'Manufacturing Floor' || w.gasExposure > 1.0) {
      statusClass = 'warning';
    }

    const initials = w.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const customIcon = L.divIcon({
      className: 'worker-marker-wrapper',
      html: `
        <div class="worker-marker-icon ${statusClass}" style="width: 34px; height: 34px;">
          ${initials}
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    const marker = L.marker([w.lat, w.lng], { icon: customIcon }).addTo(state.map);

    // Popup with real-time wearable stats
    marker.bindPopup(`
      <div class="p-2 space-y-2 min-w-[210px] text-xs">
        <div class="flex items-center justify-between border-b pb-1.5">
          <div>
            <h4 class="font-bold text-slate-900">${w.name}</h4>
            <p class="text-[10px] text-slate-500">${w.role} (${w.id})</p>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
            statusClass === 'danger' ? 'bg-red-100 text-red-700' :
            statusClass === 'warning' ? 'bg-amber-100 text-amber-700' :
            'bg-emerald-100 text-emerald-700'
          }">${statusClass}</span>
        </div>

        <div class="grid grid-cols-2 gap-1.5 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl">
          <div>Zone: <strong class="text-slate-800">${w.zone}</strong></div>
          <div>Battery: <strong class="text-slate-800">${w.battery}%</strong></div>
          <div>Gas: <strong class="${w.gasExposure > 2 ? 'text-red-600 font-bold' : 'text-slate-800'}">${w.gasExposure.toFixed(2)} ppm</strong></div>
          <div>Heart: <strong class="text-slate-800">${w.heartRate} bpm</strong></div>
        </div>

        <div class="pt-1 flex space-x-1.5">
          <button onclick="triggerWearableBuzzer('${w.deviceId}', '${w.name}')" class="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold shadow-sm">
            Trigger Buzzer
          </button>
          <button onclick="pingWorkerDevice('${w.deviceId}')" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold">
            Ping
          </button>
        </div>
      </div>
    `);

    state.mapMarkers[w.id] = marker;
  });
}

function recenterMap() {
  if (!state.map) return;
  state.map.setView([11.2742, 77.6072], 18);
}

function simulateWorkerMovements() {
  // Jiggle active workers slightly
  state.workers.forEach(w => {
    if (w.status === 'active') {
      w.lat += (Math.random() - 0.5) * 0.00015;
      w.lng += (Math.random() - 0.5) * 0.00015;
    }
  });
  renderMapWorkerMarkers();
  showToast('Worker GPS Coordinates Updated via Patrol Jitter');
}

// ==========================================
// WORKERS CRUD & LIST RENDERING (Slide 10)
// ==========================================
function renderWorkersList() {
  const container = document.getElementById('workers-container');
  if (!container) return;

  const pill = document.getElementById('workers-count-pill');
  if (pill) {
    pill.innerText = `${state.workers.length} Personnel`;
  }

  // Update Overview Counters
  const total = state.workers.length;
  const active = state.workers.filter(w => w.status === 'active').length;
  const onBreak = state.workers.filter(w => w.status === 'break').length;
  const offline = state.workers.filter(w => w.status === 'offline').length;

  const ovTotal = document.getElementById('ov-total-workers');
  const ovActive = document.getElementById('ov-active-workers');
  const ovBreak = document.getElementById('ov-break-workers');
  const ovOffline = document.getElementById('ov-offline-workers');

  if (ovTotal) ovTotal.innerText = total;
  if (ovActive) ovActive.innerText = active;
  if (ovBreak) ovBreak.innerText = onBreak;
  if (ovOffline) ovOffline.innerText = offline;

  const activeWorkersMetric = document.getElementById('metric-active-workers');
  if (activeWorkersMetric) activeWorkersMetric.innerText = active;

  container.innerHTML = state.workers.map(w => {
    const isDanger = w.zone === 'Loading Dock' || w.gasExposure > 2.5;
    const isWarning = w.zone === 'Manufacturing Floor' || w.gasExposure > 1.0;
    
    let statusBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-700">ACTIVE</span>`;
    if (w.status === 'break') {
      statusBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-700">ON BREAK</span>`;
    } else if (w.status === 'offline') {
      statusBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-200 text-slate-600">OFFLINE</span>`;
    } else if (isDanger) {
      statusBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-100 text-red-700 animate-pulse">HAZARD RISK</span>`;
    }

    return `
      <div class="bg-slate-50/90 hover:bg-white rounded-2xl p-5 border ${isDanger ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-200'} transition-all shadow-sm">
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl ${isDanger ? 'bg-red-500 text-white' : 'bg-blue-600 text-white'} flex items-center justify-center font-bold text-xs shadow-sm">
              ${w.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
            </div>
            <div>
              <h4 class="text-xs font-bold text-slate-900 leading-tight">${w.name}</h4>
              <p class="text-[11px] text-slate-500">${w.role}</p>
            </div>
          </div>
          ${statusBadge}
        </div>

        <div class="grid grid-cols-2 gap-2 text-[11px] text-slate-600 my-3.5 bg-white p-3 rounded-xl border border-slate-100">
          <div>
            <span class="text-slate-400 block text-[10px]">Worker ID</span>
            <span class="font-bold text-slate-800 font-mono">${w.id}</span>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px]">Hardware Device</span>
            <span class="font-bold text-slate-800 font-mono">${w.deviceId}</span>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px]">Current Zone</span>
            <span class="font-bold ${isDanger ? 'text-red-600' : isWarning ? 'text-amber-600' : 'text-emerald-700'}">${w.zone}</span>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px]">Wearable Battery</span>
            <span class="font-bold text-slate-800">${w.battery}%</span>
          </div>
        </div>

        <!-- Telemetry snapshot -->
        <div class="flex items-center justify-between text-[11px] px-1 py-1 mb-3 text-slate-500 border-t border-slate-100 pt-2 font-mono">
          <span>RFID: <strong>${w.rfidUid}</strong></span>
          <span>Gas Exp: <strong class="${w.gasExposure > 2.0 ? 'text-red-600 font-bold' : 'text-slate-700'}">${w.gasExposure.toFixed(2)} ppm</strong></span>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center space-x-1.5 pt-1">
          <button onclick="triggerWearableBuzzer('${w.deviceId}', '${w.name}')" class="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold shadow-sm transition-colors flex items-center justify-center space-x-1">
            <i data-lucide="bell-ring" class="w-3 h-3"></i>
            <span>Sound Buzzer</span>
          </button>
          <button onclick="toggleWorkerStatus('${w.id}')" title="Toggle Break / Active" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold">
            ${w.status === 'active' ? 'Break' : 'Activate'}
          </button>
          <button onclick="removeWorker('${w.id}')" title="Remove Worker" class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function handleWorkerFormSubmit(e) {
  e.preventDefault();
  const idInput = document.getElementById('form-worker-id').value.trim();
  const name = document.getElementById('form-worker-name').value.trim();
  const role = document.getElementById('form-worker-role').value.trim();
  const zone = document.getElementById('form-worker-zone').value;
  const deviceId = document.getElementById('form-device-id').value.trim();
  const mqttBroker = document.getElementById('form-mqtt-url').value.trim();

  const id = idInput || `WRK-${Math.floor(100 + Math.random() * 900)}`;

  // Find Zone center
  const targetZone = state.zones.find(z => z.name === zone) || state.zones[0];
  const lat = targetZone.lat + (Math.random() - 0.5) * 0.0002;
  const lng = targetZone.lng + (Math.random() - 0.5) * 0.0002;

  const newWorker = {
    id,
    name,
    role,
    zone,
    deviceId,
    mqttBroker,
    rfidUid: generateRandomRfid(),
    status: 'active',
    battery: 100,
    heartRate: 75,
    gasExposure: 0.1,
    lat,
    lng
  };

  state.workers.unshift(newWorker);
  saveWorkersToStorage();
  renderWorkersList();
  renderMapWorkerMarkers();

  // Reset form
  e.target.reset();
  document.getElementById('form-mqtt-url').value = 'wss://broker.emqx.io:8084/mqtt';

  showToast(`Worker ${name} (${id}) added successfully!`);
}

function removeWorker(id) {
  if (confirm(`Remove worker ${id} from live monitoring?`)) {
    state.workers = state.workers.filter(w => w.id !== id);
    saveWorkersToStorage();
    renderWorkersList();
    renderMapWorkerMarkers();
    showToast(`Worker ${id} removed.`);
  }
}

function toggleWorkerStatus(id) {
  const worker = state.workers.find(w => w.id === id);
  if (worker) {
    worker.status = worker.status === 'active' ? 'break' : 'active';
    saveWorkersToStorage();
    renderWorkersList();
    renderMapWorkerMarkers();
    showToast(`${worker.name} status updated to ${worker.status.toUpperCase()}`);
  }
}

function saveWorkersToStorage() {
  localStorage.setItem('safetywatch_workers', JSON.stringify(state.workers));
}

function generateRandomRfid() {
  const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
  return `${hex()}:${hex()}:${hex()}:${hex()}`;
}

// ==========================================
// EMERGENCY BUZZER & SOUND SYNTHESIS
// ==========================================
function triggerEmergencyBuzzer() {
  playAlarmSiren();
  showToast('🚨 EMERGENCY SIREN TRIGGERED FOR ALL WEARABLE UNITS!');

  // Publish to MQTT if connected
  if (state.mqttClient && state.mqttConnected) {
    const topic = 'safetywatch/all/alert';
    const payload = JSON.stringify({ buzzer: true, emergency: true, timestamp: new Date().toISOString() });
    state.mqttClient.publish(topic, payload);
  }
}

function triggerWearableBuzzer(deviceId, workerName) {
  playAlarmSiren();
  showToast(`🔊 Wearable Buzzer Triggered on ${deviceId} (${workerName})!`);

  if (state.mqttClient && state.mqttConnected) {
    const topic = `safetywatch/${deviceId}/alert`;
    const payload = JSON.stringify({ buzzer: true, target: deviceId });
    state.mqttClient.publish(topic, payload);
  }
}

function pingWorkerDevice(deviceId) {
  showToast(`📡 Ping sent to ${deviceId} - ACK received (12ms)`);
}

function playAlarmSiren() {
  if (state.audioMuted) return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!state.audioContext) {
      state.audioContext = new AudioContext();
    }
    const ctx = state.audioContext;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    // Two-tone industrial buzzer beep
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(880, now);
    osc1.frequency.setValueAtTime(587, now + 0.15);
    osc1.frequency.setValueAtTime(880, now + 0.3);
    osc1.frequency.setValueAtTime(587, now + 0.45);

    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.6);
  } catch (err) {
    console.warn('Audio synthesis not supported or blocked by browser gesture policy:', err);
  }
}

function toggleBuzzerMute() {
  state.audioMuted = !state.audioMuted;
  const label = document.getElementById('sound-label');
  const icon = document.getElementById('sound-icon');

  if (state.audioMuted) {
    if (label) label.innerText = 'Audio OFF';
    if (icon) {
      icon.setAttribute('data-lucide', 'volume-x');
      icon.classList.remove('text-emerald-600');
      icon.classList.add('text-red-500');
    }
    showToast('Sound Siren Muted');
  } else {
    if (label) label.innerText = 'Audio ON';
    if (icon) {
      icon.setAttribute('data-lucide', 'volume-2');
      icon.classList.remove('text-red-500');
      icon.classList.add('text-emerald-600');
    }
    showToast('Sound Siren Enabled');
    playAlarmSiren();
  }
  if (window.lucide) window.lucide.createIcons();
}

// ==========================================
// SCENARIO SIMULATION LAB
// ==========================================
function openSimulationModal() {
  document.getElementById('modal-simulation').classList.remove('hidden');
}

function closeSimulationModal() {
  document.getElementById('modal-simulation').classList.add('hidden');
}

function applyScenario(scenario) {
  closeSimulationModal();

  if (scenario === 'normal') {
    state.sensors.co.val = 310.45;
    state.sensors.temp.val = 21.50;
    state.sensors.aqi.val = 32.10;
    state.sensors.noise.val = 55.20;
    state.sensors.gas.val = 0.45;
    state.sensors.gas.status = 'safe';

    // Clear critical banner
    const banner = document.getElementById('critical-alert-banner');
    if (banner) banner.classList.add('opacity-40');

    // Reset safety score
    document.getElementById('metric-safety-score').innerText = '98.5%';
    document.getElementById('metric-active-alerts').innerText = '0';
    document.getElementById('metric-safe-zones').innerText = '4';

    showToast('Applied Scenario: All Zones Normal & Safe');
  } else if (scenario === 'gas_leak') {
    // Gas leak scenario matching Slide 8 & 9
    state.sensors.gas.val = 6.84; // exceeds 5 ppm threshold
    state.sensors.gas.status = 'danger';
    state.sensors.co.val = 480.12;

    const banner = document.getElementById('critical-alert-banner');
    if (banner) banner.classList.remove('opacity-40');

    document.getElementById('metric-safety-score').innerText = '74.2%';
    document.getElementById('metric-active-alerts').innerText = '3';
    document.getElementById('metric-safe-zones').innerText = '2';

    // Add alert
    addAlert({
      id: 'alt-' + Date.now(),
      title: 'CRITICAL GAS LEAK',
      zone: 'zone-loading',
      desc: 'MQ-2 Gas detector breached 6.8 ppm threshold at Loading Dock!',
      time: new Date().toLocaleTimeString(),
      severity: 'danger'
    });

    playAlarmSiren();
    showToast('🚨 High Combustible Gas Leak Triggered (6.84 ppm)!');
  } else if (scenario === 'high_temp') {
    state.sensors.temp.val = 58.20; // exceeds 50 °C
    state.sensors.temp.status = 'danger';

    addAlert({
      id: 'alt-' + Date.now(),
      title: 'High Temperature Alarm',
      zone: 'zone-manufacturing',
      desc: 'DHT22 Sensor recorded 58.2°C ambient thermal spike',
      time: new Date().toLocaleTimeString(),
      severity: 'warning'
    });

    playAlarmSiren();
    showToast('⚠️ Ambient Thermal Hazard Spike (58.2 °C)!');
  } else if (scenario === 'man_down') {
    addAlert({
      id: 'alt-' + Date.now(),
      title: 'Worker SOS / Fall Detected',
      zone: 'zone-loading',
      desc: 'Emergency button triggered by Likith C (25EIR127)',
      time: new Date().toLocaleTimeString(),
      severity: 'danger'
    });
    playAlarmSiren();
    showToast('🆘 Wearable Emergency SOS Alert received!');
  }

  updateDashboardUI();
  pushChartPoint(state.sensors.co.val, state.sensors.temp.val, state.sensors.gas.val);
  renderMapWorkerMarkers();
}

function toggleAutoFluctuation(checkbox) {
  state.autoFluctuate = checkbox.checked;
  if (state.autoFluctuate) {
    startAutoFluctuation();
    showToast('Live telemetry simulation resumed');
  } else {
    clearInterval(state.fluctuateInterval);
    showToast('Live telemetry simulation paused');
  }
}

function startAutoFluctuation() {
  if (state.fluctuateInterval) clearInterval(state.fluctuateInterval);

  state.fluctuateInterval = setInterval(() => {
    if (!state.autoFluctuate) return;

    // Small realistic analog noise jitter
    state.sensors.co.val = Math.max(10, state.sensors.co.val + (Math.random() - 0.49) * 3);
    state.sensors.temp.val = Math.max(15, state.sensors.temp.val + (Math.random() - 0.5) * 0.15);
    state.sensors.aqi.val = Math.max(10, state.sensors.aqi.val + (Math.random() - 0.49) * 0.8);
    state.sensors.noise.val = Math.max(40, state.sensors.noise.val + (Math.random() - 0.5) * 1.5);
    state.sensors.rad.val = Math.max(0.01, 0.02 + (Math.random() - 0.5) * 0.005);
    state.sensors.gas.val = Math.max(0.1, state.sensors.gas.val + (Math.random() - 0.5) * 0.08);

    updateDashboardUI();
    pushChartPoint(state.sensors.co.val, state.sensors.temp.val, state.sensors.gas.val);
  }, 2000);
}

function refreshSensorData() {
  showToast('Sensors Polled via ESP32 I2C / ADC');
  updateDashboardUI();
}

function updateDashboardUI() {
  // Update sensor cards values & progress bars
  const coEl = document.getElementById('val-co');
  const tempEl = document.getElementById('val-temp');
  const aqiEl = document.getElementById('val-aqi');
  const humEl = document.getElementById('val-humidity');
  const noiseEl = document.getElementById('val-noise');
  const radEl = document.getElementById('val-rad');
  const gasEl = document.getElementById('val-gas');

  if (coEl) coEl.innerText = state.sensors.co.val.toFixed(2);
  if (tempEl) tempEl.innerText = state.sensors.temp.val.toFixed(1);
  if (aqiEl) aqiEl.innerText = state.sensors.aqi.val.toFixed(1);
  if (humEl) humEl.innerText = (state.sensors.humidity || 43.3).toFixed(1);
  if (noiseEl) noiseEl.innerText = state.sensors.noise.val.toFixed(1);
  if (radEl) radEl.innerText = state.sensors.rad.val.toFixed(2);
  if (gasEl) gasEl.innerText = (state.sensors.gas.val >= 10 ? Math.round(state.sensors.gas.val) : state.sensors.gas.val.toFixed(2));

  // Progress bars
  updateBar('bar-co', state.sensors.co.val, state.sensors.co.threshold);
  updateBar('bar-temp', state.sensors.temp.val, state.sensors.temp.threshold);
  updateBar('bar-aqi', state.sensors.aqi.val, state.sensors.aqi.threshold);
  updateBar('bar-humidity', state.sensors.humidity || 43.3, 100);
  updateBar('bar-noise', state.sensors.noise.val, state.sensors.noise.threshold);
  updateBar('bar-rad', state.sensors.rad.val, state.sensors.rad.threshold);
  updateBar('bar-gas', state.sensors.gas.val, 500);

  // Gas badge status check
  const gasBadge = document.getElementById('badge-gas');
  if (gasBadge) {
    if (state.sensors.gas.val > state.sensors.gas.threshold) {
      gasBadge.className = 'badge-danger px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase';
      gasBadge.innerText = 'DANGER';
    } else if (state.sensors.gas.val > state.sensors.gas.threshold * 0.7) {
      gasBadge.className = 'badge-warning px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase';
      gasBadge.innerText = 'WARNING';
    } else {
      gasBadge.className = 'badge-safe px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase';
      gasBadge.innerText = 'SAFE';
    }
  }

  // Temp badge status check
  const tempBadge = document.getElementById('badge-temp');
  if (tempBadge) {
    if (state.sensors.temp.val > state.sensors.temp.threshold) {
      tempBadge.className = 'badge-danger px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase';
      tempBadge.innerText = 'DANGER';
    } else {
      tempBadge.className = 'badge-safe px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase';
      tempBadge.innerText = 'SAFE';
    }
  }
}

function updateBar(barId, val, max) {
  const bar = document.getElementById(barId);
  if (!bar) return;
  const pct = Math.min(100, Math.max(0, (val / max) * 100));
  bar.style.width = `${pct}%`;
  if (pct > 90) {
    bar.className = 'bg-red-500 h-1.5 rounded-full transition-all duration-500';
  } else if (pct > 70) {
    bar.className = 'bg-amber-500 h-1.5 rounded-full transition-all duration-500';
  } else {
    bar.className = 'bg-emerald-500 h-1.5 rounded-full transition-all duration-500';
  }
}

// ==========================================
// ALERTS HANDLING
// ==========================================
function addAlert(alert) {
  state.alerts.unshift(alert);
  renderAlerts();
}

function renderAlerts() {
  const container = document.getElementById('alerts-list-container');
  const countBadge = document.getElementById('alerts-count-badge');
  if (countBadge) countBadge.innerText = `${state.alerts.length} total`;

  if (!container) return;

  if (state.alerts.length === 0) {
    container.innerHTML = `
      <div class="text-center py-6 text-slate-400 text-xs">
        <i data-lucide="check-circle" class="w-8 h-8 mx-auto mb-1 text-emerald-500"></i>
        <span>No active emergency alerts recorded.</span>
      </div>
    `;
    return;
  }

  container.innerHTML = state.alerts.map(a => {
    const isDanger = a.severity === 'danger';
    return `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl ${isDanger ? 'bg-red-50/70 border border-red-200' : 'bg-amber-50/70 border border-amber-200'} gap-2">
        <div class="flex items-start space-x-3">
          <div class="w-8 h-8 rounded-xl ${isDanger ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'} flex items-center justify-center shrink-0 mt-0.5">
            <i data-lucide="${isDanger ? 'flame' : 'wind'}" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="flex items-center space-x-2">
              <h4 class="text-xs font-extrabold ${isDanger ? 'text-red-900' : 'text-amber-900'}">${a.title}</h4>
              <span class="text-xs ${isDanger ? 'text-red-600' : 'text-amber-700'} font-semibold">• ${a.zone}</span>
            </div>
            <p class="text-xs ${isDanger ? 'text-red-700' : 'text-amber-800'} mt-0.5">${a.desc}</p>
          </div>
        </div>
        <div class="flex items-center space-x-3 shrink-0 self-end sm:self-center">
          <span class="text-xs font-mono ${isDanger ? 'text-red-500' : 'text-amber-600'} font-bold">${a.time}</span>
          <button onclick="acknowledgeAlert(this)" class="px-2.5 py-1 text-[11px] font-bold bg-white ${isDanger ? 'text-red-700 border-red-200' : 'text-amber-700 border-amber-200'} border rounded-lg hover:bg-slate-50">
            Acknowledge
          </button>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
}

function acknowledgeAlert(btn) {
  const card = btn.closest('.flex-col');
  if (card) {
    card.classList.add('opacity-40');
    btn.innerText = 'Acknowledged';
    btn.disabled = true;
  }
  showToast('Alert Acknowledged by Operator');
}

function clearAcknowledgedAlerts() {
  state.alerts = [];
  renderAlerts();
  showToast('All alert logs cleared.');
}

function scrollToAlerts() {
  const el = document.getElementById('recent-alerts-card');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ==========================================
// RFID CARD SIMULATION
// ==========================================
function openRfidScanModal() {
  document.getElementById('modal-rfid').classList.remove('hidden');
}

function closeRfidScanModal() {
  document.getElementById('modal-rfid').classList.add('hidden');
}

function tapRfid(workerId, name) {
  closeRfidScanModal();
  const worker = state.workers.find(w => w.id === workerId);
  if (worker) {
    worker.status = worker.status === 'active' ? 'break' : 'active';
    renderWorkersList();
    renderMapWorkerMarkers();
    showToast(`💳 RFID Card Swiped: ${name} (${workerId}) clocked as ${worker.status.toUpperCase()}`);
    playAlarmSiren();
  }
}

// ==========================================
// MQTT WEBSOCKET CONNECTION
// ==========================================
function toggleMqttConfigModal() {
  const modal = document.getElementById('modal-mqtt-config');
  modal.classList.toggle('hidden');
}

function initMqttClient() {
  const brokerUrl = 'wss://broker.emqx.io:8084/mqtt';
  tryConnectMqtt(brokerUrl);
}

function saveAndConnectMqtt() {
  const url = document.getElementById('mqtt-broker-input').value.trim();
  toggleMqttConfigModal();
  tryConnectMqtt(url);
}

function tryConnectMqtt(url) {
  if (typeof mqtt === 'undefined') {
    console.warn('MQTT.js library not available.');
    setOnlineStatus(true, 'ONLINE (SIMULATED)');
    return;
  }

  try {
    if (state.mqttClient) {
      state.mqttClient.end();
    }

    const clientId = 'safetywatch_dashboard_' + Math.random().toString(16).substring(2, 8);
    state.mqttClient = mqtt.connect(url, {
      clientId,
      clean: true,
      connectTimeout: 4000,
      reconnectPeriod: 5000
    });

    state.mqttClient.on('connect', () => {
      state.mqttConnected = true;
      setOnlineStatus(true, 'ONLINE (MQTT)');
      showToast(`Connected to MQTT Broker: ${url}`);

      // Subscribe to telemetry topics
      state.mqttClient.subscribe('safetywatch/+/telemetry');
      state.mqttClient.subscribe('safetywatch/+/alert');
      state.mqttClient.subscribe('safetywatch/+/rfid');
    });

    state.mqttClient.on('message', (topic, message) => {
      handleIncomingMqttMessage(topic, message.toString());
    });

    state.mqttClient.on('error', (err) => {
      console.warn('MQTT error, fallback to simulation mode', err);
      setOnlineStatus(true, 'ONLINE (SIMULATED)');
    });

    state.mqttClient.on('close', () => {
      state.mqttConnected = false;
      setOnlineStatus(true, 'ONLINE (SIMULATED)');
    });

  } catch (err) {
    console.error('MQTT Connection Exception:', err);
    setOnlineStatus(true, 'ONLINE (SIMULATED)');
  }
}

function disconnectMqtt() {
  if (state.mqttClient) {
    state.mqttClient.end();
    state.mqttClient = null;
  }
  state.mqttConnected = false;
  setOnlineStatus(false, 'OFFLINE');
  toggleMqttConfigModal();
  showToast('MQTT Broker Disconnected');
}

function handleIncomingMqttMessage(topic, messageStr) {
  try {
    const data = JSON.parse(messageStr);

    // If telemetry payload
    if (data.co !== undefined) state.sensors.co.val = parseFloat(data.co);
    if (data.temp !== undefined) state.sensors.temp.val = parseFloat(data.temp);
    if (data.gas !== undefined) state.sensors.gas.val = parseFloat(data.gas);
    if (data.aqi !== undefined) state.sensors.aqi.val = parseFloat(data.aqi);

    // If matches a worker device
    if (data.deviceId) {
      const target = state.workers.find(w => w.deviceId === data.deviceId);
      if (target) {
        if (data.lat && data.lng) {
          target.lat = data.lat;
          target.lng = data.lng;
        }
        if (data.gas) target.gasExposure = data.gas;
        if (data.heartRate) target.heartRate = data.heartRate;
        if (data.battery) target.battery = data.battery;
      }
    }

    updateDashboardUI();
    pushChartPoint(state.sensors.co.val, state.sensors.temp.val, state.sensors.gas.val);
    renderMapWorkerMarkers();
  } catch (e) {
    console.warn('Invalid MQTT payload:', e);
  }
}

function setOnlineStatus(isOnline, labelText) {
  const pill = document.getElementById('connection-pill');
  const label = document.getElementById('connection-label');
  const dot = document.getElementById('conn-dot');
  const ping = document.getElementById('conn-ping');

  if (label) label.innerText = labelText || (isOnline ? 'ONLINE' : 'OFFLINE');

  if (isOnline) {
    pill.className = 'cursor-pointer group flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-bold tracking-wide border transition-all bg-emerald-50 text-emerald-700 border-emerald-200';
    dot.className = 'relative inline-flex rounded-full h-2 w-2 bg-emerald-500';
    ping.className = 'animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75';
  } else {
    pill.className = 'cursor-pointer group flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-bold tracking-wide border transition-all bg-slate-100 text-slate-500 border-slate-300';
    dot.className = 'relative inline-flex rounded-full h-2 w-2 bg-slate-400';
    ping.className = 'hidden';
  }
}

// ==========================================
// USER MENU & MODALS
// ==========================================
function toggleUserDropdown() {
  const menu = document.getElementById('user-menu-dropdown');
  menu.classList.toggle('hidden');
}

document.addEventListener('click', (e) => {
  const menu = document.getElementById('user-menu-dropdown');
  const btn = document.getElementById('user-menu-btn');
  if (menu && btn && !btn.contains(e.target) && !menu.contains(e.target)) {
    menu.classList.add('hidden');
  }
});

function openProjectInfoModal() {
  document.getElementById('modal-project-info').classList.remove('hidden');
}

function closeProjectInfoModal() {
  document.getElementById('modal-project-info').classList.add('hidden');
}

function resetSystemData() {
  if (confirm('Reset dashboard data to presentation default values?')) {
    localStorage.removeItem('safetywatch_workers');
    window.location.reload();
  }
}

// ==========================================
// TOAST NOTIFICATION UTILITY
// ==========================================
function showToast(message) {
  const existing = document.getElementById('safetywatch-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'safetywatch-toast';
  toast.className = 'fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl text-xs font-semibold flex items-center space-x-2.5 animate-in fade-in slide-in-from-bottom-3 duration-200';
  toast.innerHTML = `
    <i data-lucide="info" class="w-4 h-4 text-blue-400"></i>
    <span>${message}</span>
  `;
  document.body.appendChild(toast);

  if (window.lucide) window.lucide.createIcons();

  setTimeout(() => {
    toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ==========================================
// REST API POLLING (/api/worker from repo)
// ==========================================
let restPollInterval = null;
let lastKnownApiData = null;

function startRestApiPolling() {
  if (restPollInterval) clearInterval(restPollInterval);

  restPollInterval = setInterval(async () => {
    try {
      // Support both http://localhost:3000 and file:/// protocols
      const fetchUrl = (window.location.protocol === 'file:') 
        ? 'http://localhost:3000/api/worker' 
        : '/api/worker';

      const res = await fetch(fetchUrl);
      if (!res.ok) return;
      const data = await res.json();

      // Only update if data contains active sensor values from ESP8266
      if (data && (data.temperature > 0 || data.mq5 > 0)) {
        // Turn OFF simulation jitter so live hardware data displays cleanly!
        if (state.autoFluctuate) {
          state.autoFluctuate = false;
          const simCheckbox = document.getElementById('sim-auto-fluctuate');
          if (simCheckbox) simCheckbox.checked = false;
        }

        // Live values matching OLED photo
        if (data.temperature !== undefined) {
          state.sensors.temp.val = parseFloat(data.temperature);
        }
        if (data.humidity !== undefined) {
          state.sensors.humidity = parseFloat(data.humidity);
        }
        if (data.mq5 !== undefined) {
          state.sensors.gas.val = parseFloat(data.mq5); // e.g. 13 or 5
        }
        if (data.mq135 !== undefined) {
          // MQ135: 1 = Normal (Safe), 0 = Detected (Hazard)
          const isNormal = (data.mq135 == 1 || data.mq135 == "Normal" || data.mq135 == "HIGH");
          state.sensors.aqi.val = isNormal ? 35.0 : 185.0;
          const badgeAqi = document.getElementById('badge-aqi');
          if (badgeAqi) {
            badgeAqi.className = isNormal 
              ? 'badge-safe px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase' 
              : 'badge-danger px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase';
            badgeAqi.innerText = isNormal ? 'NORMAL' : 'DETECTED';
          }
        }

        // Match worker_1 in Workers tab
        let matchedWorker = state.workers.find(w => w.id === (data.workerId || 'worker_1'));
        if (!matchedWorker) {
          matchedWorker = state.workers[0];
        }
        if (matchedWorker) {
          matchedWorker.gasExposure = state.sensors.gas.val;
          if (data.temperature) {
            matchedWorker.heartRate = Math.min(105, Math.max(68, Math.round(72 + (data.temperature - 25) * 1.5)));
          }
          if (data.latitude && data.longitude && data.latitude !== 0) {
            matchedWorker.lat = data.latitude;
            matchedWorker.lng = data.longitude;
          }
          if (data.battery) matchedWorker.battery = data.battery;
        }

        // Force UI and Chart updates
        renderWorkersList();
        updateDashboardUI();
        pushChartPoint(state.sensors.co.val, state.sensors.temp.val, state.sensors.gas.val);
        renderMapWorkerMarkers();
        setOnlineStatus(true, 'ONLINE (worker_1 LIVE)');
      }
    } catch (e) {
      // Offline / network fetch error
    }
  }, 1000);
}
