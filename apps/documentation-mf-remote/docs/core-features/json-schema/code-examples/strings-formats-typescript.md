```typescript
export interface Event {
  id?: `${string}-${string}-${string}-${string}-${string}`;
  day?: `${number}-${number}-${number}`;
  createdAt?: `${number}-${number}-${number}T${number}:${number}:${number}${string}`;
  at?: `${number}:${number}:${number}${string}`;
  email?: `${string}@${string}`;
  host?: `${number}.${number}.${number}.${number}`;
  link?: `${string}:${string}`;
  pointer?: '' | `/${string}`;
  custom?: string;
}
```
