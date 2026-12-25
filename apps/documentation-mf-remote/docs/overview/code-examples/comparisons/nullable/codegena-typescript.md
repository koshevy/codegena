```typescript
export interface Profile {
  nickname: null | string;
  role: 'admin' | 'editor' | null;
  tags: null | (null | string)[];
}
```
