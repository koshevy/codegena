const {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync,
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

      if (!original.includes(originalName)) {
        return;
      }

      const updated = original.replaceAll(packageReference, (name) => (
        name === originalName ? alias : name
      ));

      if (updated !== original) {
        writeFileSync(path, updated);
      }
    });
}

function createManifest(manifest, { name, isLocal, publishTag }) {
  const result = {
    ...manifest,
    name,
    ...(isLocal && { private: true }),
  };

  if (publishTag) {
    result.publishConfig = { ...manifest.publishConfig, tag: publishTag };
  }

  if (typeof manifest.bin === 'object' && manifest.bin) {
    result.bin = Object.fromEntries(
      Object.entries(manifest.bin).map(([binName, path]) => [
        binName === basename(manifest.name) ? basename(name) : binName,
        path,
      ]),
    );
  }

  return result;
}

function writeAlias(source, manifest, alias) {
  const { destination, name } = alias;

  if (existsSync(destination) && readManifest(destination).name !== name) {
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
    rewriteReferences(staging, manifest.name, name);

    mkdirSync(dirname(destination), { recursive: true });
    rmSync(destination, { recursive: true, force: true });
    renameSync(staging, destination);
  }
  finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

module.exports = async function buildAlias(
  {
    buildDirectory,
    aliases = [],
    localAliases = [],
    publishTags = {},
  }, { root },
) {
  const source = resolve(root, buildDirectory);
  const buildRoot = dirname(source);
  const manifest = readManifest(source);

  const aliasBuilds = [
    ...aliases.map((name) => ({
      name,
      destination: join(buildRoot, basename(name)),
      publishTag: publishTags[name],
    })),
    ...localAliases.map((name) => ({
      name,
      destination: join(buildRoot, name),
      isLocal: true,
    })),
  ];

  const directories = [source, ...aliasBuilds.map(({ destination }) => destination)];

  const distinctDirectories = new Set(directories);

  if (distinctDirectories.size !== directories.length) {
    throw new Error('Each package build requires a distinct output directory');
  }

  aliasBuilds.forEach((alias) => writeAlias(source, manifest, alias));

  return { success: true };
};
