```json
{
  "title": "Event",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "day": { "type": "string", "format": "date" },
    "createdAt": { "type": "string", "format": "date-time" },
    "at": { "type": "string", "format": "time" },
    "email": { "type": "string", "format": "email" },
    "host": { "type": "string", "format": "ipv4" },
    "link": { "type": "string", "format": "uri" },
    "pointer": { "type": "string", "format": "json-pointer" },
    "custom": { "type": "string", "format": "x-custom" }
  }
}
```
