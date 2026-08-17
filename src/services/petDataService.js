/**
 * PawGuard IoT Telemetry Service
 * ============================================================================
 * Centralized data service layer for pet health and GPS tracking telemetry.
 * 
 * ----------------------------------------------------------------------------
 * 🔌 HOW TO CONNECT YOUR REAL ESP32 HARDWARE LATER:
 * ----------------------------------------------------------------------------
 * 1. Set `USE_REAL_ESP32 = true` below.
 * 2. Update `ESP32_API_ENDPOINT` with your ESP32 IP address (e.g. "http://192.168.1.100/api/telemetry").
 * 3. Ensure your ESP32 returns a JSON object matching the format specified in `getPetData()`.
 * 
 * Example ESP32 Arduino C++ JSON response format:
 * {
 *   "temperature": 28.75,
 *   "heartRate": 75,
 *   "latitude": 10.996017,
 *   "longitude": 76.999963,
 *   "satellites": 8,
 *   "wifiConnected": true,
 *   "deviceOnline": true,
 *   "batteryPercentage": null
 * }
 * ============================================================================
 */

// Toggle between Demo mode and Real ESP32 HTTP/WebSocket mode
const USE_REAL_ESP32 = true; 
const DEFAULT_ESP32_URL = "http://10.113.177.165/data";
const ESP32_API_ENDPOINT = import.meta.env.VITE_ESP32_API_URL || import.meta.env.VITE_API_BASE_URL || DEFAULT_ESP32_URL;
const PROXY_API_ENDPOINT = "/esp32-data"; // Vite dev proxy fallback for CORS safety

// Initial Telemetry State
let telemetryState = {
  petName: "Buddy",
  breed: "Golden Retriever",
  age: "3 Years",
  weight: "28 kg",
  temperature: null,          // Real DS18B20 temp reading e.g. 29.00
  temperatureStatus: "NORMAL",
  temperatureTrend: "DS18B20 Live",
  heartRate: null,            // Real MAX30102 BPM reading e.g. null -> "Waiting..."
  heartRateStatus: "NORMAL",
  irValue: null,              // Real IR sensor reading e.g. 1077
  latitude: null,             // Real GPS Latitude (null -> "Waiting for GPS...")
  longitude: null,            // Real GPS Longitude (null -> "Waiting for GPS...")
  gpsFixed: false,
  gpsStatus: "SEARCHING",     // "GPS FIXED" | "SEARCHING"
  satellites: 0,              // Number of connected satellites
  hdop: 1.2,                  // Horizontal Dilution of Precision
  wifiConnected: true,        // Wi-Fi Status
  wifiSSID: "RITHIK",
  wifiSignal: "Strong",       // "Strong" | "Medium" | "Weak"
  wifiRssi: -50,              // dBm
  deviceOnline: true,         // Device online indicator
  batteryPercentage: null,    // Explicitly null until ADC voltage monitoring circuit is attached
  lastUpdated: new Date().toLocaleTimeString(),
  alerts: [],
  hardware: {
    deviceModel: "PawGuard ESP32 Wearable",
    chip: "ESP32-WROOM-32",
    tempSensor: "DS18B20 Waterproof Probe",
    hrSensor: "MAX30102 Pulse Oximeter",
    gpsModule: "NEO-6M GPS Module",
    firmwareVersion: "v1.4.2-release"
  }
};

// History storage for charts
let telemetryHistory = [];

/**
 * Returns immediate synchronous initial state for instant component mount
 */
export function getInitialPetData() {
  return {
    ...telemetryState,
    history: [...telemetryHistory]
  };
}

/**
 * Fetch the latest pet telemetry snapshot.
 * In ESP32 Mode: Fetches real JSON telemetry from ESP32 REST Endpoint (http://10.113.177.165/data).
 */
