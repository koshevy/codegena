```typescript
export type Pet = Cat & {
  petType: 'cat';
} | Dog & {
  petType: 'dog';
}

export type Cat = {
  petType: string;
  indoor: boolean;
}

export type Dog = {
  petType: string;
  breed: string;
}
```
