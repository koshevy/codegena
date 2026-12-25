```typescript
function describe(body: unknown): string {
  if (!isResponseCreatePet(body)) {
    return 'Unexpected response';
  }

  // Pet | { message: string } | string
  if (isResponseCreatePet(body, 201)) {
    return `Created: ${body.name}`;
  }

  // { message: string } | string
  if (isResponseCreatePet(body, 400, 'text/plain')) {
    return body;
  }

  // { message: string }
  return body.message;
}
```
