export interface LandingBuild {
  clientRoot: string;
  renderLanding: (request: Request) => Promise<string>;
}
