```typescript
if (response.status >= 400 && response.status < 500 && isResponseGetPet(body, '4XX')) {
  body; // The client error
}
```
