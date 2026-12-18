```typescript
export type CatPetType = typeof CatPetType[keyof typeof CatPetType];

export const CatPetType = {
  cat: 'cat',
} as const;

export interface Cat {
  petType: CatPetType;
  indoor: boolean;
}

export type DogPetType = typeof DogPetType[keyof typeof DogPetType];

export const DogPetType = {
  dog: 'dog',
} as const;

export interface Dog {
  petType: DogPetType;
  breed: string;
}

export type Pet = Cat | Dog;
```
