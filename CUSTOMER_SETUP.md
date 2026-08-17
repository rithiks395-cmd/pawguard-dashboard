# PawGuard Wearable Belt — Customer Quick Setup Guide 🐶

Welcome to PawGuard! Follow these simple steps to set up your pet's smart wearable monitoring belt.

---

## Step 1: Power On PawGuard Belt
1. Strap the PawGuard wearable belt comfortably around your pet.
2. Turn on the power switch on the belt module.
3. The indicator LED will flash blue, indicating it is ready for Wi-Fi setup.

---

## Step 2: Connect to Wi-Fi Setup Portal
1. Open **Wi-Fi Settings** on your phone or laptop.
2. Select the Wi-Fi network named **`PawGuard-Setup-001`** (or your belt's serial number).
3. The PawGuard Wi-Fi configuration page will automatically open on your screen (or open `http://192.168.4.1` in your browser).

---

## Step 3: Configure Your Home Wi-Fi
1. Select your home Wi-Fi network name (SSID) from the list.
2. Enter your home Wi-Fi password.
3. Verify your Belt Device ID (e.g. `PAWGUARD-001`).
4. Click **"Connect PawGuard Belt"**.

---

## Step 4: Wait for Internet Connection
1. The belt will save your Wi-Fi credentials safely in its internal memory.
2. The belt will automatically restart and connect to your home Wi-Fi and internet.
3. The indicator LED will turn solid green once connected.

---

## Step 5: Open Your PawGuard Phone Dashboard
1. Open your web browser on your phone, tablet, or laptop.
2. Visit your personalized PawGuard link:
   ```
   https://pawguard.netlify.app/?device=PAWGUARD-001
   ```

---

## Step 6: See Your Pet's Live Health & GPS Data
- 🌡️ **Body Temperature**: Live DS18B20 sensor reading.
- ❤️ **Heart Rate**: Real-time MAX30102 pulse monitoring (shows *"Waiting for heart rate"* when your pet is moving or resting off-sensor).
- 📍 **GPS Location**: Live satellite coordinates mapped in real time (shows *"Waiting for GPS fix"* until outdoor satellite lock is acquired).
- 📶 **Online Status**: Real-time cloud connectivity status badge.
