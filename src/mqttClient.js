const mqtt = require('mqtt');
const config = require('./config');

function createClient(role) {
    const clientId = `${config.clientPrefix}-${role}-${Date.now()}`;

    const client = mqtt.connect(config.brokerUrl, {
        clientId,
        clean: true,
        reconnectPeriod: 2000,
        connectTimeout: 5000,
    });

    client.on('reconnect', () => {
        console.log(`[mqtt] Reconnecting to ${config.brokerUrl}...`);
    });

    client.on('error', (error) => {
        console.error(`[mqtt] ${error.message}`);
    });

    return client;
}

module.exports = {
    createClient,
};
