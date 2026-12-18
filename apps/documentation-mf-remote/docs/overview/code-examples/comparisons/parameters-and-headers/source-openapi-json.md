```json
{
  "paths": {
    "/shops/{shopId}/pets": {
      "get": {
        "operationId": "listPets",
        "parameters": [
          { "name": "shopId", "in": "path", "required": true, "schema": { "$ref": "#/components/schemas/ShopId" } },
          { "name": "limit", "in": "query", "required": true, "schema": { "$ref": "#/components/schemas/Limit" } },
          { "name": "sort", "in": "query", "schema": { "$ref": "#/components/schemas/Sort" } },
          { "name": "X-Request-Id", "in": "header", "required": true, "schema": { "$ref": "#/components/schemas/RequestId" } },
          { "name": "X-Client", "in": "header", "schema": { "$ref": "#/components/schemas/Client" } },
          { "name": "session", "in": "cookie", "required": true, "schema": { "$ref": "#/components/schemas/Session" } }
        ],
        "responses": {
          "200": {
            "description": "Pets",
            "headers": {
              "X-Total-Count": { "required": true, "schema": { "$ref": "#/components/schemas/TotalCount" } }
            }
          },
          "429": {
            "description": "Too many requests",
            "headers": {
              "Retry-After": { "required": true, "schema": { "$ref": "#/components/schemas/RetryAfter" } }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "ShopId": { "type": "string" },
      "Limit": { "type": "integer" },
      "Sort": { "enum": ["name", "price"] },
      "RequestId": { "type": "string" },
      "Client": { "enum": ["web", "mobile"] },
      "TotalCount": { "type": "integer" },
      "RetryAfter": { "type": "integer" },
      "Session": { "type": "string" }
    }
  }
}
```
