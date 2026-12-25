```sh
# Install the CLI and the plugin package in your project
npm install -D @codegena/oas3-typescript @codegena/oas3-typescript-plugin-ajv

# Generate types with AJV validators from a plugin package
npx oas3ts convert api.json -o generated \
  --plugins=@codegena/oas3-typescript-plugin-ajv

# Open the graph with a plugin from a local file
npx oas3ts graph api.json --format=web --plugins=./plugins/my-visitor.mjs
```
