```typescript
isResponseShowPetById(pet, 200, 'application/json'); // true, pet is Pet
isResponseShowPetById(pet, 200, 'image/png'); // false
isResponseShowPetById(image, 200, 'image/png'); // true, image is Blob
isResponseShowPetById(image, 200, 'application/json'); // false
isResponseShowPetById(pet, 200); // true, pet is Pet | Blob
```
