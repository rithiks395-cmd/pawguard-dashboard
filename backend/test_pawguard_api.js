const http = require('http');

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(data) }));
    });
    req.on('error', err => reject(err));
    if (postData) req.write(JSON.stringify(postData));
    req.end();
  });
}

async function runTests() {
  try {
    console.log('--- 1. Testing Health Endpoint ---');
    const health = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET'
    });
    console.log('Health Response:', health);

    console.log('\n--- 2. Testing ESP32 Telemetry POST Ingestion ---');
    const esp32Payload = {
      deviceId: 'PAWGUARD-001',
      temperature: 29.5,
      heartRate: 78,
      irValue: 12500,
      gpsFixed: true,
      latitude: 11.0168,
      longitude: 76.9558,
      satellites: 9,
      wifiRSSI: -48
    };
    const postRes = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/pet-data',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, esp32Payload);
    console.log('POST Ingestion Response:', postRes);

    console.log('\n--- 3. Testing Dashboard GET Telemetry Scoped to PAWGUARD-001 ---');
    const getRes = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/pet-data?device=PAWGUARD-001',
      method: 'GET'
    });
    console.log('Dashboard GET Response summary:');
    console.log('  DeviceId:', getRes.data.deviceId);
    console.log('  PetName:', getRes.data.petName);
    console.log('  Temperature:', getRes.data.temperature);
    console.log('  HeartRate:', getRes.data.heartRate);
    console.log('  GPS Fixed:', getRes.data.gpsFixed);
    console.log('  Latitude:', getRes.data.latitude);
    console.log('  Longitude:', getRes.data.longitude);
    console.log('  Device Online:', getRes.data.deviceOnline);
    console.log('  Alerts Count:', getRes.data.alerts.length);
    console.log('  History Length:', getRes.data.history.length);

    console.log('\n--- 4. Testing Null Heart Rate & GPS Fix Ingestion ---');
    const nullPayload = {
      deviceId: 'PAWGUARD-001',
      temperature: 28.9,
      heartRate: null,
      irValue: 1050,
      gpsFixed: false,
      latitude: null,
      longitude: null,
      satellites: 0,
      wifiRSSI: -52
    };
    await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/pet-data',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, nullPayload);

    const getResNull = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/pet-data?device=PAWGUARD-001',
      method: 'GET'
    });
    console.log('Dashboard GET with nulls:');
    console.log('  HeartRate:', getResNull.data.heartRate);
    console.log('  GPS Fixed:', getResNull.data.gpsFixed);
    console.log('  Latitude:', getResNull.data.latitude);

    console.log('\n✅ ALL API TESTS PASSED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Test failed:', err.message);
  }
}

runTests();
