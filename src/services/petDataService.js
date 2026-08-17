/**
 * PawGuard IoT Telemetry Service — Production Cloud API Integration
 * ============================================================================
 * Centralized data service layer for pet health and GPS tracking telemetry.
 * Connects PawGuard Dashboard to PawGuard Cloud REST API backend.
 * 
 * ----------------------------------------------------------------------------
 * 🔌 CUSTOMER DEVICE IDENTIFICATION & ASSOCIATION:
 * ----------------------------------------------------------------------------
 * Customer opens dashboard URL with `?device=PAWGUARD-001`.
 * The service fetches ONLY the specified device data from the Cloud Backend API.
 * ============================================================================
 */

// Production Cloud API Base Endpoint Configuration
const DEFAULT_CLOUD_API = "http://localhost:5000/api";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || DEFAULT_CLOUD_API;

/**
 * Extract active Device ID from URL parameters (?device=PAWGUARD-001) or localStorage
 */
export function getActiveDeviceId() {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const paramDevice = searchParams.get('device') || searchParams.get('deviceId');
    if (paramDevice) {
      const cleanId = paramDevice.trim().toUpperCase();
      localStorage.setItem('pawguard_active_device', cleanId);
      return cleanId;
    }
  } catch (e) {
    // Ignore URL parse errors in SSR environments
  }
  return localStorage.getItem('pawguard_active_device') || 'PAWGUARD-001';
}

/**
 * Save active Device ID selection to localStorage
 */
export function setActiveDeviceId(deviceId) {
  if (deviceId) {
    localStorage.setItem('pawguard_active_device', deviceId.trim().toUpperCase());
  }
}

// Initial Telemetry State
let telemetryState = {
  deviceId: getActiveDeviceId(),
  petName: "Buddy",
  breed: "Golden Retriever",
  age: "3 Years",
  weight: "28 kg",
  temperature: null,          // Real DS18B20 temp reading e.g. 29.00 °C
  temperatureStatus: "NORMAL",
  temperatureTrend: "DS18B20 Live Cloud Stream",
  heartRate: null,            // Real MAX30102 BPM (null -> "Waiting for heart rate...")
  heartRateStatus: "NORMAL",
  irValue: null,              // Real IR sensor reading
  latitude: null,             // Real GPS Latitude (null -> "Waiting for GPS...")
  longitude: null,            // Real GPS Longitude (null -> "Waiting for GPS...")
  gpsFixed: false,
  gpsStatus: "SEARCHING",     // "GPS FIXED" | "SEARCHING"
  satellites: 0,              // Number of connected satellites
  hdop: 1.2,
  wifiConnected: true,
  wifiSSID: "PawGuard_Home",
  wifiSignal: "Strong",
  wifiRssi: -50,
  deviceOnline: true,
  batteryPercentage: null,    // Explicitly null until battery circuit attached
  lastUpdated: new Date().toLocaleTimeString(),
  alerts: [],
  hardware: {
    deviceModel: "PawGuard ESP32 Wearable Belt",
    chip: "ESP32-WROOM-32",
    tempSensor: "DS18B20 Waterproof Probe",
    hrSensor: "MAX30102 Pulse Oximeter",
    gpsModule: "NEO-6M GPS Module",
    firmwareVersion: "v2.0.0-cloud"
  }
};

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
 * Fetch the latest pet telemetry snapshot from PawGuard Cloud REST API.
 */
