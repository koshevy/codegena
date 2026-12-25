```text
WARN: Property "minLength" at properties.nickname was ignored.
TypeScript cannot represent string length constraints.
Encountered at:
strings.json:10:12
   9 | "pointer":{"type":"string","format":"json-pointer"},
> 10 | "nickname":{"type":"string","minLength":3,"maxLength":20},
     |            ^
```
