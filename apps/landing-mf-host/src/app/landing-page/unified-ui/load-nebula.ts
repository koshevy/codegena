export function loadNebula(): Promise<typeof import('./unified-ui-nebula')> {
  return import(
    /* webpackChunkName: "landing-nebula" */
    './unified-ui-nebula'
  );
}
