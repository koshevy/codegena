```json
{
  "Entity": {
    "type": "object",
    "required": ["id"],
    "properties": {
      "id": { "type": "string" },
      "createdAt": { "type": "string", "format": "date-time" }
    }
  },
  "Article": {
    "allOf": [
      { "$ref": "#/$defs/Entity" },
      {
        "type": "object",
        "required": ["title"],
        "properties": {
          "createdAt": { "type": "number", "description": "Unix time" },
          "title": { "type": "string" },
          "status": { "enum": ["draft", "published"] }
        }
      }
    ]
  }
}
```
