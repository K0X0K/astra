module.exports = {
    testEnvironment: 'jsdom',

    transform: {
        '^.+\\.[jt]sx?$': 'babel-jest'
    },

    moduleNameMapper: {
        '\\.(css)$': '<rootDir>/Documentation/Testing/styleMock.js'
    },

    globals: {
        __WIFI_ADDRESS__: '"localhost"'
    }
};