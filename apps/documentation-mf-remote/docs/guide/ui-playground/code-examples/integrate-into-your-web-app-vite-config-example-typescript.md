```typescript
import { createMonacoViteConfig } from '@codegena/ui-unified/monaco-vite';
import { defineConfig, mergeConfig } from 'vite';

export default mergeConfig(createMonacoViteConfig(), defineConfig({
  // ...the rest of your config
}));
```
