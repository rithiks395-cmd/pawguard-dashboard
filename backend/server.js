/**
 * PawGuard Cloud Telemetry & Device Management Backend
 * ============================================================================
 * Production REST API for PawGuard Remote Pet Monitoring System.
 * Connects ESP32 Wearable Belts to PostgreSQL & PawGuard Web Dashboard.
 * Includes automatic local JSON fallback for zero-setup execution.
 * ============================================================================
 */

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

// ============================================================================
// 1. DATABASE CORE (PostgreSQL with Local JSON Database Fallback)
// ============================================================================
let usePostgres = false;
const DB_FILE = path.join(__dirname, 'db_fallback.json');

// In-Memory / Local JSON Database Schema State
let DB = {
  devices: [
    {
      device_id: 'PAWGUARD-001',
      pet_name: 'Buddy',
      breed: 'Golden Retriever',
      age: '3 Years',
      weight: '28 kg',
      created_at: new Date().toISOString()
    }
  ],
  sensor_readings: []
};

// Setup PostgreSQL Connection Pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'pawguard',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
  connectionTimeoutMillis: 3000
});

// JSON Persistence Helper
function saveJSON() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(DB, null, 2), 'utf8');
  } catch (err) {
    console.error('❌ Failed to save db_fallback.json:', err.message);
  }
}

function initJSON() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      DB = { ...DB, ...raw };
      console.log('✅ PawGuard Local JSON Database loaded successfully.');
      return;
    } catch (e) {
      console.warn('⚠️ db_fallback.json read error, resetting fallback JSON.');
    }
  }
  saveJSON();
  console.log('✅ PawGuard Local JSON Database initialized.');
}

