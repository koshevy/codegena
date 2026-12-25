```typescript
export interface components {
    schemas: {
        FirstLevel: components["schemas"]["ZeroLevel"];
        SecondLevel: {
            relatedItem?: components["schemas"]["FirstLevel"] | components["schemas"]["SecondLevel"] | components["schemas"]["ThirdLevel"];
        };
        ThirdLevel: components["schemas"]["SecondLevel"];
        FourthLevel: components["schemas"]["ThirdLevel"];
        FifthLevel: {
            extendedRelatedItem?: components["schemas"]["FirstLevel"] | components["schemas"]["SecondLevel"] | components["schemas"]["SecondLevel"] | components["schemas"]["ThirdLevel"] | components["schemas"]["FourthLevel"] | components["schemas"]["FifthLevel"] | components["schemas"]["SixthLevel"];
        };
        SixthLevel: {
            extendedRelatedItem?: components["schemas"]["FirstLevel"] | components["schemas"]["SeventhLevel"];
        };
        SeventhLevel: {
            extendedRelatedItem?: components["schemas"]["FirstLevel"] | components["schemas"]["SecondLevel"] | components["schemas"]["SecondLevel"] | components["schemas"]["ThirdLevel"] | components["schemas"]["FourthLevel"] | components["schemas"]["FifthLevel"] | components["schemas"]["SixthLevel"] | components["schemas"]["SeventhLevel"] | components["schemas"]["EighthLevel"];
        };
    };
}
```
