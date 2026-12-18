```typescript
export type FirstLevel = {
  id?: string;
  abstractProperty?: object;
} & {
  id: string;
} & {
  children?: SecondLevel;
}

export type SecondLevel = {
  relatedItem?: FirstLevel | SecondLevel | ThirdLevel;
}

export type ThirdLevel = {
  relatedItem?: FirstLevel | SecondLevel | ThirdLevel;
} & {
  relatedItem: FirstLevel | SecondLevel | ThirdLevel;
} & {
  anotherRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel;
}

export type FourthLevel = ({
  relatedItem?: FirstLevel | SecondLevel | ThirdLevel;
} & {
  anotherRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel;
  relatedItem: FirstLevel | SecondLevel | ThirdLevel;
}) & {
  anotherRelatedItem: FirstLevel | SecondLevel | ThirdLevel | FourthLevel;
} & {
  abstractProperty: object;
  extendedRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel | FifthLevel;
}

export type FifthLevel = {
  extendedRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel | FifthLevel | SixthLevel;
}

export type SixthLevel = {
  extendedRelatedItem?: FirstLevel | SeventhLevel;
}

export type SeventhLevel = {
  extendedRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel | FifthLevel | SixthLevel | SeventhLevel | EighthLevel;
}
```
