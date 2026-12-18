```json
{
  "User": {
    "type": "object",
    "description": "A registered user.",
    "required": ["id", "email"],
    "additionalProperties": false,
    "properties": {
      "id": { "type": "string", "description": "Unique identifier." },
      "email": { "type": "string" },
      "nickname": { "type": "string", "deprecated": true }
    }
  }
}
```
