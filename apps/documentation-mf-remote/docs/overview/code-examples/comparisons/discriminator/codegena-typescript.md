```typescript
export type Pet =
  | (Cat & {
      petType: 'cat';
    })
  | (Dog & {
      petType: 'dog';
    });

export interface Cat {
  petType: string;
  indoor: boolean;
}

export interface Dog {
  petType: string;
  breed: string;
}
```
