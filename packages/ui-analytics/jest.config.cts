module.exports = {
  displayName: '@codegena/ui-analytics',
  preset: '../../jest.preset.js',
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(?:[tj]sx?|mjs)$': ['@swc/jest', {
      jsc: {
        parser: { syntax: 'typescript', tsx: true },
        transform: { react: { runtime: 'automatic' } },
      },
    }],
  },
  transformIgnorePatterns: ['node_modules/(?!(@faker-js/faker|react-ga4)/)'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  coverageDirectory: '../../dist/coverage/packages/ui-analytics',
};
