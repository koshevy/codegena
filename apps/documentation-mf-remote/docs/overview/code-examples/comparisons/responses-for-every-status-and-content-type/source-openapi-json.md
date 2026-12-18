```json
{
  "paths": {
    "/pets/{petId}": {
      "put": {
        "operationId": "savePet",
        "parameters": [
          { "name": "petId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": {
            "description": "Updated",
            "content": {
              "application/json": { "schema": { "$ref": "#/components/schemas/UpdatedPet" } },
              "text/csv": { "schema": { "$ref": "#/components/schemas/PetCsv" } }
            }
          },
          "201": {
            "description": "Created",
            "content": {
              "application/json": { "schema": { "$ref": "#/components/schemas/CreatedPet" } }
            }
          },
          "400": {
            "description": "Invalid data",
            "content": {
              "application/problem+json": { "schema": { "$ref": "#/components/schemas/InvalidPet" } },
              "text/plain": { "schema": { "$ref": "#/components/schemas/ErrorText" } }
            }
          },
          "401": {
            "description": "Not signed in",
            "content": {
              "application/json": { "schema": { "$ref": "#/components/schemas/LoginRequired" } }
            }
          },
          "403": {
            "description": "No access",
            "content": {
              "application/json": { "schema": { "$ref": "#/components/schemas/AccessDenied" } }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "UpdatedPet": {
        "type": "object",
        "required": ["updatedAt"],
        "properties": { "updatedAt": { "type": "string" } }
      },
      "PetCsv": { "type": "string" },
      "CreatedPet": {
        "type": "object",
        "required": ["id"],
        "properties": { "id": { "type": "string" } }
      },
      "InvalidPet": {
        "type": "object",
        "required": ["fields"],
        "properties": { "fields": { "type": "array", "items": { "type": "string" } } }
      },
      "ErrorText": { "type": "string" },
      "LoginRequired": {
        "type": "object",
        "required": ["loginUrl"],
        "properties": { "loginUrl": { "type": "string" } }
      },
      "AccessDenied": {
        "type": "object",
        "required": ["role"],
        "properties": { "role": { "type": "string" } }
      }
    }
  }
}
```
