export function loadGlitchLine(): Promise<typeof import('./glitch-line')> {
  return import(/* webpackChunkName: "landing-glitch" */ './glitch-line');
}
