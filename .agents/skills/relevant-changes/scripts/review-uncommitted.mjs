import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';

import { isReviewableSourceFile, reviewCodeStyle } from './review-code-style.mjs';

const conflictedStatuses = new Set(['DD', 'AU', 'UD', 'UA', 'DU', 'AA', 'UU']);

function readGit(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

function readStagedSource(fileName, cwd) {
  const entry = readGit([
    '--literal-pathspecs', 'ls-files', '--stage', '--', fileName,
  ], cwd);

  return entry.startsWith('100') ? readGit(['show', ':' + fileName], cwd) : undefined;
}

function readSourceVersions(status, fileName, cwd) {
  const [index, worktree] = status;
  const path = resolve(cwd, fileName);
  const file = lstatSync(path, { throwIfNoEntry: false });
  const current = file?.isFile() ? readFileSync(path, 'utf8') : undefined;
  const label = worktree === ' ' ? 'staged' : 'working tree';
  const versions = [{ label, source: current }];

  const hasSeparateStagedVersion = 'AMT'.includes(index) && worktree !== ' '
    && !conflictedStatuses.has(status);

  if (hasSeparateStagedVersion) {
    const staged = readStagedSource(fileName, cwd);

    if (current === undefined || staged !== current) {
      versions.push({ label: 'staged', source: staged });
    }
  }

  return versions;
}

function formatFinding({ line, column, message, ruleId, severity }, fileName, label) {
  const level = severity === 2 ? 'error' : 'review';
  const location = fileName + ':' + line + ':' + column;

  return location + ' [' + label + '] ' + level + ': ' + message + ' (' + ruleId + ')';
}

const root = readGit(['rev-parse', '--show-toplevel'], process.cwd()).trimEnd();

const entries = readGit([
  '--no-optional-locks', 'status',
  '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames',
], root).split('\0').filter(Boolean);

const checkedPaths = [];
const manualReview = [];
let checkedVersions = 0;
let errors = 0;
let candidates = 0;

for (const entry of entries) {
  const status = entry.slice(0, 2);
  const fileName = entry.slice(3);

  if (!isReviewableSourceFile(fileName)) {
    manualReview.push(fileName);

    continue;
  }

  const versions = readSourceVersions(status, fileName, root);
  const checkedLabels = [];

  for (const { label, source } of versions) {
    if (source === undefined) {
      manualReview.push(fileName + ' [' + label + ']');

      continue;
    }

    const findings = reviewCodeStyle(fileName, source);

    checkedLabels.push(label);

    for (const finding of findings) {
      console.warn(formatFinding(finding, fileName, label));

      if (finding.severity === 2) {
        errors += 1;
      }
      else {
        candidates += 1;
      }
    }
  }

  if (checkedLabels.length) {
    checkedPaths.push(fileName + ' [' + checkedLabels.join(', ') + ']');
    checkedVersions += checkedLabels.length;
  }
}

const coverage = checkedVersions + ' source versions from '
  + checkedPaths.length + ' files';

const summary = errors + ' errors, ' + candidates + ' review candidates.';

console.warn('AST review checked ' + coverage + '. ' + summary);

for (const checkedPath of checkedPaths) {
  console.warn('  ' + checkedPath);
}

console.warn('Manual review only (' + manualReview.length + '):');

for (const fileName of manualReview) {
  console.warn('  ' + fileName);
}

process.exitCode = errors ? 1 : 0;
