```json
{
  "webhooks": {
    "petAdopted": {
      "post": {
        "operationId": "onPetAdopted",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": { "schema": { "$ref": "#/components/schemas/Adoption" } }
          }
        },
        "responses": {
          "200": {
            "description": "Received",
            "content": {
              "application/json": { "schema": { "$ref": "#/components/schemas/Receipt" } }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Adoption": {
        "type": "object",
        "required": ["petId", "adoptedAt"],
        "properties": { "petId": { "type": "string" }, "adoptedAt": { "type": "string" } }
      },
      "Receipt": {
        "type": "object",
        "required": ["id"],
        "properties": { "id": { "type": "string" } }
      }
    }
  }
}
```
