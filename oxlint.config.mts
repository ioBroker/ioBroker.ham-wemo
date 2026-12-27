import config from '@iobroker/ox-config';

export default {
    ...config,
    ignorePatterns: ['.dev-server/', 'admin/', 'test/', '*.config.mts'],
};
