```json
{
  "paths": {
    "/users": {
      "post": {
        "operationId": "createUser",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": { "schema": { "$ref": "#/components/schemas/User" } }
          }
        },
        "responses": {
          "201": {
            "description": "Created",
            "content": {
              "application/json": { "schema": { "$ref": "#/components/schemas/User" } }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "User": {
        "type": "object",
        "required": ["id", "dateCreated", "email", "password"],
        "properties": {
          "id": { "type": "string", "readOnly": true },
          "dateCreated": { "type": "string", "format": "date-time", "readOnly": true },
          "email": { "type": "string" },
          "password": { "type": "string", "writeOnly": true }
        }
      }
    }
  }
}
```
