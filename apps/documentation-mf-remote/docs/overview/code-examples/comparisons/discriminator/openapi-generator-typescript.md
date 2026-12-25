```typescript
export type Pet = { petType: 'cat' } & Cat | { petType: 'dog' } & Dog;

export interface Cat {
    petType: string;
    indoor: boolean;
}

export interface Dog {
    petType: string;
    breed: string;
}
```
