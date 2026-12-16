import { fontFamilies } from '@codegena/ui-theme';
import { alpha, styled } from '@mui/material/styles';

export const authorCardClasses = {
  name: 'AuthorCard__name',
  panel: 'AuthorCard__panel',
  portrait: 'AuthorCard__portrait',
  role: 'AuthorCard__role',
  text: 'AuthorCard__text',
} as const;

// language=postcss
export const AuthorCardStyles = styled('div')(({ theme }) => {
  const { common, mode, text } = theme.palette;
  const shadowColor = alpha(common.black, mode === 'dark' ? 0.45 : 0.2);

  return `
    & {
      container-type: inline-size;
      margin: calc(var(--ifm-global-spacing) * 2) 0 4.5rem;
    }

    .${authorCardClasses.panel} {
      color: ${text.primary};
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      margin-top: 5rem;
    }

    .${authorCardClasses.portrait} {
      align-self: end;
      margin-top: -5rem;
    }

    .${authorCardClasses.portrait} img {
      display: block;
      filter:
        drop-shadow(0 1px 2px ${alpha(common.black, 0.15)})
        drop-shadow(0 0.625rem 1.25rem ${shadowColor});
      height: auto;
      margin: 0 auto -10%;
      width: 94%;
    }

    .${authorCardClasses.text} {
      align-self: center;
      padding: calc(var(--ifm-global-spacing) * 1.75);
    }

    .${authorCardClasses.text} > :last-child {
      margin-bottom: 0;
    }

    .${authorCardClasses.role} {
      font-family: ${fontFamilies.mono};
      font-size: 0.8125rem;
      letter-spacing: 0.08em;
      margin-bottom: 0.25rem;
      text-transform: uppercase;
    }

    .${authorCardClasses.name} {
      font-size: 1.75rem;
      line-height: 1.2;
      margin: 0 0 var(--ifm-global-spacing);
    }

    /* On phones the sticker stands above the text. */
    @container (max-width: 34rem) {
      .${authorCardClasses.panel} {
        grid-template-columns: minmax(0, 1fr);
        margin-top: 6rem;
      }

      .${authorCardClasses.portrait} {
        justify-self: center;
        margin-top: -6rem;
        width: min(19rem, 88%);
      }

      .${authorCardClasses.portrait} img {
        margin-bottom: 0;
        width: 100%;
      }

      .${authorCardClasses.text} {
        padding: var(--ifm-global-spacing) 0 0;
      }
    }
  `;
});
