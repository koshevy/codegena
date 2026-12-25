```typescript
export interface operations {
    createPet: {
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewPet"];
                "application/x-www-form-urlencoded": components["schemas"]["PetForm"];
                "multipart/form-data": components["schemas"]["PetUpload"];
                "text/csv": components["schemas"]["PetCsv"];
            };
        };
    };
}
```
