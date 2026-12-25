```jsonc
// A user of the admin panel
{
  "title": "User"
  "type": "object",
  "properties": {
    "id": { "type": "string", "pattern": "^user-[0-9]+$" },
    "role": { "$ref": "#/definitions/UserRole" }
  },
  "required": ["id", "role"],
  "definitions": {
    "UserRole": { "type": "string", "pattern": "^(admin|editor)$" }
  }
}
```