export async function getPetData(targetDeviceId = null) {
  const deviceId = targetDeviceId || getActiveDeviceId();

  try {
    // Construct Cloud Endpoint URL
    const targetUrl = `${API_BASE_URL.replace(/\/$/, '')}/pet-data?device=${encodeURIComponent(deviceId)}`;
    
    const response = await fetch(targetUrl, {
      cache: "no-store",
      headers: { "Accept": "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Cloud API Status ${response.status}`);
    }

    const data = await response.json();
    const timeStr = new Date().toLocaleTimeString();

    // Map Cloud JSON fields safely
    const rawTemp = data.temperature;
    const tempVal = (rawTemp !== null && rawTemp !== undefined) ? parseFloat(rawTemp) : null;

    const rawHr = data.heartRate;
    const hrVal = (rawHr !== null && rawHr !== undefined && Number(rawHr) > 0) ? Math.round(rawHr) : null;

    const rawLat = data.latitude;
    const latVal = (rawLat !== null && rawLat !== undefined) ? parseFloat(rawLat) : null;

    const rawLng = data.longitude;
    const lngVal = (rawLng !== null && rawLng !== undefined) ? parseFloat(rawLng) : null;

    const sats = (data.satellites !== null && data.satellites !== undefined) ? parseInt(data.satellites) : 0;
    const isGpsFixed = data.gpsFixed === true;
    const isOnline = data.deviceOnline !== false;
    const rssiVal = (data.wifiRssi !== undefined && data.wifiRssi !== null) ? data.wifiRssi : (data.wifiRSSI ?? -50);

    let wifiSignalText = "Strong";
    if (rssiVal < -75) wifiSignalText = "Weak";
    else if (rssiVal < -65) wifiSignalText = "Medium";

    // Update Telemetry State
    telemetryState = {
      ...telemetryState,
      deviceId: data.deviceId || deviceId,
      petName: data.petName || "Buddy",
      breed: data.breed || "Golden Retriever",
      age: data.age || "3 Years",
      weight: data.weight || "28 kg",
      temperature: tempVal,
      temperatureStatus: data.temperatureStatus || "NORMAL",
      temperatureTrend: data.temperatureTrend || "DS18B20 Live Cloud Stream",
      heartRate: hrVal,
      heartRateStatus: data.heartRateStatus || "NORMAL",
      irValue: data.irValue ?? null,
      latitude: latVal,
      longitude: lngVal,
      gpsFixed: isGpsFixed,
      gpsStatus: isGpsFixed ? "GPS FIXED" : "SEARCHING",
      satellites: sats,
      wifiConnected: isOnline,
      wifiSignal: wifiSignalText,
      wifiRssi: rssiVal,
      deviceOnline: isOnline,
      lastUpdated: data.lastUpdated || timeStr,
      alerts: data.alerts || [],
      hardware: data.hardware || telemetryState.hardware
    };

    // Extract History points if provided by cloud backend
    if (Array.isArray(data.history) && data.history.length > 0) {
      telemetryHistory = data.history;
    } else {
      // Append current point locally
      const validHrPoint = (hrVal !== null && hrVal > 0) ? hrVal : null;
      const validLatPoint = (isGpsFixed && latVal !== null) ? latVal : null;
      const validLngPoint = (isGpsFixed && lngVal !== null) ? lngVal : null;

      telemetryHistory.push({
        time: timeStr,
        temperature: tempVal,
        heartRate: validHrPoint,
        lat: validLatPoint,
        lng: validLngPoint
      });
      if (telemetryHistory.length > 30) telemetryHistory.shift();
    }

    return {
      ...telemetryState,
      history: [...telemetryHistory]
    };

  } catch (err) {
    console.warn(`⚠️ PawGuard Cloud API Sync (${deviceId}):`, err.message);
    const timeStr = new Date().toLocaleTimeString();

    // Gracefully update state to indicate device offline without throwing uncaught errors
    telemetryState.deviceOnline = false;
    telemetryState.wifiConnected = false;
    telemetryState.lastUpdated = timeStr;

    return {
      ...telemetryState,
      history: [...telemetryHistory]
    };
  }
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

  return () => clearInterval(intervalId);
}

/**
 * Helper to build Google Maps direct link from latitude/longitude
 */
export function getGoogleMapsUrl(lat, lng) {
  if (lat !== null && lat !== undefined && lng !== null && lng !== undefined) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return "https://www.google.com/maps";
}
