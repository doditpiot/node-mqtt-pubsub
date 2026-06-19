const config = require('./config');
const { createClient } = require('./mqttClient');

function normalizeCommand(rawCommand) {
    const value = String(rawCommand || '').trim().toLowerCase();

    if (value === 'on' || value === 'true' || value === '1') {
        return true;
    }

    if (value === 'off' || value === 'false' || value === '0') {
        return false;
    }

    return null;
}

const ledState = normalizeCommand(process.argv[2]);

if (ledState === null) {
    console.error('Usage: node src/ledCommand.js <on|off>');
    process.exit(1);
}

const client = createClient('led-command');

client.on('connect', () => {
    const payload = ledState ? 'true' : 'false';

    client.publish(config.ledTopic, payload, { qos: 0, retain: false }, (error) => {
        if (error) {
            console.error(`[command] Publish failed: ${error.message}`);
            process.exitCode = 1;
        } else {
            console.log(`[command] ${config.ledTopic} -> ${payload}`);
        }

        client.end();
    });
});
