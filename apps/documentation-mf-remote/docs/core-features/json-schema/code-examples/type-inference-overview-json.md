```json
{
  "NoTypeObject": { "required": ["id"], "properties": { "id": { "type": "string" } } },
  "NoTypeArray": { "items": { "type": "number" } },
  "NoTypeString": { "pattern": "^#[0-9a-f]{6}$" },
  "NoTypeNumber": { "minimum": 0 },
  "NoTypeEnum": { "enum": ["a", 1, true] }
}
```
