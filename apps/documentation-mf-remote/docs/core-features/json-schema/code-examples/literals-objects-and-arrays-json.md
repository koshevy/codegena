```json
{
  "DefaultChannel": { "const": { "kind": "manual", "priority": 1 } },
  "Channel": {
    "enum": [
      { "kind": "email", "enabled": true },
      { "kind": "email", "enabled": true },
      { "kind": "phone", "enabled": false }
    ]
  },
  "Pair": { "enum": [["email", 2], [false, null]] }
}
```
