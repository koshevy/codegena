```sh
# One file per declaration (the default)
npx oas3ts convert api.json -o generated --mode=separateFiles

# Everything in generated/types.ts
npx oas3ts convert api.json -o generated --mode=singleFile

# One file printed to stdout, here redirected to types.ts
npx oas3ts convert api.json --mode=stdout > types.ts
```
