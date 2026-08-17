# PawGuard Remote Pet Monitoring System Architecture

```
================================================================================
                        PAWGUARD SYSTEM ARCHITECTURE
================================================================================

[ PET WEARABLE BELT ]
   ├── DS18B20 Temp Probe (GPIO 4)
   ├── MAX30102 Heart Rate Oximeter (I2C SDA 21, SCL 22)
   ├── NEO-6M GPS Module (HardwareSerial RX 16, TX 17)
   └── ESP32 Microcontroller
          │
          ▼  (1. Captive Portal Wi-Fi Provisioning on 192.168.4.1)
          │  (2. Saves Home SSID & Password in Preferences NVS)
          │
[ CUSTOMER'S HOME WI-FI / INTERNET ]
          │
          ▼  (HTTP POST JSON Telemetry payload every 3s)
          │  Endpoint: POST /api/pet-data
          │
[ CLOUD REST API BACKEND ] (Node.js / Express hosted on Render)
   ├── Input Validation & Null Safety Layer
   ├── Server Timestamp Generator
   └── Dynamic Device Online / Offline Status Calculator (20s Ping Window)
          │
          ├──► [ POSTGRESQL DATABASE ] (Neon / Supabase / Render Postgres)
          │       ├── Table: devices (device_id, pet_name, breed, owner)
          │       └── Table: sensor_readings (device_id, temperature, heart_rate, lat, lng, created_at)
          │
          └──► [ LOCAL JSON DATABASE FALLBACK ] (db_fallback.json for local dev)
          │
          ▼  (REST API GET Endpoint: /api/pet-data?device=PAWGUARD-001)
          │
[ PAWGUARD WEB DASHBOARD ] (React + Leaflet + Recharts hosted on Netlify)
          │
          ▼
[ CUSTOMER PHONE / LAPTOP ]
   └── Live Telemetry Dashboard accessible from anywhere in the world!
================================================================================
```

## Key Architectural Principles

1. **Decoupled Architecture**: The ESP32 never communicates directly with the customer's phone or private IP. All communications pass through the cloud API REST layer.
2. **Customer Wi-Fi Freedom**: The customer configures their belt once via the built-in AP mode captive portal (`PawGuard-Setup`). No Arduino code modification or hardcoded Wi-Fi passwords.
3. **Multi-Tenant Device Isolation**: Telemetry is tagged with unique Device IDs (`PAWGUARD-001`). Data for different pets is strictly isolated.
4. **Data Integrity & Real Sensor Honesty**: Sensor readings reflect physical hardware status without fallback mock data. If the heart sensor is off-skin, `heartRate` is `null` (`"Waiting for heart rate..."`). If GPS lock is searching, coordinates are `null` (`"Waiting for GPS fix..."`).
5. **Zero-Configuration Fallback**: The cloud API automatically uses local JSON database persistence if PostgreSQL is offline during development.
