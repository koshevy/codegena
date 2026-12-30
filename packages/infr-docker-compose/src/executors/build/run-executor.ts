import type { ExecutorContext, PromiseExecutor } from '@nx/devkit';
import { resolve } from 'node:path';

import type { BuildExecutorSchema } from './schema';
import {
  type DockerComposeConfigs,
  findDockerComposeConfigs,
  getMergedDockerComposeFilePath,
  getMergedEnvFilePath,
  mergeComposeFiles,
  prepareEnvFile,
  runDockerComposeCommand,
} from '../../utils/index.ts';

interface ComposeInputs {
  source: DockerComposeConfigs;
  env?: Record<string, string>;
  envFile?: string;
}

export function getComposeInputs(
  options: BuildExecutorSchema,
  context: ExecutorContext,
): ComposeInputs {
  const source = findDockerComposeConfigs(options, context);
  const { environment, outputPath } = options;
  const assignments = [options.env ?? []].flat();
  const env = assignments.length > 0
    ? Object.fromEntries(assignments.map((assignment) => assignment.split(/=(.*)/s, 2)))
    : undefined;

  const envFile = environment
    ? resolve(context.root, getMergedEnvFilePath({
        environment,
        outputPath,
        projects: source.projects,
      }))
    : source.envFiles[0];

  return { source, env, envFile };
}

const runExecutor: PromiseExecutor<BuildExecutorSchema> = async (options, context) => {
  const { source, env, envFile } = getComposeInputs(options, context);

  const { environment, outputPath, services = [] } = options;

  if (envFile && environment) {
    await prepareEnvFile(source.envFiles, envFile);

    if (!env) {
      const manifest = getMergedDockerComposeFilePath({
        environment,
        outputPath,
        projects: source.projects,
        workspaceRoot: context.root,
      });
      const prepared = await mergeComposeFiles({ ...source, envFile }, manifest);

      if (!prepared.success) {
        return prepared;
      }
    }
  }

  return runDockerComposeCommand(['build', ...services], {
    dockerComposeFiles: source.dockerComposeFiles,
    dryRun: options.dryRun,
    env,
    envFile,
    workspaceRoot: source.workspaceRoot,
  });
};

export default runExecutor;
