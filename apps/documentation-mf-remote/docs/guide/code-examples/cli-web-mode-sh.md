```sh
# Types only
npx oas3ts graph api.json --format=web

# Types and AJV validators
npx oas3ts graph api.json --format=web \
  --plugins=@codegena/oas3-typescript-plugin-ajv
```
