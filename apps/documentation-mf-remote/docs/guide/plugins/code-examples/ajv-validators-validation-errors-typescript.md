```typescript
if (!isResponseCreatePet({ id: 1, name: 'Rex' }, 201)) {
  isResponseCreatePet.errors?.[0]?.instancePath; // '/id'
  isResponseCreatePet.errors?.[0]?.message; // 'must be string'
}
```
