# SafetyWatch Pro - Industrial IoT Worker Safety Dashboard
**IoT-Based Smart Wearable System for Industrial Worker Safety**  
*Kongu Engineering College - Department of Electronics and Instrumentation Engineering*

---

## 📌 Project Overview / திட்ட அறிமுகம்
இந்த Dashboard உங்கள் கல்லூரியின் Presentation-ல் உள்ள **SafetyWatch Pro** மாடலை அப்படியே அடிப்படையாகக் கொண்டு முழுமையாக உருவாக்கப்பட்டுள்ளது:
- **Slide 8:** SafetyWatch Pro Live Dashboard (Safety Score, Safe Zones, Active Alerts, Live Sensor Cards, Facility Zones, Workers Overview, Recent Alerts)
- **Slide 9:** Live GPS Tracking & Danger Geofencing Map (Leaflet.js)
- **Slide 10:** Worker & Wearable Device Management (RFID Reader Integration & MQTT Setup)
- **Slide 7:** ESP32 Microcontroller + MQ-2 + MQ-135 + DHT-22 + NEO-6M GPS + RC522 RFID + SSD1306 OLED + Buzzer Integration

---

## 🚀 How to Run the Dashboard / Dashboard-ஐ எப்படி இயக்குவது?

### முறை 1 (மிக எளிய வழி - Direct Browser Open):
1. இந்த Folder-ல் உள்ள `index.html` ஃபைலை **Double Click** செய்து Chrome / Edge Browser-ல் திறக்கவும்.
2. எந்தவித Installation-ம் தேவையின்றி Dashboard உடனடியாக இயங்கும்!

### முறை 2 (Node.js Server):
டெர்மினலில் (PowerShell / Command Prompt):
```bash
node server.js
```
உடனே உலாவியில் **`http://localhost:3000`** முகவரியைத் திறந்து பார்க்கவும்.

### முறை 3 (Python Server):
```bash
python -m http.server 3000
```
உலாவியில் **`http://localhost:3000`** முகவரியைத் திறந்து பார்க்கவும்.

---

## 🌟 Dashboard Features & Controls

| Tab / Component | விவரம் |
| :--- | :--- |
| **Dashboard Tab** | 6 சென்சார் அளவீடுகள் (CO, Temperature, AQI, Noise, Radiation, Gas Leak), Safety Score, Facility Zones, Real-time Chart.js வரைபடம் |
| **Map Tab** | Leaflet Interactive Map-ல் தொழிலாளர்களின் நேரடி GPS இருப்பிடம், விபத்து அபாய மண்டலங்கள் (Geofence Circles) |
| **Workers Tab** | அணி உறுப்பினர்கள் (Dhivya Dharshini J, Devika B, Likith C, Jagatheeshvar S) மற்றும் புதிய பணியாளர்களைச் சேர்த்தல், RFID UID விவரங்கள் |
| **Simulation Lab** | Hardware இல்லாமலேயே **Gas Leak Hazard**, **Overheat Spike**, **Worker Fall/SOS** போன்றவற்றை பரிசோதிக்கலாம் |
| **Audio Siren** | Browser-லேயே ஒலிக்கும் ரியல் Buzzer அலாரம் (Web Audio API) |
| **MQTT Client** | `wss://broker.emqx.io:8084/mqtt` மூலம் நேரடி ESP32 Data பரிமாற்றம் |

---

## 🔌 Hardware Circuit Connections (ESP32 Pinout)

`esp32_firmware/esp32_safety_wearable.ino` ஃபைலில் முழு Arduino Code கொடுக்கப்பட்டுள்ளது:

| Component | ESP32 Pin | Function |
| :--- | :--- | :--- |
| **MQ-2 Gas Sensor** | `GPIO 34` (ADC1) | தீப்பற்றும் வாயு மற்றும் புகை கண்டறிதல் |
| **MQ-135 Air Quality** | `GPIO 35` (ADC1) | நச்சு வாயுக்கள் & CO2 கண்டறிதல் |
| **DHT-22 / DHT-11** | `GPIO 4` | வெப்பநிலை மற்றும் ஈரப்பதம் |
| **Active Buzzer & LED** | `GPIO 2` | எச்சரிக்கை ஒலி மற்றும் விளக்கு |
| **NEO-6M GPS (TX)** | `GPIO 16` (RX2) | GPS அட்சரேகை/தீர்க்கரேகை |
| **NEO-6M GPS (RX)** | `GPIO 17` (TX2) | GPS Serial Communication |
| **RC522 RFID (SDA/SS)** | `GPIO 5` | SPI Chip Select |
| **RC522 RFID (SCK/MOSI/MISO)** | `GPIO 18 / 23 / 19` | SPI Bus |
| **0.96" OLED (SDA, SCL)** | `GPIO 21, GPIO 22` | I2C Display |

---

## 🧪 Testing with Python MQTT Simulator
Hardware இல்லாத நேரத்திலும் நேரடி MQTT ஸ்ட்ரீமிங்கை சோதிக்க:
```bash
pip install paho-mqtt
python mock_esp32_publisher.py
```
இது EMQX Broker வழியாக நேரடி சென்சார் தரவை Dashboard-க்கு அனுப்பும்!

---

## 👥 Project Team Credits
- **College:** Kongu Engineering College (Estd : 1984), Perundurai
- **Department:** Electronics and Instrumentation Engineering
- **Mentor:** Ms. S. Anitha
- **Team Members:**
  - **Devika B** - 25EIR009
  - **Dhivya Dharshini J** - 25EIR017
  - **Likith C** - 25EIR127
  - **Jagatheeshvar S** - 23EIR042
