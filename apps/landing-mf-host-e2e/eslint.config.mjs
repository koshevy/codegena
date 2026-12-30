import {
  typecheckedForProject,
  configs,
} from '@codegena/infr-nx/eslint-config/index.mjs';
import playwright from 'eslint-plugin-playwright';

export default [
  ...typecheckedForProject(
    '/apps/landing-mf-host-e2e',
    configs.rootConfig,
  ),
  playwright.configs['flat/recommended'],
  {
    files: ['iphone-safari/**/*.ts'],
    rules: {
      'unicorn/consistent-compound-words': [
        'error',
        { allowList: { withScreenShotMasks: true } },
      ],
    },
  },
];