// PostgreSQL Schemas Setup
async function initPostgres() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS devices (
        device_id VARCHAR(50) PRIMARY KEY,
        pet_name VARCHAR(100) NOT NULL,
        breed VARCHAR(100),
        age VARCHAR(50),
        weight VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS sensor_readings (
        id BIGSERIAL PRIMARY KEY,
        device_id VARCHAR(50) REFERENCES devices(device_id) ON DELETE CASCADE,
        temperature NUMERIC(5, 2),
        heart_rate INT,
        ir_value INT,
        gps_fixed BOOLEAN DEFAULT FALSE,
        latitude NUMERIC(10, 6),
        longitude NUMERIC(10, 6),
        satellites INT DEFAULT 0,
        wifi_rssi INT DEFAULT -50,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_sensor_readings_device_time 
      ON sensor_readings(device_id, created_at DESC);
    `);

    // Ensure default device PAWGUARD-001 exists
    await client.query(`
      INSERT INTO devices (device_id, pet_name, breed, age, weight)
      VALUES ('PAWGUARD-001', 'Buddy', 'Golden Retriever', '3 Years', '28 kg')
      ON CONFLICT (device_id) DO NOTHING;
    `);

    await client.query('COMMIT');
    usePostgres = true;
    console.log('✅ PostgreSQL Schema & Indices initialized successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.warn('⚠️ PostgreSQL initialization failed. Using JSON Database fallback:', err.message);
    usePostgres = false;
    initJSON();
  } finally {
    client.release();
  }
}

// Test PostgreSQL Connection at Startup
pool.connect()
  .then(async (client) => {
    client.release();
    console.log('✅ Connected to PostgreSQL Server. Running schema sync...');
    await initPostgres();
  })
  .catch((err) => {
    console.log('⚠️ PostgreSQL offline or DATABASE_URL not set. Running JSON database fallback mode.');
    usePostgres = false;
    initJSON();
  });

// Database Abstraction Helper Functions
async function dbSaveReading(reading) {
  const {
    deviceId,
    temperature,
    heartRate,
    irValue,
    gpsFixed,
    latitude,
    longitude,
    satellites,
    wifiRSSI
  } = reading;

  const nowISO = new Date().toISOString();

  if (usePostgres) {
    // Ensure device exists before inserting reading
    await pool.query(`
      INSERT INTO devices (device_id, pet_name, breed, age, weight)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (device_id) DO NOTHING;
    `, [deviceId, 'Buddy', 'Golden Retriever', '3 Years', '28 kg']);

    const res = await pool.query(`
      INSERT INTO sensor_readings 
        (device_id, temperature, heart_rate, ir_value, gps_fixed, latitude, longitude, satellites, wifi_rssi, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, created_at;
    `, [
      deviceId,
      temperature,
      heartRate,
      irValue,
      gpsFixed,
      latitude,
      longitude,
      satellites,
      wifiRSSI,
      nowISO
    ]);
    return res.rows[0];
  } else {
    // JSON Database Fallback
    let dev = DB.devices.find(d => d.device_id === deviceId);
    if (!dev) {
      dev = {
        device_id: deviceId,
        pet_name: 'Buddy',
        breed: 'Golden Retriever',
        age: '3 Years',
        weight: '28 kg',
        created_at: nowISO
      };
      DB.devices.push(dev);
    }

    const newRecord = {
      id: DB.sensor_readings.length + 1,
      device_id: deviceId,
      temperature,
      heart_rate: heartRate,
      ir_value: irValue,
      gps_fixed: gpsFixed,
      latitude,
      longitude,
      satellites,
      wifi_rssi: wifiRSSI,
      created_at: nowISO
    };

    DB.sensor_readings.push(newRecord);
    saveJSON();
    return newRecord;
  }
}

async function dbGetLatestReading(deviceId) {
  if (usePostgres) {
    const res = await pool.query(`
      SELECT * FROM sensor_readings
      WHERE device_id = $1
      ORDER BY created_at DESC
      LIMIT 1;
    `, [deviceId]);
    return res.rows[0] || null;
  } else {
    const list = DB.sensor_readings.filter(r => r.device_id === deviceId);
    if (list.length === 0) return null;
    return list[list.length - 1];
  }
}

async function dbGetHistory(deviceId, limit = 30) {
  if (usePostgres) {
    const res = await pool.query(`
      SELECT * FROM (
        SELECT * FROM sensor_readings
        WHERE device_id = $1
        ORDER BY created_at DESC
        LIMIT $2
      ) sub ORDER BY created_at ASC;
    `, [deviceId, limit]);
    return res.rows;
  } else {
    const list = DB.sensor_readings.filter(r => r.device_id === deviceId);
    return list.slice(-limit);
  }
}

async function dbGetDevice(deviceId) {
  if (usePostgres) {
    const res = await pool.query('SELECT * FROM devices WHERE device_id = $1;', [deviceId]);
    return res.rows[0] || null;
  } else {
    return DB.devices.find(d => d.device_id === deviceId) || null;
  }
}

async function dbGetAllDevices() {
  if (usePostgres) {
    const res = await pool.query('SELECT * FROM devices ORDER BY created_at DESC;');
    return res.rows;
  } else {
    return DB.devices;
  }
}

// ============================================================================
// 2. REST API ENDPOINTS
// ============================================================================

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'PawGuard Cloud Telemetry Backend',
    database: usePostgres ? 'PostgreSQL (Cloud)' : 'Local JSON Fallback',
    timestamp: new Date().toISOString()
  });
});

/**
 * GOAL 1 & GOAL 5: ESP32 Telemetry Ingestion Endpoint
 * POST /api/pet-data (or /api/telemetry)
 */
const handleTelemetryPost = async (req, res) => {
  try {
    const payload = req.body;

    if (!payload || !payload.deviceId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: deviceId'
      });
    }

    const deviceId = String(payload.deviceId).trim().toUpperCase();

    // Parse and sanitize sensor fields strictly
    const rawTemp = payload.temperature;
    const temperature = (rawTemp !== null && rawTemp !== undefined && !isNaN(rawTemp))
      ? parseFloat(rawTemp)
      : null;

    const rawHr = payload.heartRate;
    const heartRate = (rawHr !== null && rawHr !== undefined && !isNaN(rawHr) && Number(rawHr) > 0)
      ? parseInt(rawHr)
      : null;

    const rawIr = payload.irValue;
    const irValue = (rawIr !== null && rawIr !== undefined && !isNaN(rawIr))
      ? parseInt(rawIr)
      : null;

    const gpsFixed = payload.gpsFixed === true || payload.gpsStatus === "GPS FIXED";

    const rawLat = payload.latitude;
    const latitude = (gpsFixed && rawLat !== null && rawLat !== undefined && !isNaN(rawLat))
      ? parseFloat(rawLat)
      : null;

    const rawLng = payload.longitude;
    const longitude = (gpsFixed && rawLng !== null && rawLng !== undefined && !isNaN(rawLng))
      ? parseFloat(rawLng)
      : null;

    const rawSat = payload.satellites;
    const satellites = (rawSat !== null && rawSat !== undefined && !isNaN(rawSat))
      ? parseInt(rawSat)
      : 0;

    const rawRssi = payload.wifiRSSI ?? payload.wifiRssi;
    const wifiRSSI = (rawRssi !== null && rawRssi !== undefined && !isNaN(rawRssi))
      ? parseInt(rawRssi)
      : -50;

    // Save reading to DB
    const saved = await dbSaveReading({
      deviceId,
      temperature,
      heartRate,
      irValue,
      gpsFixed,
      latitude,
      longitude,
      satellites,
      wifiRSSI
    });

    res.status(201).json({
      success: true,
      message: 'PawGuard telemetry logged successfully',
      data: {
        id: saved.id,
        deviceId,
        serverTimestamp: saved.created_at || new Date().toISOString()
      }
    });

  } catch (err) {
    console.error('❌ Telemetry Ingestion Error:', err.message);
    res.status(500).json({
      success: false,
      error: 'Internal server error processing telemetry payload'
    });
  }
};

app.post('/api/pet-data', handleTelemetryPost);
app.post('/api/telemetry', handleTelemetryPost);

/**
 * GOAL 6 & GOAL 8: Dashboard Telemetry Fetch Endpoint
 * GET /api/pet-data?device=PAWGUARD-001
 */
app.get('/api/pet-data', async (req, res) => {
  try {
    const deviceId = (req.query.device || req.query.deviceId || 'PAWGUARD-001').trim().toUpperCase();

    const deviceObj = (await dbGetDevice(deviceId)) || {
      device_id: deviceId,
      pet_name: 'Buddy',
      breed: 'Golden Retriever',
      age: '3 Years',
      weight: '28 kg'
    };

    const latest = await dbGetLatestReading(deviceId);
    const historyRows = await dbGetHistory(deviceId, 30);

    // Calculate dynamic Device Online Status
    // Considered ONLINE if a reading was logged within the last 20 seconds
    let isOnline = false;
    let timeStr = new Date().toLocaleTimeString();

    if (latest && latest.created_at) {
      const readingTime = new Date(latest.created_at).getTime();
      const nowTime = Date.now();
      const diffSec = (nowTime - readingTime) / 1000;
      if (diffSec <= 20) {
        isOnline = true;
      }
      timeStr = new Date(latest.created_at).toLocaleTimeString();
    }

    // Format raw values safely
    const tempVal = (latest && latest.temperature !== null) ? parseFloat(latest.temperature) : null;
    const hrVal = (latest && latest.heart_rate !== null) ? parseInt(latest.heart_rate) : null;
    const latVal = (latest && latest.gps_fixed && latest.latitude !== null) ? parseFloat(latest.latitude) : null;
    const lngVal = (latest && latest.gps_fixed && latest.longitude !== null) ? parseFloat(latest.longitude) : null;
    const sats = latest ? (parseInt(latest.satellites) || 0) : 0;
    const rssiVal = latest ? (parseInt(latest.wifi_rssi) || -50) : -50;
    const isGpsFixed = latest ? (latest.gps_fixed === true) : false;

    let tempStatus = "NORMAL";
    if (tempVal !== null && tempVal > 39.2) tempStatus = "WARNING";

    let hrStatus = "NORMAL";
    if (hrVal !== null && hrVal > 130) hrStatus = "WARNING";

    let wifiSignalText = "Strong";
    if (rssiVal < -75) wifiSignalText = "Weak";
    else if (rssiVal < -65) wifiSignalText = "Medium";

    // Format historical data points for Recharts
    const historyData = historyRows.map(r => ({
      time: new Date(r.created_at).toLocaleTimeString(),
      temperature: r.temperature !== null ? parseFloat(r.temperature) : null,
      heartRate: (r.heart_rate !== null && r.heart_rate > 0) ? parseInt(r.heart_rate) : null,
      lat: (r.gps_fixed && r.latitude !== null) ? parseFloat(r.latitude) : null,
      lng: (r.gps_fixed && r.longitude !== null) ? parseFloat(r.longitude) : null
    }));

    // Generate Alert Badges
    const alerts = [];
    if (tempVal === null) {
      alerts.push({
        id: "temp-init",
        type: "normal",
        title: "🟢 Temperature Sensor Probe",
        message: "DS18B20 sensor initializing...",
        timestamp: "Just now"
      });
    } else if (tempStatus === "WARNING") {
      alerts.push({
        id: "temp-alert",
        type: "warning",
        title: "⚠️ High Body Temperature Alert",
        message: `Elevated temp detected (${tempVal} °C). Check pet activity.`,
        timestamp: "Just now"
      });
    } else {
      alerts.push({
        id: "temp-ok",
        type: "normal",
        title: "🟢 Temperature Normal",
        message: `DS18B20 sensor reading ${tempVal} °C`,
        timestamp: "Just now"
      });
    }

    if (hrVal === null) {
      alerts.push({
        id: "hr-waiting",
        type: "normal",
        title: "🟢 Heart Rate Sensor",
        message: "MAX30102 waiting for pulse signal...",
        timestamp: "Just now"
      });
    } else if (hrStatus === "WARNING") {
      alerts.push({
        id: "hr-alert",
        type: "warning",
        title: "⚠️ Elevated Heart Rate Alert",
        message: `Elevated pulse detected (${hrVal} BPM).`,
        timestamp: "Just now"
      });
    } else {
      alerts.push({
        id: "hr-ok",
        type: "normal",
        title: "🟢 Heart Rate Data Available",
        message: `MAX30102 reading nominal (${hrVal} BPM)`,
        timestamp: "Just now"
      });
    }

    if (isGpsFixed) {
      alerts.push({
        id: "gps-ok",
        type: "normal",
        title: "🟢 GPS Fixed",
        message: `NEO-6M Lock (${sats} Satellites Active)`,
        timestamp: "Just now"
      });
    } else {
      alerts.push({
        id: "gps-searching",
        type: "normal",
        title: "🟢 GPS Searching",
        message: `NEO-6M acquiring satellite lock (${sats} Satellites connected)`,
        timestamp: "Just now"
      });
    }

    if (isOnline) {
      alerts.push({
        id: "device-ok",
        type: "normal",
        title: "🟢 ESP32 Online",
        message: `ESP32 Cloud Stream Active (${rssiVal} dBm)`,
        timestamp: "Just now"
      });
    } else {
      alerts.push({
        id: "device-offline",
        type: "warning",
        title: "⚠️ ESP32 Offline",
        message: `No cloud ping from belt in last 20 seconds. Check belt power and Wi-Fi connection.`,
        timestamp: "Just now"
      });
    }

    res.json({
      deviceId,
      petName: deviceObj.pet_name || 'Buddy',
      breed: deviceObj.breed || 'Golden Retriever',
      age: deviceObj.age || '3 Years',
      weight: deviceObj.weight || '28 kg',
      temperature: tempVal,
      temperatureStatus: tempStatus,
      temperatureTrend: "DS18B20 Live Cloud Stream",
      heartRate: hrVal,
      heartRateStatus: hrStatus,
      irValue: latest ? latest.ir_value : null,
      latitude: latVal,
      longitude: lngVal,
      gpsFixed: isGpsFixed,
      gpsStatus: isGpsFixed ? "GPS FIXED" : "SEARCHING",
      satellites: sats,
      hdop: 1.2,
      wifiConnected: isOnline,
      wifiSSID: "Customer_Home_WiFi",
      wifiSignal: wifiSignalText,
      wifiRssi: rssiVal,
      deviceOnline: isOnline,
      batteryPercentage: null,
      lastUpdated: timeStr,
      alerts,
      history: historyData,
      hardware: {
        deviceModel: "PawGuard ESP32 Wearable",
        chip: "ESP32-WROOM-32",
        tempSensor: "DS18B20 Waterproof Probe",
        hrSensor: "MAX30102 Pulse Oximeter",
        gpsModule: "NEO-6M GPS Module",
        firmwareVersion: "v2.0.0-cloud"
      }
    });

  } catch (err) {
    console.error('❌ Error fetching pet data:', err.message);
    res.status(500).json({ error: 'Failed to retrieve telemetry data' });
  }
});

// GET /api/devices - List registered devices
app.get('/api/devices', async (req, res) => {
  try {
    const devices = await dbGetAllDevices();
    res.json({ success: true, count: devices.length, devices });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`\n🚀 PawGuard Cloud Telemetry Engine Online!`);
  console.log(`   Listening on: http://localhost:${PORT}`);
  console.log(`   Health Check: http://localhost:${PORT}/api/health`);
  console.log(`   Telemetry Ingestion: POST http://localhost:${PORT}/api/pet-data`);
  console.log(`   Dashboard Endpoint:  GET http://localhost:${PORT}/api/pet-data?device=PAWGUARD-001\n`);
});
