```json
{
  "paths": {
    "/subscriptions": {
      "post": {
        "operationId": "subscribe",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": { "schema": { "$ref": "#/components/schemas/Subscription" } }
          }
        },
        "responses": { "204": { "description": "Subscribed" } },
        "callbacks": {
          "petAdopted": {
            "{$request.body#/callbackUrl}": {
              "post": {
                "operationId": "onPetAdopted",
                "requestBody": {
                  "required": true,
                  "content": {
                    "application/json": { "schema": { "$ref": "#/components/schemas/Adoption" } }
                  }
                },
                "responses": { "204": { "description": "Received" } }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Subscription": {
        "type": "object",
        "required": ["callbackUrl"],
        "properties": { "callbackUrl": { "type": "string" } }
      },
      "Adoption": {
        "type": "object",
        "required": ["petId", "adoptedAt"],
        "properties": { "petId": { "type": "string" }, "adoptedAt": { "type": "string" } }
      }
    }
  }
}
```
