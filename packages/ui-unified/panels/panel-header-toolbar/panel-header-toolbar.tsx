import Tooltip from '@mui/material/Tooltip';
import {
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
} from 'react';

import {
  PanelHeaderToolbarItemStyles,
  PanelHeaderToolbarStyles,
} from './panel-header-toolbar.styles';

export interface PanelHeaderToolbarOption<TValue extends string> {
  ariaLabel?: string;
  icon: ReactNode;
  title: ReactNode;
  value: TValue;
}

export interface PanelHeaderToolbarProps<TValue extends string> {
  ariaLabel: string;
  onChange: (value: TValue) => void;
  options: readonly PanelHeaderToolbarOption<TValue>[];
  ref?: Ref<HTMLDivElement>;
  value: TValue;
}

export function PanelHeaderToolbar<TValue extends string>({
  ariaLabel,
  onChange,
  options,
  ref,
  value,
}: PanelHeaderToolbarProps<TValue>): ReactElement {
  const handleChange = useCallback((
    _event: MouseEvent<HTMLElement>,
    nextValue: TValue | null,
  ): void => {
    if (nextValue === null) {
      return;
    }

    onChange(nextValue);
  }, [onChange]);

  return (
    <PanelHeaderToolbarStyles
      aria-label={ariaLabel}
      exclusive
      onChange={handleChange}
      ref={ref}
      size="small"
      value={value}
    >
      {options.map((option) => {
        const optionAriaLabel = option.ariaLabel ?? (
          typeof option.title === 'string' ? option.title : option.value
        );

        return (
          <Tooltip
            key={option.value}
            title={option.title}
          >
            <PanelHeaderToolbarItemStyles
              aria-label={optionAriaLabel}
              value={option.value}
            >
              <span>{option.icon}</span>
            </PanelHeaderToolbarItemStyles>
          </Tooltip>
        );
      })}
    </PanelHeaderToolbarStyles>
  );
}
