const {
  cpSync, existsSync, mkdtempSync, readdirSync, readFileSync,
  renameSync, rmSync, writeFileSync,
} = require('node:fs');
const { basename, dirname, join, resolve } = require('node:path');

const readManifest = (directory) => JSON.parse(
  readFileSync(join(directory, 'package.json'), 'utf8'),
);

function rewriteReferences(directory, originalName, alias) {
  const packageReference = /(?<=['"`])(?:@[\w.~-]+\/)?[\w~-][\w.~-]*(?=['"`/])/g;

  readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(?:[cm]?[jt]sx?|md|json)$/i.test(entry.name))
    .forEach((entry) => {
      const path = join(entry.parentPath, entry.name);
      const original = readFileSync(path, 'utf8');

      if (!original.includes(originalName)) return;

      const updated = original.replaceAll(packageReference, (name) => (
        name === originalName ? alias : name
      ));

      if (updated !== original) writeFileSync(path, updated);
    });
}

function createManifest(manifest, alias) {
  const result = { ...manifest, name: alias };

  if (typeof manifest.bin === 'object' && manifest.bin) {
    result.bin = Object.fromEntries(
      Object.entries(manifest.bin).map(([name, path]) => [
        name === basename(manifest.name) ? basename(alias) : name,
        path,
      ]),
    );
  }

  return result;
}

function writeAlias(source, manifest, alias) {
  const destination = join(dirname(source), basename(alias));

  if (existsSync(destination) && readManifest(destination).name !== alias) {
    throw new Error(`Another package already uses ${destination}`);
  }

  const aliasManifest = createManifest(manifest, alias);
  const staging = mkdtempSync(join(dirname(source), '.build-alias-'));

  try {
    const manifestPath = join(source, 'package.json');

    cpSync(source, staging, {
      recursive: true,
      verbatimSymlinks: true,
      filter: (path) => path !== manifestPath,
    });
    writeFileSync(
      join(staging, 'package.json'),
      `${JSON.stringify(aliasManifest, null, 2)}\n`,
    );
    rewriteReferences(staging, manifest.name, alias);
    rmSync(destination, { recursive: true, force: true });
    renameSync(staging, destination);
  }
  finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

module.exports = async function buildAlias({ buildDirectory, aliases }, { root }) {
  const source = resolve(root, buildDirectory);
  const manifest = readManifest(source);
  const directoryNames = [basename(source), ...aliases.map((alias) => basename(alias))];

  const distinctDirectories = new Set(directoryNames);

  if (distinctDirectories.size !== directoryNames.length) {
    throw new Error('Each package build requires a distinct output directory');
  }

  aliases.forEach((alias) => writeAlias(source, manifest, alias));

  return { success: true };
};
