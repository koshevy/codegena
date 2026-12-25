```json
{
  "title": "Price",
  "type": "object",
  "required": ["amount"],
  "properties": {
    "amount": { "type": "number", "minimum": 0, "multipleOf": 0.01 },
    "quantity": { "type": "integer", "minimum": 1, "maximum": 100 }
  }
}
```
