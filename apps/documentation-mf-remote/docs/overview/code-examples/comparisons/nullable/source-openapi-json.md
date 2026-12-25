```json
{
  "openapi": "3.0.3",
  "components": {
    "schemas": {
      "Profile": {
        "type": "object",
        "required": ["nickname", "role", "tags"],
        "properties": {
          "nickname": { "type": "string", "nullable": true },
          "role": { "type": "string", "nullable": true, "enum": ["admin", "editor", null] },
          "tags": {
            "type": "array",
            "nullable": true,
            "items": { "type": "string", "nullable": true }
          }
        }
      }
    }
  }
}
```
