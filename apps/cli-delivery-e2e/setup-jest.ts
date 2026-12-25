// eslint-disable-next-line no-restricted-imports -- Load the project’s E2E setup.
import {
  getNextWorkspaceVersion,
  installPublishedCli,
  prepareVirtualFs,
  shootDownVirtualFs,
} from './src/utils';

export default async function setupJest(): Promise<void> {
  process.env['COMPOSE_PROJECT_NAME'] = `cli-delivery-e2e-${process.pid}`;
  process.env['CLI_E2E_PACKAGE_VERSION'] = await getNextWorkspaceVersion();

  const windowsNodeDirectory = process.env['WIN_NODE_DIR'];
  const windowsNpmCli = windowsNodeDirectory
    ? windowsNodeDirectory + String.raw`\node_modules\npm\bin\npm-cli.js`
    : undefined;

  try {
    await prepareVirtualFs();
    await installPublishedCli(windowsNpmCli);
  }
  catch (error) {
    await shootDownVirtualFs();
    throw error;
  }
}
