export interface BuildExecutorSchema {
  composeFile: string | string[];
  dryRun?: boolean;
  env?: string | string[];
  environment?: string;
  outputPath: string;
  projects?: string[];
  rootEnvFilePath?: string;
  services?: string[];
}
