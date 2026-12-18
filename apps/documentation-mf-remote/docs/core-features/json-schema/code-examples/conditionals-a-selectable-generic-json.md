```json
{
  "title": "Delivery",
  "type": "object",
  "required": ["method"],
  "properties": { "method": { "enum": ["courier", "pickup"] } },
  "if": { "properties": { "method": { "const": "courier" } } },
  "then": { "required": ["address"], "properties": { "address": { "type": "string" } } },
  "else": { "required": ["store"], "properties": { "store": { "type": "string" } } }
}
```
