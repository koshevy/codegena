import { execFileSync } from 'node:child_process';

interface SimulatorListing {
  devices: Record<string, Array<{ name: string; udid: string }>>;
}

const listing = execFileSync('xcrun', [
  'simctl', 'list', 'devices', 'booted', '--json',
], { encoding: 'utf8' });
const { devices } = JSON.parse(listing) as SimulatorListing;
const simulator = Object.values(devices).flat().find(({ name }) => name === 'iPhone 17');

if (!simulator) {
  throw new Error('Boot the iPhone 17 simulator before running the Safari tests.');
}

execFileSync('defaults', [
  'write', 'com.apple.iphonesimulator', 'ConnectHardwareKeyboard', '-bool', 'NO',
]);

execFileSync('xcrun', [
  'simctl', 'spawn', simulator.udid,
  'defaults', 'write', 'com.apple.keyboard.preferences',
  'AutomaticMinimizationEnabled', '-bool', 'NO',
]);
