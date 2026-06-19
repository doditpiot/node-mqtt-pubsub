const config = require('./config');
const { createClient } = require('./mqttClient');

function parseLedCommand(message) {
    const rawValue = message.toString().trim().toLowerCase();

    if (rawValue === 'true' || rawValue === 'on' || rawValue === '1') {
        return true;
    }

    if (rawValue === 'false' || rawValue === 'off' || rawValue === '0') {
        return false;
    }

    try {
        const parsedValue = JSON.parse(rawValue);

        if (typeof parsedValue === 'boolean') {
            return parsedValue;
        }

        if (parsedValue && typeof parsedValue.led === 'boolean') {
            return parsedValue.led;
        }
    } catch (_) {
        // The payload is not JSON. It will be handled as an invalid command below.
    }

    return null;
}

const client = createClient('led-subscriber');

client.on('connect', () => {
    console.log(`[subscriber] Connected to ${config.brokerUrl}`);
    console.log(`[subscriber] Subscribing to topic: ${config.ledTopic}`);

    client.subscribe(config.ledTopic, { qos: 0 }, (error) => {
        if (error) {
            console.error(`[subscriber] Subscription failed: ${error.message}`);
            return;
        }

        console.log('[subscriber] Waiting for LED commands...');
    });
});

client.on('message', (topic, message) => {
    const ledEnabled = parseLedCommand(message);

    if (ledEnabled === null) {
        console.warn(`[subscriber] Ignored invalid LED command on ${topic}: ${message.toString()}`);
        return;
    }

    const state = ledEnabled ? 'ON' : 'OFF';
    console.log(`[subscriber] LED state: ${state}`);
});

function shutdown() {
    client.end(false, () => {
        console.log('[subscriber] Disconnected');
        process.exit(0);
    });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
