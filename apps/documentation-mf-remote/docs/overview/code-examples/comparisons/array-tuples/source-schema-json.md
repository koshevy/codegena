```json
{
  "Tags": { "type": "array", "items": { "type": "string" } },
  "Point": {
    "type": "array",
    "prefixItems": [{ "type": "number" }, { "type": "number" }],
    "items": false
  },
  "LogLine": {
    "type": "array",
    "prefixItems": [
      { "type": "string", "format": "date-time" },
      { "enum": ["info", "warn", "error"] }
    ],
    "items": { "type": "string" }
  }
}
```
