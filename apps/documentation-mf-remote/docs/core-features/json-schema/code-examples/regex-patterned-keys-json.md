```json
{
  "Headers": {
    "type": "object",
    "patternProperties": { "^x-[a-z-]+$": { "type": "string" } }
  },
  "Labels": {
    "type": "object",
    "propertyNames": { "pattern": "^label-" },
    "additionalProperties": { "type": "string" }
  }
}
```
