```typescript
export type FirstLevel = ZeroLevel;

export interface SecondLevel {
  relatedItem?: ZeroLevel | SecondLevel;
}

export type ThirdLevel = SecondLevel;

export type FourthLevel = SecondLevel;

export interface SeventhLevel {
  extendedRelatedItem?: ZeroLevel | SecondLevel | FifthLevel | SixthLevel | SeventhLevel | NinthLevel;
}

export interface SixthLevel {
  extendedRelatedItem?: ZeroLevel | SeventhLevel;
}

export interface FifthLevel {
  extendedRelatedItem?: ZeroLevel | SecondLevel | FifthLevel | SixthLevel;
}
```
