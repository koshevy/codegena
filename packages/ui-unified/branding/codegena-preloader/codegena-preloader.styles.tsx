import { styled } from '@mui/material/styles';
import SvgIcon from '@mui/material/SvgIcon';

import type { CodegenaPreloaderProps } from './codegena-preloader.props';
import { preloaderFramePercent } from './preloader-frames';

const preloaderWidths = {
  xs: '2rem',
  sm: '3.5rem',
  md: '6rem',
  lg: '8rem',
  xl: '10.5rem',
};

export const codegenaPreloaderClasses = {
  frame: 'CodegenaPreloader__frame',
  outline: 'CodegenaPreloader__outline',
};

interface CodegenaPreloaderStyleProps {
  cycleDuration: number;
  preloaderSize: NonNullable<CodegenaPreloaderProps['size']>;
}

// language=postcss
export const CodegenaPreloaderStyles = styled(SvgIcon, {
  shouldForwardProp: (prop) => prop !== 'preloaderSize' && prop !== 'cycleDuration',
})<CodegenaPreloaderStyleProps>(({ cycleDuration, preloaderSize, theme }) => `
  & {
    color: ${theme.palette.secondary.main};
    display: block;
    flex: none;
    height: auto;
    max-width: 100%;
    overflow: visible;
    width: ${preloaderWidths[preloaderSize]};
  }

  & .${codegenaPreloaderClasses.frame} {
    animation: codegena-preloader-frame ${cycleDuration}ms
      steps(1, end) infinite;
    opacity: 0;
  }

  & .${codegenaPreloaderClasses.frame}:first-of-type {
    opacity: 1;
  }

  & .${codegenaPreloaderClasses.outline} {
    fill: none;
    stroke-linejoin: miter;
    stroke-width: 1.8;
  }

  @keyframes codegena-preloader-frame {
    0% { opacity: 1; }
    ${preloaderFramePercent}%, 100% { opacity: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    & .${codegenaPreloaderClasses.frame} {
      animation: none;
    }
  }
`);
