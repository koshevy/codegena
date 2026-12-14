/**
 * What `oas3ts graph --format=web` prints once the local Playground is up.
 * The port is 5338 unless `--port` sets another one.
 */
export const webModeOutput = [
  'Preparing the graph for oas3-onepassword-connect.json…',
  '',
  'oas3ts Playground  v3.0.0',
  'Your graph is ready. Opening it in your default browser…',
  'http://127.0.0.1:5338',
  '',
  'Press Ctrl+C to stop the local server.',
].join('\n');