export async function getPetData() {
  if (USE_REAL_ESP32) {
    try {
      let response;
      try {
        // Try direct fetch call
        response = await fetch(ESP32_API_ENDPOINT, { cache: "no-store" });
      } catch (directErr) {
        // Fallback to Vite dev server proxy to avoid any potential CORS issues
        response = await fetch(PROXY_API_ENDPOINT, { cache: "no-store" });
      }

      if (!response || !response.ok) {
        throw new Error(`ESP32 endpoint status ${response?.status || 'Network Error'}`);
      }

      const esp32Data = await response.json();
      const timeStr = new Date().toLocaleTimeString();

      // Extract and map ESP32 real JSON fields safely
      const rawTemp = esp32Data.temperature;
      const tempVal = (rawTemp !== null && rawTemp !== undefined) ? parseFloat(rawTemp) : null;

      const rawHr = esp32Data.heartRate;
      const hrVal = (rawHr !== null && rawHr !== undefined) ? Math.round(rawHr) : null;

      const rawLat = esp32Data.latitude;
      const latVal = (rawLat !== null && rawLat !== undefined) ? parseFloat(rawLat) : null;

      const rawLng = esp32Data.longitude;
      const lngVal = (rawLng !== null && rawLng !== undefined) ? parseFloat(rawLng) : null;

      const sats = (esp32Data.satellites !== null && esp32Data.satellites !== undefined) ? parseInt(esp32Data.satellites) : 0;
      const isGpsFixed = esp32Data.gpsFixed === true;
      const isWifiConn = esp32Data.wifiConnected !== false;
      const rssiVal = (esp32Data.wifiRSSI !== undefined && esp32Data.wifiRSSI !== null) 
        ? esp32Data.wifiRSSI 
        : (esp32Data.wifiRssi ?? -50);
      const isOnline = esp32Data.deviceOnline !== false;

      // Status logic
      let tempStatus = "NORMAL";
      if (tempVal !== null && tempVal > 39.2) tempStatus = "WARNING";

      let hrStatus = "NORMAL";
      if (hrVal !== null && hrVal > 130) hrStatus = "WARNING";

      let wifiSignalText = "Strong";
      if (rssiVal < -75) wifiSignalText = "Weak";
      else if (rssiVal < -65) wifiSignalText = "Medium";

      // Update current telemetry state
      telemetryState = {
        ...telemetryState,
        temperature: tempVal,
        temperatureStatus: tempStatus,
        heartRate: hrVal,
        heartRateStatus: hrStatus,
        irValue: esp32Data.irValue ?? null,
        latitude: latVal,
        longitude: lngVal,
        gpsFixed: isGpsFixed,
        gpsStatus: isGpsFixed ? "GPS FIXED" : "SEARCHING",
        satellites: sats,
        wifiConnected: isWifiConn,
        wifiSignal: wifiSignalText,
        wifiRssi: rssiVal,
        deviceOnline: isOnline,
        lastUpdated: timeStr
      };

      // Append real telemetry point to live history buffer
      // - Temperature: stored if valid reading
      // - Heart Rate: stored ONLY if valid BPM (> 0), else stored as null
      // - GPS: stored ONLY if gpsFixed === true, else stored as null
      const validHrPoint = (hrVal !== null && hrVal !== undefined && hrVal > 0) ? hrVal : null;
      const validLatPoint = (isGpsFixed && latVal !== null && latVal !== undefined) ? latVal : null;
      const validLngPoint = (isGpsFixed && lngVal !== null && lngVal !== undefined) ? lngVal : null;

      const newHistoryItem = {
        time: timeStr,
        temperature: tempVal,
        heartRate: validHrPoint,
        lat: validLatPoint,
        lng: validLngPoint
      };

      telemetryHistory.push(newHistoryItem);
      if (telemetryHistory.length > 30) {
        telemetryHistory.shift();
      }

      // Sync active alert badges
      updateAlerts(tempStatus, hrStatus);

      return {
        ...telemetryState,
        history: [...telemetryHistory]
      };
    } catch (err) {
      console.warn("⚠️ PawGuard ESP32 Connection Error:", err.message);
      const timeStr = new Date().toLocaleTimeString();
      
      // Graceful error handling: show ESP32 Offline while keeping last readings
      telemetryState.deviceOnline = false;
      telemetryState.wifiConnected = false;
      telemetryState.lastUpdated = timeStr;

      updateAlerts(telemetryState.temperatureStatus, telemetryState.heartRateStatus);

      return {
        ...telemetryState,
        history: [...telemetryHistory]
      };
    }
  }

  return {
    ...telemetryState,
    history: [...telemetryHistory]
  };
}

