```typescript
export type FirstLevel = ZeroLevel;

export type SecondLevel = {
    relatedItem?: FirstLevel | SecondLevel | ThirdLevel;
};

export type ThirdLevel = SecondLevel;

export type FourthLevel = ThirdLevel;

export type FifthLevel = {
    extendedRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel | FifthLevel | SixthLevel;
};

export type SixthLevel = {
    extendedRelatedItem?: FirstLevel | SeventhLevel;
};

export type SeventhLevel = {
    extendedRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel | FifthLevel | SixthLevel | SeventhLevel | NinthLevel;
};
```
