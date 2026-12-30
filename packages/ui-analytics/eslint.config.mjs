import {
  configs,
  typecheckedForProject,
} from '@codegena/infr-nx/eslint-config/index.mjs';

export default typecheckedForProject('/packages/ui-analytics', configs.rootConfig);
