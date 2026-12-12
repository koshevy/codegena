import { cliTerminalExample } from './cli-terminal-example';

describe('cliTerminalExample', () => {
  it('displays the CLI greeting with its original lines and ANSI colors', async () => {
    const { createGreeting } = await import('@codegena/oas3-visitor-typescript/greeting');

    expect(cliTerminalExample.greeting).toBe(createGreeting(true));
  });
});