/**
 * Updates active alerts list based on current health status
 */
function updateAlerts(tempStatus, hrStatus) {
  const alerts = [];

  // 1. Temperature Alert
  if (telemetryState.temperature === null) {
    alerts.push({
      id: "temp-ok",
      type: "normal",
      title: "🟢 Temperature Sensor Probe",
      message: "DS18B20 sensor initialising...",
      timestamp: "Just now"
    });
  } else if (tempStatus === "WARNING") {
    alerts.push({
      id: "temp-alert",
      type: "warning",
      title: "⚠️ High Body Temperature Alert",
      message: `DS18B20 detected elevated temp (${telemetryState.temperature} °C). Check pet activity.`,
      timestamp: "Just now"
    });
  } else {
    alerts.push({
      id: "temp-ok",
      type: "normal",
      title: "🟢 Temperature Normal",
      message: `DS18B20 sensor reading ${telemetryState.temperature} °C`,
      timestamp: "Just now"
    });
  }

  // 2. Heart Rate Alert
  if (telemetryState.heartRate === null) {
    alerts.push({
      id: "hr-ok",
      type: "normal",
      title: "🟢 Heart Rate Sensor",
      message: "MAX30102 waiting for pulse signal (Place finger/sensor)...",
      timestamp: "Just now"
    });
  } else if (hrStatus === "WARNING") {
    alerts.push({
      id: "hr-alert",
      type: "warning",
      title: "⚠️ Elevated Heart Rate Alert",
      message: `MAX30102 detected elevated pulse (${telemetryState.heartRate} BPM).`,
      timestamp: "Just now"
    });
  } else {
    alerts.push({
      id: "hr-ok",
      type: "normal",
      title: "🟢 Heart Rate Data Available",
      message: `MAX30102 reading nominal (${telemetryState.heartRate} BPM)`,
      timestamp: "Just now"
    });
  }

  // 3. GPS Alert
  if (telemetryState.gpsFixed) {
    alerts.push({
      id: "gps-ok",
      type: "normal",
      title: "🟢 GPS Fixed",
      message: `NEO-6M Lock (${telemetryState.satellites} Satellites Active)`,
      timestamp: "Just now"
    });
  } else {
    alerts.push({
      id: "gps-searching",
      type: "normal",
      title: "🟢 GPS Searching",
      message: `NEO-6M acquiring satellite lock (${telemetryState.satellites} Satellites connected)`,
      timestamp: "Just now"
    });
  }

  // 4. Wi-Fi & ESP32 Alert
  if (telemetryState.deviceOnline) {
    alerts.push({
      id: "device-ok",
      type: "normal",
      title: "🟢 ESP32 Online",
      message: `ESP32 Wi-Fi connected (${telemetryState.wifiRssi} dBm)`,
      timestamp: "Just now"
    });
  } else {
    alerts.push({
      id: "device-offline",
      type: "warning",
      title: "⚠️ ESP32 Offline",
      message: `Unable to reach ${ESP32_API_ENDPOINT}. Check ESP32 power, Wi-Fi network connection, or Netlify environment variables.`,
      timestamp: "Just now"
    });
  }

  telemetryState.alerts = alerts;
}

/**
 * Real-time subscription hook for React components.
 * Calls `callback(data)` at the specified interval (default 2500ms).
 */
export function subscribeToPetData(callback, intervalMs = 2500) {
  // Push initial snapshot immediately
  getPetData().then(callback);

  const intervalId = setInterval(async () => {
    const data = await getPetData();
    callback(data);
  }, intervalMs);

  // Return unsubscribe function
  return () => clearInterval(intervalId);
}

/**
 * Helper to build Google Maps direct dynamic link from latitude/longitude
 */
export function getGoogleMapsUrl(lat, lng) {
  const safeLat = lat || 10.996017;
  const safeLng = lng || 76.999963;
  return `https://www.google.com/maps/search/?api=1&query=${safeLat},${safeLng}`;
}
