const { readFileSync } = require('node:fs');

// Reading the SWC compilation config for the spec files
const swcJestConfig = JSON.parse(
  readFileSync(`${__dirname}/.spec.swcrc`, 'utf8'),
);

// Disable .swcrc look-up by SWC core because we're passing in swcJestConfig ourselves
swcJestConfig.swcrc = false;

const isLinuxArm64 = process.platform === 'linux' && process.arch === 'arm64';

module.exports = {
  displayName: '@codegena/oas3-typescript',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  // Limit concurrent JVMs so regex analysis can finish within its safety budget.
  ...(isLinuxArm64 && { maxWorkers: 2 }),
  transform: {
    '^.+\\.[tj]s$': ['@swc/jest', swcJestConfig],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  moduleNameMapper: {
    '^@codegena/oas3-typescript$': '<rootDir>/src/index.ts',
    '^prettier$': '<rootDir>/prettier-jest-compat.cjs',
  },
  coverageDirectory: 'test-output/jest/coverage',
};
