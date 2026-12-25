```json
{
  "Delivery": {
    "type": "object",
    "required": ["method"],
    "properties": {
      "method": { "enum": ["pickup", "courier"] },
      "address": { "type": "string" },
      "store": { "type": "string" }
    },
    "if": { "properties": { "method": { "const": "courier" } } },
    "then": { "required": ["address"] },
    "else": { "required": ["store"] }
  }
}
```
