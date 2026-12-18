```typescript
groups
  .filter(({ relatedGroups }) => (
    relatedGroups?.some(({ fileName }) => fileName === 'pets/_common/pet.ts')
  ))
  .forEach(({ fileName, groupedItems }) => {
    console.log(fileName, groupedItems.map(({ identifierName }) => identifierName));
  });
// pets/show-pet-by-id/response-show-pet-by-id.ts ['ResponseShowPetById']
// pets/create-pet/request-create-pet.ts ['RequestCreatePet']
// pets/list/response-list-pets.ts ['ResponseListPets']
// ...
```
