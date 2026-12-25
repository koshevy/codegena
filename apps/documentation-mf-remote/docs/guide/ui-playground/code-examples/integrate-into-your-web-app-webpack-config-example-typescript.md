```typescript
import {
  getMonacoBootstrapPath,
  monacoFeatureRule,
  monacoOptions,
} from '@codegena/ui-unified/monaco-webpack';
import MonacoWebpackPlugin from 'monaco-editor-webpack-plugin';

export default {
  // ...the rest of your config
  resolve: {
    alias: {
      'monaco-editor/esm/vs/editor/editor.main.js$': getMonacoBootstrapPath(import.meta.dirname),
    },
  },
  module: { rules: [monacoFeatureRule] },
  plugins: [new MonacoWebpackPlugin(monacoOptions)],
};
```
