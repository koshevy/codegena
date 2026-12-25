```typescript
export interface FirstLevel {
}

export interface SecondLevel {
    /**
     *
     */
    relatedItem?: SecondLevelRelatedItem;
}

export interface SecondLevelRelatedItem {
    /**
     *
     */
    id?: string;
    /**
     *
     */
    abstractProperty?: any | null;
    /**
     *
     */
    relatedItem?: SecondLevelRelatedItem;
}

export interface ThirdLevel {
}

export interface FourthLevel {
}

export interface FifthLevel {
    /**
     *
     */
    extendedRelatedItem?: FifthLevelExtendedRelatedItem;
}

export interface FifthLevelExtendedRelatedItem {
    /**
     *
     */
    id?: string;
    /**
     *
     */
    abstractProperty?: any | null;
    /**
     *
     */
    relatedItem?: SecondLevelRelatedItem;
    /**
     *
     */
    extendedRelatedItem?: SixthLevelExtendedRelatedItem;
}

export interface SixthLevel {
    /**
     *
     */
    extendedRelatedItem?: SixthLevelExtendedRelatedItem;
}

export interface SixthLevelExtendedRelatedItem {
    /**
     *
     */
    id?: string;
    /**
     *
     */
    abstractProperty?: any | null;
    /**
     *
     */
    extendedRelatedItem?: SeventhLevelExtendedRelatedItem;
}

export interface SeventhLevel {
    /**
     *
     */
    extendedRelatedItem?: SeventhLevelExtendedRelatedItem;
}

export interface SeventhLevelExtendedRelatedItem {
    /**
     *
     */
    id?: string;
    /**
     *
     */
    abstractProperty?: any | null;
    /**
     *
     */
    relatedItem?: SecondLevelRelatedItem;
    /**
     *
     */
    extendedRelatedItem?: SeventhLevelExtendedRelatedItem;
}
```
