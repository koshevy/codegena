export const safariPlaygroundHeight
  = 'calc(100lvh + max(4rem, env(safe-area-inset-bottom)))';

// language=postcss
export const playgroundSafariInset = `
  /* Safari draws its toolbar over the bottom of the document surface. */
  --playground-bottom-inset: calc(
    100lvh - 100dvh + max(4rem, env(safe-area-inset-bottom))
  );
  height: ${safariPlaygroundHeight};
`;

export const safariPlaygroundPortrait = '(width <= 700px) and (orientation: portrait)'
  + ' and (hover: none) and (pointer: coarse)';

export const safariStatusBarBleed = 'max(4rem, env(safe-area-inset-top))';
