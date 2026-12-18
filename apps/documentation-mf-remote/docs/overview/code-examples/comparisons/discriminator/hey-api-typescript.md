```typescript
export type Pet = ({
    petType: 'cat';
} & Cat) | ({
    petType: 'dog';
} & Dog);

export type Cat = {
    petType: string;
    indoor: boolean;
};

export type Dog = {
    petType: string;
    breed: string;
};
```
