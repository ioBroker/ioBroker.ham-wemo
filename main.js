'use strict';

const startHam = require('iobroker.ham');
const { common } = require('./io-package.json');

/** Attributes that the settings dialog wrote before version 4.0.0, the plugin does not know them */
const OLD_ATTRIBUTES = ['noMotionTimer', 'discovery', 'manualDevices', 'ignoredDevices', 'port', 'listen_interface'];

const adapter = startHam({ name: common.name });

// The plugin writes a warning for each unknown, empty or missing value
adapter.prependListener('ready', () => {
    for (const platform of adapter.config.wrapperConfig?.platforms ?? []) {
        OLD_ATTRIBUTES.forEach(attribute => delete platform[attribute]);
        for (const attribute of ['port', 'listen_interface']) {
            if (platform.wemoClient?.[attribute] === '') {
                delete platform.wemoClient[attribute];
            }
        }
        if (platform.wemoClient && !Object.keys(platform.wemoClient).length) {
            delete platform.wemoClient;
        }
        if (!platform.wemoOthers?.length) {
            delete platform.wemoOthers;
        }
        for (const device of platform.wemoOthers ?? []) {
            if (!device.manualIP) {
                delete device.manualIP;
            }
        }
    }
});
