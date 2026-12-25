```json
{
  "paths": {
    "/pets": {
      "post": {
        "operationId": "createPet",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": { "schema": { "$ref": "#/components/schemas/NewPet" } },
            "application/x-www-form-urlencoded": { "schema": { "$ref": "#/components/schemas/PetForm" } },
            "multipart/form-data": { "schema": { "$ref": "#/components/schemas/PetUpload" } },
            "text/csv": { "schema": { "$ref": "#/components/schemas/PetCsv" } }
          }
        },
        "responses": { "204": { "description": "Created" } }
      }
    }
  },
  "components": {
    "schemas": {
      "NewPet": {
        "type": "object",
        "required": ["name"],
        "properties": { "name": { "type": "string" } }
      },
      "PetForm": {
        "type": "object",
        "required": ["nickname"],
        "properties": { "nickname": { "type": "string" } }
      },
      "PetUpload": {
        "type": "object",
        "required": ["photo"],
        "properties": { "photo": { "type": "string" } }
      },
      "PetCsv": { "type": "string" }
    }
  }
}
```
