const dotenv = require('dotenv');

dotenv.config();

function readNumber(name, fallback) {
    const rawValue = process.env[name];

    if (!rawValue) {
        return fallback;
    }

    const parsedValue = Number(rawValue);

    if (!Number.isFinite(parsedValue)) {
        return fallback;
    }

    return parsedValue;
}

const config = {
    brokerUrl: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',
    sensorTopic: process.env.MQTT_SENSOR_TOPIC || 'sensor/esp32/a',
    ledTopic: process.env.MQTT_LED_TOPIC || 'sensor/esp32/led',
    clientPrefix: process.env.MQTT_CLIENT_PREFIX || 'node-mqtt-pubsub',
    sensorDeviceId: process.env.SENSOR_DEVICE_ID || 'esp32-test-node',
    publishIntervalMs: readNumber('PUBLISH_INTERVAL_MS', 10000),
};

module.exports = config;
