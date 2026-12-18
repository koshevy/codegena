```typescript
type Failure = { message: string };

// Type guard: says what a passed check means for the type
function isFailure(result: Pet | Failure): result is Failure {
  return 'message' in result;
}

function describe(result: Pet | Failure): string {
  if (isFailure(result)) {
    // Narrowing: the result is Failure here
    return `Failed: ${result.message}`; // Early return
  }

  // Only Pet is left here
  return `Created: ${result.name}`;
}
```
