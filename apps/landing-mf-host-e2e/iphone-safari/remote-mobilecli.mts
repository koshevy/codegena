#!/usr/bin/env node
interface MobilecliResponse {
  error?: { message: string };
  result?: unknown;
}

async function request(
  url: string,
  method: string,
  params: Record<string, string>,
): Promise<unknown> {
  const response = await fetch(url, {
    body: JSON.stringify({ id: 1, jsonrpc: '2.0', method, params }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
    signal: AbortSignal.timeout(5000),
  });
  const payload: MobilecliResponse = await response.json();

  if (!response.ok || payload.error) {
    const message = payload.error?.message
      ?? `Mobilecli responded with ${response.status}.`;

    throw new Error(message);
  }

  return payload.result;
}

async function run(): Promise<unknown> {
  const endpoint = process.env['MOBILECLI_RPC_URL'];
  const [command, operation, flag, deviceId] = process.argv.slice(2);

  if (!endpoint) {
    throw new Error('Use the Docker iPhone Safari target to connect to Mobilecli.');
  }

  if (command === 'devices') {
    return request(endpoint, 'devices.list', {});
  }

  if (command !== 'agent' || operation !== 'status' || flag !== '--device' || !deviceId) {
    throw new Error('The remote adapter supports device discovery and agent status.');
  }

  // Check the agent already installed on the Mac simulator.
  const apps = await request(endpoint, 'device.apps.list', { deviceId });
  const agent = Array.isArray(apps) && apps.find((app: { packageName?: string }) => (
    app.packageName === 'com.mobilenext.devicekit-iosUITests.xctrunner'
  ));

  if (!agent) {
    throw new Error(`Install the Mobilecli agent on simulator ${deviceId} from the Mac.`);
  }

  return { agent };
}

void run().then((data) => process.stdout.write(JSON.stringify({ data, status: 'ok' })));
