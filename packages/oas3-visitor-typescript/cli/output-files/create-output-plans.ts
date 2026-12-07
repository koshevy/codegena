import type { jsonSchemaToTypescript } from '@codegena/oas3-visitor-typescript';
import { lstatSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

type GeneratedGroups = Awaited<ReturnType<typeof jsonSchemaToTypescript>>;

export interface OutputPlan {
  group: GeneratedGroups[number];
  outputPath: string;
}

function mapGroupToOutputPlan(
  group: GeneratedGroups[number],
  outputDirectoryPath: string,
): OutputPlan {
  const outputPath = resolve(outputDirectoryPath, group.fileName);
  const relativePath = relative(outputDirectoryPath, outputPath);
  const escapesOutputDirectory = relativePath === '..'
    || relativePath.startsWith(`..${sep}`)
    || isAbsolute(relativePath);

  if (!relativePath || escapesOutputDirectory) {
    throw new Error(
      `Generated file path escapes the output directory: ${outputPath}`,
    );
  }

  return { group, outputPath };
}

function isCaseInsensitive(outputDirectory: string): boolean {
  if (process.platform === 'win32') {
    return true;
  }

  let directory = outputDirectory;

  while (!statSync(directory, { throwIfNoEntry: false })) {
    directory = dirname(directory);
  }

  let actualPath = realpathSync(directory);
  const { dev } = statSync(actualPath);
  let isSameVolume = true;

  while (isSameVolume) {
    const parent = dirname(actualPath);

    isSameVolume = parent !== actualPath && statSync(parent).dev === dev;

    if (isSameVolume && /[a-z]/i.test(basename(actualPath))) {
      return hasMatchingCaseVariant(actualPath);
    }

    // A volume root or numeric directory needs a sample from inside it.
    const entry = readdirSync(actualPath).find((name) => /[a-z]/i.test(name));

    if (entry) {
      return hasMatchingCaseVariant(join(actualPath, entry));
    }

    actualPath = parent;
  }

  return false;
}

function hasMatchingCaseVariant(actualPath: string): boolean {
  const name = basename(actualPath);
  const alternateName = name.replace(/[a-z]/i, (letter) => (
    letter === letter.toLowerCase() ? letter.toUpperCase() : letter.toLowerCase()
  ));

  if (alternateName === name) {
    return false;
  }

  const actual = lstatSync(actualPath);

  const alternate = lstatSync(join(dirname(actualPath), alternateName), {
    throwIfNoEntry: false,
  });

  return alternate?.dev === actual.dev && alternate.ino === actual.ino;
}

export function createOutputPlans(
  groups: GeneratedGroups,
  outputDirectory: string,
): OutputPlan[] {
  const outputDirectoryPath = resolve(outputDirectory);
  const shouldFoldCase = isCaseInsensitive(outputDirectoryPath);
  const outputPathKey = (path: string): string => (
    shouldFoldCase ? path.toLowerCase() : path
  );

  const outputDirectoryKey = outputPathKey(outputDirectoryPath);
  const plans = groups.map((group) => mapGroupToOutputPlan(group, outputDirectoryPath));
  const outputPaths = new Set<string>();

  plans.forEach(({ outputPath }) => {
    const key = outputPathKey(outputPath);

    if (outputPaths.has(key)) {
      throw new Error(`Multiple visitors generated the same file: ${outputPath}`);
    }

    outputPaths.add(key);
  });

  outputPaths.forEach((outputPath) => {
    let directory = dirname(outputPath);

    while (directory !== outputDirectoryKey) {
      if (outputPaths.has(directory)) {
        throw new Error(`Generated file path is also an output directory: ${directory}`);
      }

      directory = dirname(directory);
    }
  });

  return plans;
}
