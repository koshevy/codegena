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
  "Audited": {
    "type": "object",
    "properties": { "updatedBy": { "type": "string" } }
  },
  "Article": {
    "$ref": "#/$defs/Entity",
    "type": "object",
    "required": ["title", "createdAt"],
    "properties": {
      "title": { "type": "string" },
      "status": { "enum": ["draft", "published"] }
    }
  },
  "AuditedArticle": {
    "allOf": [{ "$ref": "#/$defs/Entity" }, { "$ref": "#/$defs/Audited" }],
    "type": "object",
    "required": ["title"],
    "properties": { "title": { "type": "string" } }
  }
}
```
