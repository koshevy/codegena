```json
{
  "Settings": {
    "type": "object",
    "additionalProperties": { "type": "boolean" }
  },
  "Translations": {
    "type": "object",
    "properties": { "default": { "type": "string" } },
    "patternProperties": { "^title-[a-z]{2}$": { "type": "string" } }
  }
}
```
