```json
{
  "/owners/{ownerId}/pets": {
    "post": {
      "operationId": "createPet",
      "tags": ["Pets"],
      "parameters": [
        { "name": "ownerId", "in": "path", "required": true, "schema": { "type": "string" } },
        { "name": "dryRun", "in": "query", "schema": { "type": "boolean" } }
      ],
      "requestBody": {
        "required": true,
        "content": {
          "application/json": { "schema": { "$ref": "#/components/schemas/NewPet" } }
        }
      },
      "responses": {
        "201": {
          "description": "Created",
          "headers": { "Location": { "schema": { "type": "string" } } },
          "content": {
            "application/json": { "schema": { "$ref": "#/components/schemas/Pet" } }
          }
        },
        "400": {
          "description": "Invalid data",
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": ["message"],
                "properties": { "message": { "type": "string" } }
              }
            },
            "text/plain": { "schema": { "type": "string" } }
          }
        }
      }
    }
  }
}
```
