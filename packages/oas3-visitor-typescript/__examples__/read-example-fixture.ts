import { readFile } from 'node:fs/promises';

export function readExampleFixture(fixtureName: string): Promise<string> {
  const source = import.meta.resolve(`@codegena/oas3-example-specs/${fixtureName}`);

  return readFile(new URL(source), 'utf8');
}
