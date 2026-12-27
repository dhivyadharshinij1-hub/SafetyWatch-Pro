"""
SafetyWatch Pro - Python MQTT Publisher Simulator
Run this script to simulate an active ESP32 wearable transmitting telemetry
to the SafetyWatch Pro dashboard via public MQTT broker.

Prerequisite:
    pip install paho-mqtt
Usage:
    python mock_esp32_publisher.py
"""

import time
import json
import random

try:
    import paho.mqtt.client as mqtt
except ImportError:
    print("Notice: paho-mqtt not installed. Run: pip install paho-mqtt")
    exit(1)

BROKER = "broker.emqx.io"
PORT = 1883
DEVICE_ID = "ESP32-WRK-003" # Likith C (Loading Dock)
TOPIC_TELEMETRY = f"safetywatch/{DEVICE_ID}/telemetry"
TOPIC_ALERT = f"safetywatch/{DEVICE_ID}/alert"

def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print(f"[✓] Connected to MQTT Broker: {BROKER}:{PORT}")
        print(f"[✓] Streaming simulated telemetry on: {TOPIC_TELEMETRY}")
        client.subscribe(TOPIC_ALERT)
    else:
        print(f"[✗] Failed to connect, return code {rc}")

def on_message(client, userdata, msg):
    payload = msg.payload.decode()
    print(f"\n[!] INCOMING ALERT COMMAND: {msg.topic} -> {payload}")
    print("    >>> Wearable Active Buzzer Triggered on Hardware! <<<\n")

def main():
    client = mqtt.Client(client_id=f"python_sim_{int(time.time())}")
    client.on_connect = on_connect
    client.on_message = on_message

    print("[*] Connecting to broker...")
    client.connect(BROKER, PORT, 60)
    client.loop_start()

    base_lat = 11.2739
    base_lng = 77.6082

    try:
        while True:
            # Simulate slight fluctuating gas, temperature, and GPS coordinates
            gas = round(random.uniform(0.9, 4.8), 2)
            temp = round(random.uniform(22.0, 28.5), 2)
            co = round(random.uniform(350, 480), 2)
            aqi = round(random.uniform(35, 75), 1)

            lat = base_lat + random.uniform(-0.0001, 0.0001)
            lng = base_lng + random.uniform(-0.0001, 0.0001)

            payload = {
                "deviceId": DEVICE_ID,
                "workerId": "25EIR127",
                "workerName": "Likith C",
                "gas": gas,
                "temp": temp,
                "co": co,
                "aqi": aqi,
                "lat": lat,
                "lng": lng,
                "battery": random.randint(70, 85),
                "heartRate": random.randint(70, 95)
            }

            client.publish(TOPIC_TELEMETRY, json.dumps(payload))
            print(f"[TX] Telemetry sent: Gas={gas}ppm, Temp={temp}°C, Lat={lat:.5f}, Lng={lng:.5f}")
            time.sleep(2.5)

    except KeyboardInterrupt:
        print("\nStopping simulator.")
        client.loop_stop()
        client.disconnect()

if __name__ == "__main__":
    main()
