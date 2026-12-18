```typescript
export type Profile = {
    nickname: string | null;
    role: 'admin' | 'editor' | null;
    tags: Array<string | null> | null;
};
```
