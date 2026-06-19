# Node MQTT Pub/Sub

**Author:** HAMAILI Ahmed-IMAD

Node.js program showing a simple MQTT publish/subscribe workflow with Mosquitto.

The project contains a sensor publisher, an LED command publisher and an LED subscriber. It can be used to test MQTT topics, message routing and basic IoT communication before connecting real devices.

## What the program does

The program uses two MQTT topics:

| Topic | Direction | Purpose |
|---|---:|---|
| `sensor/esp32/a` | publisher -> broker -> consumers | Sends temperature and humidity measurements as JSON |
| `sensor/esp32/led` | command client -> broker -> subscriber | Sends LED commands as `true` or `false` |

The MQTT broker is Mosquitto. The Node.js clients connect to the broker, publish messages and subscribe to topics.

![MQTT message flow](docs/figures/mqtt-message-flow.png)

## Project structure

```txt
.
├── src/
│   ├── config.js              # Shared environment-based configuration
│   ├── mqttClient.js          # MQTT client factory
│   ├── publisher.js           # Periodic sensor message publisher
│   ├── ledSubscriber.js       # Subscriber that receives LED commands
│   └── ledCommand.js          # Small CLI tool to publish ON/OFF commands
├── mosquitto/
│   └── mosquitto.conf         # Local Mosquitto configuration
├── scripts/
│   ├── linux/
│   └── windows/
├── docs/figures/
├── docker-compose.yml
├── package.json
└── .env.example
```

## Requirements

- Node.js 18+
- npm
- Docker, only if you want to start Mosquitto locally with `docker compose`

## Quick start

Install dependencies:

```bash
npm install
```

Start Mosquitto with Docker:

```bash
docker compose up -d mosquitto
```

Start the LED subscriber in one terminal:

```bash
npm run subscriber:led
```

Start the sensor publisher in another terminal:

```bash
npm run publish:sensor
```

Send LED commands from a third terminal:

```bash
npm run led:on
npm run led:off
```

## Expected output

Publisher:

```txt
[publisher] Connected to mqtt://localhost:1883
[publisher] Publishing on topic: sensor/esp32/a
[publisher] sensor/esp32/a -> {"deviceId":"esp32-test-node","temperature":24.1,"humidity":63.2,"timestamp":"2026-06-18T20:10:00.000Z"}
```

Subscriber:

```txt
[subscriber] Connected to mqtt://localhost:1883
[subscriber] Subscribing to topic: sensor/esp32/led
[subscriber] Waiting for LED commands...
[subscriber] LED state: ON
[subscriber] LED state: OFF
```

## Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Available settings:

| Variable | Default | Description |
|---|---|---|
| `MQTT_BROKER_URL` | `mqtt://localhost:1883` | MQTT broker URL |
| `MQTT_SENSOR_TOPIC` | `sensor/esp32/a` | Topic used by the sensor publisher |
| `MQTT_LED_TOPIC` | `sensor/esp32/led` | Topic used by LED commands |
| `MQTT_CLIENT_PREFIX` | `node-mqtt-pubsub` | Prefix used for MQTT client IDs |
| `SENSOR_DEVICE_ID` | `esp32-test-node` | Device identifier inside published payloads |
| `PUBLISH_INTERVAL_MS` | `10000` | Delay between sensor messages |

## Message formats

Sensor measurement payload:

```json
{
  "deviceId": "esp32-test-node",
  "temperature": 24.1,
  "humidity": 63.2,
  "timestamp": "2026-06-18T20:10:00.000Z"
}
```

LED command payloads accepted by the subscriber:

```txt
true
false
on
off
1
0
```

The subscriber also accepts JSON commands:

```json
{
  "led": true
}
```

![MQTT topic map](docs/figures/mqtt-topic-map.png)

## Using another MQTT broker

If Mosquitto runs on another machine, update the broker URL:

```env
MQTT_BROKER_URL=mqtt://192.168.1.25:1883
```

Every publisher and subscriber must use the same broker address and the same topic names.

## Useful MQTT tests

Subscribe with Mosquitto tools:

```bash
mosquitto_sub -h localhost -p 1883 -t "sensor/esp32/a" -v
```

Publish an LED command manually:

```bash
mosquitto_pub -h localhost -p 1883 -t "sensor/esp32/led" -m "true"
```

## Scripts

Windows:

```bat
scripts\windows\start-broker.bat
scripts\windows\run-subscriber.bat
scripts\windows\run-publisher.bat
```

Linux/macOS:

```bash
./scripts/linux/start-broker.sh
./scripts/linux/run-subscriber.sh
./scripts/linux/run-publisher.sh
```

## Notes

The publisher generates sample temperature and humidity values to make the MQTT workflow testable without external hardware. The topic names and payload shape match a common ESP32 sensor setup, so the publisher can later be replaced by a real board publishing to the same broker and topic.
