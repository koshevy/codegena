```json
{
  "Payment": {
    "type": "object",
    "required": ["amount"],
    "properties": {
      "amount": { "type": "number" },
      "cardNumber": { "type": "string" },
      "billingAddress": { "type": "string" }
    },
    "dependentRequired": { "cardNumber": ["billingAddress"] }
  }
}
```
