```json
{
  "components": {
    "schemas": {
      "Pet": {
        "oneOf": [{ "$ref": "#/components/schemas/Cat" }, { "$ref": "#/components/schemas/Dog" }],
        "discriminator": {
          "propertyName": "petType",
          "mapping": { "cat": "#/components/schemas/Cat", "dog": "#/components/schemas/Dog" }
        }
      },
      "Cat": {
        "type": "object",
        "required": ["petType", "indoor"],
        "properties": { "petType": { "type": "string" }, "indoor": { "type": "boolean" } }
      },
      "Dog": {
        "type": "object",
        "required": ["petType", "breed"],
        "properties": { "petType": { "type": "string" }, "breed": { "type": "string" } }
      }
    }
  }
}
```
