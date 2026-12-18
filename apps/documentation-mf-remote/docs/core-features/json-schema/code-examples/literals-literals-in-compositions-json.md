```json
{
  "PublishedStatus": {
    "allOf": [
      { "enum": ["draft", "published", "archived"] },
      { "enum": ["published", "deleted"] }
    ]
  },
  "ActiveStatus": {
    "type": "string",
    "enum": ["active", "disabled"],
    "not": { "const": "disabled" }
  }
}
```
