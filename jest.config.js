// jest.config.js
export default {
    testEnvironment: "jest-environment-jsdom",
    setupFiles: ["./jest.setup.js"],
    transform: {
        "^.+\\.[tj]sx?$": "babel-jest",
    },
    moduleNameMapper: {
        "\\.(css|scss|sass|less)$": "identity-obj-proxy",
        ".*authservices/authservice$": "<rootDir>/src/test/__mocks__/authservice.js"
    }
};
