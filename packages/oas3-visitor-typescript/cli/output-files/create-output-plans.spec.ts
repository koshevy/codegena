import { jsonSchemaToTypescript } from '@codegena/oas3-visitor-typescript';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';

import { createOutputPlans, type OutputPlan } from './create-output-plans';

const schemaFilePath = join(__dirname, '../__fixtures__/account.jsonc');

describe('createOutputPlans', () => {
  it('rejects an escaping file path before returning any plans', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'singleFile',
      srcFilePath: schemaFilePath,
    });
    const group = groups[0];

    if (!group) {
      throw new Error('Expected a generated group.');
    }

    const escapedGroup = {
      ...group,
      fileName: '../escape.ts',
    };

    const outputDirectory = join(tmpdir(), 'codegena-output-plan');

    expect(() => createOutputPlans(
      [group, escapedGroup],
      outputDirectory,
    )).toThrow('Generated file path escapes the output directory');
  });

  it('checks case-only collisions according to the output filesystem', async () => {
    const [group] = await jsonSchemaToTypescript({
      mode: 'singleFile',
      srcFilePath: schemaFilePath,
    });

    if (!group) {
      throw new Error('Expected a generated group.');
    }

    const directory = mkdtempSync(join(tmpdir(), 'codegena-output-plan-'));

    try {
      const numericDirectory = join(directory, '123', '456');

      mkdirSync(numericDirectory, { recursive: true });
      expectCaseCollisionBehavior(numericDirectory);
      expectCaseCollisionBehavior(numericDirectory, true);
    }
    finally {
      rmSync(directory, { recursive: true });
    }

    function expectCaseCollisionBehavior(
      outputParent: string, shouldAddLink = false,
    ): void {
      if (shouldAddLink && process.platform !== 'win32') {
        symlinkSync('missing-target', join(outputParent, 'case-sample'));
      }

      const plans = (): OutputPlan[] => createOutputPlans([
        { ...group, fileName: 'Pet.ts' },
        { ...group, fileName: 'pet.ts' },
      ], join(outputParent, 'generated'));

      const alternate = join(dirname(directory), 'C' + basename(directory).slice(1));

      if (process.platform === 'win32' || existsSync(alternate)) {
        expect(plans).toThrow('Multiple visitors generated the same file');
      }
      else {
        expect(plans()).toHaveLength(2);
      }
    }
  });

  it('rejects an output that is also a parent directory', async () => {
    const [group] = await jsonSchemaToTypescript({
      mode: 'singleFile',
      srcFilePath: schemaFilePath,
    });

    if (!group) {
      throw new Error('Expected a generated group.');
    }

    expect(() => createOutputPlans([
      { ...group, fileName: 'models/pet.ts' },
      { ...group, fileName: 'models' },
    ], tmpdir())).toThrow('Generated file path is also an output directory');
  });
});
