import { convertOutput } from './convert-output';

const greetingRowCount = 12;

/**
 * The colored greeting box that every `oas3ts` command prints first.
 * It is the beginning of the captured `convert` run.
 */
export const greetingOutput = convertOutput
  .split('\n')
  .slice(0, greetingRowCount)
  .join('\n');
