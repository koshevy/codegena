```typescript
const created: ResponseCreatePet<201> = { id: '1', name: 'Rex' }; // Pet
const failed: ResponseCreatePet<400, 'application/json'> = { message: 'No name' }; // { message: string }
```
