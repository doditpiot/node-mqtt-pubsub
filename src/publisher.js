const config = require('./config');
const { createClient } = require('./mqttClient');

function randomFloat(min, max, decimals = 1) {
    const value = Math.random() * (max - min) + min;
    return Number(value.toFixed(decimals));
}

function buildSensorMessage() {
    return {
        deviceId: config.sensorDeviceId,
        temperature: randomFloat(20, 30),
        humidity: randomFloat(50, 80),
        timestamp: new Date().toISOString(),
    };
}

const client = createClient('sensor-publisher');
let intervalId = null;

client.on('connect', () => {
    console.log(`[publisher] Connected to ${config.brokerUrl}`);
    console.log(`[publisher] Publishing on topic: ${config.sensorTopic}`);
    console.log(`[publisher] Interval: ${config.publishIntervalMs} ms`);

    intervalId = setInterval(() => {
        const message = buildSensorMessage();
        const payload = JSON.stringify(message);

        client.publish(config.sensorTopic, payload, { qos: 0, retain: false }, (error) => {
            if (error) {
                console.error(`[publisher] Publish failed: ${error.message}`);
                return;
            }

            console.log(`[publisher] ${config.sensorTopic} -> ${payload}`);
        });
    }, config.publishIntervalMs);
});

function shutdown() {
    if (intervalId) {
        clearInterval(intervalId);
    }

    client.end(false, () => {
        console.log('[publisher] Disconnected');
        process.exit(0);
    });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
