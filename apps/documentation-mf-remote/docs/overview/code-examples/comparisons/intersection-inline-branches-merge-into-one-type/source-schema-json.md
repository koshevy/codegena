```json
{
  "Inline": {
    "allOf": [
      { "type": "object", "properties": { "a": { "type": "string" } } },
      { "type": "object", "required": ["a", "b"], "properties": { "b": { "type": "number" } } }
    ]
  }
}
```
