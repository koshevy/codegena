```json
{
  "TreeNode": {
    "type": "object",
    "required": ["value"],
    "properties": {
      "value": { "type": "string" },
      "children": { "type": "array", "items": { "$ref": "#/$defs/TreeNode" } }
    }
  },
  "Person": {
    "type": "object",
    "properties": { "name": { "type": "string" }, "employer": { "$ref": "#/$defs/Company" } }
  },
  "Company": {
    "type": "object",
    "properties": { "title": { "type": "string" }, "employees": { "type": "array", "items": { "$ref": "#/$defs/Person" } } }
  }
}
```
