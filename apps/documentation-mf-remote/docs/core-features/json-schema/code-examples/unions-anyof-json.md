```json
{
  "Contact": {
    "anyOf": [
      { "type": "object", "required": ["email"], "properties": { "email": { "type": "string" } } },
      { "type": "object", "required": ["phone"], "properties": { "phone": { "type": "string" } } }
    ]
  }
}
```
