```typescript
export type Pet = Cat | Dog;

export interface Cat {
  petType: string;
  indoor: boolean;
}

export interface Dog {
  petType: string;
  breed: string;
}
```
