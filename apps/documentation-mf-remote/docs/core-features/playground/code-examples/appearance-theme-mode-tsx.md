```tsx
import { PlaygroundAppearanceProvider } from '@codegena/playground-ui/appearance';

<PlaygroundAppearanceProvider mode={mode} onModeChange={setMode}>
  {isReady ? <Playground graph={graph} sourceSchemaText={text} hideHeaderThemeOptionsButton /> : <Loading />}
</PlaygroundAppearanceProvider>;
```
