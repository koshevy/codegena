import { cp, rm } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

import project from '../package.json' with { type: 'json' };

const { buildDirectory, aliases } = project.nx.targets['build-alias'].options;
const packages = [
  buildDirectory,
  ...aliases.map((alias) => join(dirname(buildDirectory), basename(alias))),
];

await Promise.all(packages.map(async (directory) => {
  const destination = join(directory, 'static/playground-mf-remote');

  await rm(destination, { recursive: true, force: true });
  await cp('dist/apps/playground-mf-remote', destination, { recursive: true });
}));
