```sh
# Separate files in ./generated
npx oas3ts convert api.yaml

# One file from a URL, written to src/api
npx oas3ts convert "https://petstore3.swagger.io/api/v3/openapi.json" -o src/api --mode=singleFile
```
