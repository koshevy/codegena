# Codegena TypeScript plugins

> 🧪 **Experimental.** These plugins show what the `oas3ts` visitor API can add
> to generated TypeScript.

| Plugin | What it generates | Guide |
| --- | --- | --- |
| `@codegena/oas3-visitor-typescript-plugins/ajv-validators` | Precompiled AJV validators that also act as TypeScript type guards | [AJV validators guide](https://github.com/koshevy/codegena/blob/master/packages/oas3-visitor-typescript-plugins/ajv-validators/README.md) |

## 🚀 Use a plugin

```sh
npm install -D @codegena/oas3-visitor-typescript @codegena/oas3-visitor-typescript-plugins

npx oas3ts convert api.json -o generated \
  --plugins=@codegena/oas3-visitor-typescript-plugins/ajv-validators
```

Pass a plugin’s npm subpath to `--plugins`. To load several plugins, pass their
subpaths in a comma-separated list. The built-in TypeScript visitor runs first.
