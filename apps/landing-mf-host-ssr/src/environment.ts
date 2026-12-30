import { resolve } from 'node:path';

export const environment = {
  clientRoot: resolve(__dirname, '../landing-mf-host'),
  documentationRoot: resolve(__dirname, '../documentation-mf-remote/hosted'),
  hostname: process.env['HOST'] ?? '127.0.0.1',
  port: Number(process.env['PORT'] ?? 8104),
  isSafariE2E: process.env['LANDING_SAFARI_E2E'] === 'true',
  rendererPath: resolve(__dirname, '../landing-mf-host-renderer/renderer.cjs'),
};
