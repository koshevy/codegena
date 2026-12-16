# Contributing to Codegena

> [!IMPORTANT]
> **Read [CODE_STYLE.md](CODE_STYLE.md) before making any contribution.** It is
> the required guide to this repository's code structure, TypeScript and React
> conventions, testing, and verification. It applies to human contributors and
> AI assistants alike.

Start with the [README](README.md) to find the project that owns your change.
Read the [repository ADR index](adr/README.md) and the owning project's ADR
index for decisions behind its conventions.

For AI-assisted changes, [AGENTS.md](AGENTS.md) identifies the required skills
and workspace workflow. Project-specific guidance is available in
[OAS3 Core's SKILLS.md](packages/oas3-core/SKILLS.md) and
[OAS3 Visitor TypeScript's SKILLS.md](packages/oas3-visitor-typescript/SKILLS.md).

## Want to be a contributor?

We're open to new contributors. To join, post a message in
[this discussion](https://github.com/koshevy/codegena/discussions/88) and tell
us a bit about yourself.

## Pull request rules

### Notify before you start

Don't start a pull request until a responsible maintainer has approved the idea.
Find the issue in [GitHub Issues](https://github.com/koshevy/codegena/issues),
or open one, mention a maintainer, and describe what you plan to change. Wait
for their approval first, or you risk work that never gets merged.

### Quality control

Every pull request runs the
[pull request workflow](.github/workflows/pull-request.yml): security scans
with CodeQL, Semgrep and `npm audit`, then `build`, `lint`, `test` and `e2e`
for the affected projects. A pull request can't be approved or merged until
the workflow passes, and one with serious problems may be closed
automatically. Run the same Nx targets locally before you push:

```sh
npx nx affected --targets=build,lint,test,e2e --base=origin/master
```

To run the whole workflow locally, use `gh act`, as described in the
[gh-act skill](.agents/skills/gh-act/SKILL.md).

### Open a draft early

Open your pull request as a
[draft](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests#draft-pull-requests)
and ask maintainers for feedback while the work is still in progress, not
after it's done.

### Disclaimer

The responsible maintainer makes the final decision. We're sorry when work
doesn't get merged, and we know how frustrating that is. Following these rules
is the best way to avoid it.
