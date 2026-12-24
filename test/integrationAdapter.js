'use strict';

const assert = require('node:assert');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { tests } = require('@iobroker/testing');

/** Settings that the dialog of version 3 saved */
const OLD_PLATFORM = {
    platform: 'Wemo',
    name: 'WeMo Platform',
    noMotionTimer: '60',
    discovery: true,
    manualDevices: ['192.168.1.2'],
    ignoredDevices: [],
    wemoClient: { port: '', listen_interface: '' },
};

async function startPlugin(harness) {
    await harness.startAdapterAndWait();
    for (let i = 0; i < 80 && !harness.hasLog(/\[WeMo Platform].*setup complete/i); i++) {
        await delay(250);
    }
    assert.ok(harness.hasLog(/\[WeMo Platform].*setup complete/i), 'The plugin was not started');
    assert.deepStrictEqual(
        [...harness.getLogs('warn'), ...harness.getLogs('error')]
            .map(({ message }) => message)
            // not all warnings, because some depend on the network of the computer
            .filter(message => /\[WeMo Platform] Config/.test(message)),
        [],
    );
    assert.ok(harness.isAdapterRunning());
}

tests.integration(path.join(__dirname, '..'), {
    defineAdditionalTests({ suite }) {
        suite('Default settings', getHarness => {
            it('Starts the plugin without warnings about the settings', async function () {
                this.timeout(60000);
                await startPlugin(getHarness());
            });
        });

        suite('Settings of version 3', getHarness => {
            it('Starts the plugin without warnings about the settings', async function () {
                this.timeout(60000);
                const harness = getHarness();
                await harness.changeAdapterConfig('ham-wemo', {
                    native: { wrapperConfig: { accessories: [], platforms: [OLD_PLATFORM] } },
                });
                await startPlugin(harness);
            });
        });
    },
});
