```json
{
  "Money": {
    "$anchor": "money",
    "type": "object",
    "properties": { "amount": { "type": "number" }, "currency": { "type": "string" } }
  },
  "Invoice": { "type": "object", "properties": { "total": { "$dynamicRef": "#money" } } }
}
```
