```json
{
  "PublicProfile": {
    "type": "object",
    "properties": {
      "name": { "type": "string" },
      "password": { "type": "string" }
    },
    "not": { "required": ["password"] }
  },
  "NotNull": { "type": ["string", "null"], "not": { "type": "null" } },
  "Role": { "enum": ["admin", "editor", "viewer"], "not": { "const": "admin" } }
}
```
