export interface LandingBuild {
  clientRoot: string;
  indexHtml: string;
  renderLanding: (request: Request) => Promise<string>;
}
