import { alpha, styled } from '@mui/material/styles';

export const authorCardClasses = {
  echo: 'AuthorCard__echo',
  name: 'AuthorCard__name',
  panel: 'AuthorCard__panel',
  portrait: 'AuthorCard__portrait',
  sticker: 'AuthorCard__sticker',
  text: 'AuthorCard__text',
} as const;

// language=postcss
export const AuthorCardStyles = styled('div')(({ theme }) => {
  const { common, info, mode, primary, secondary, text } = theme.palette;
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

    .${authorCardClasses.sticker} {
      margin: 0 auto -10%;
      position: relative;
      width: 94%;
    }

    .${authorCardClasses.echo} {
      inset: 0;
      pointer-events: none;
      position: absolute;
    }

    .${authorCardClasses.echo}::before {
      background-color: var(--author-card-echo-color);
      content: '';
      inset: 0;
      mask: var(--author-card-portrait) center / 100% 100% no-repeat;
      position: absolute;
    }

    .${authorCardClasses.echo}[data-tone='info'] {
      --author-card-echo-color: ${info.main};
      filter: blur(1px);
      opacity: 0.8;
      transform: translate(max(-9px, -2cqw), -7px);
    }

    .${authorCardClasses.echo}[data-tone='primary'] {
      --author-card-echo-color: ${primary.main};
      filter: blur(3px);
      opacity: 0.63;
      transform: translate(max(-18px, -4cqw), -14px);
    }

    .${authorCardClasses.echo}[data-tone='secondary'] {
      --author-card-echo-color: ${secondary.main};
      filter: blur(6px);
      opacity: 0.47;
      transform: translate(max(-29px, -6cqw), -23px);
    }

    .${authorCardClasses.sticker} img {
      display: block;
      filter:
        drop-shadow(0 1px 2px ${alpha(common.black, 0.15)})
        drop-shadow(0 0.625rem 1.25rem ${shadowColor});
      height: auto;
      position: relative;
      width: 100%;
    }

    .${authorCardClasses.text} {
      align-self: center;
      padding: calc(var(--ifm-global-spacing) * 1.75);
    }

    .${authorCardClasses.text} > :last-child {
      margin-bottom: 0;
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

      .${authorCardClasses.sticker} {
        margin-bottom: 0;
        width: 100%;
      }

      .${authorCardClasses.text} {
        padding: var(--ifm-global-spacing) 0 0;
      }
    }
  `;
});
