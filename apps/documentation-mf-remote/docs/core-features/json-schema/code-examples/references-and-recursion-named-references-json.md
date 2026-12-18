```json
{
  "Money": {
    "type": "object",
    "properties": { "amount": { "type": "number" }, "currency": { "type": "string" } }
  },
  "Invoice": {
    "type": "object",
    "properties": { "total": { "$ref": "#/$defs/Money" } }
  }
}
```
