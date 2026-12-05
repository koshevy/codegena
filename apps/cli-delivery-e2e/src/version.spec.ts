import { cliConsumer, runWorkspaceCommand } from './utils';

describe('PUB-03 --version', () => {
  it.each(['oas3ts', 'oas3-visitor-typescript', 'oapi3ts'])(
    '%s prints only the installed package version',
    async (executable) => {
      const version = await runWorkspaceCommand('node', [
        '-p', 'require("@codegena/oas3-visitor-typescript/package.json").version',
      ], cliConsumer);

      const { stdout, stderr } = await runWorkspaceCommand('npx', [
        '--offline', '--', executable, '--version',
      ], cliConsumer);

      expect(stdout).toBe(version.stdout);
      expect(stderr).toBe('');
    },
  );
});
