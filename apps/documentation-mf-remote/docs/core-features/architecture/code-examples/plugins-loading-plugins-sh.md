```sh
# A plugin from an npm package
npx oas3ts convert api.json --plugins=@codegena/oas3-typescript-plugin-ajv

# A plugin from a local file
npx oas3ts convert api.json --plugins=./plugins/my-visitor.mjs
```
