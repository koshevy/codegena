/**
 * @jest-environment jsdom
 */
import {
  readThemeModePreference,
  resetThemeModePreference,
  themeModeStorageKey,
  themeModeStorageKeys,
  writeThemeModePreference,
} from '@codegena/ui-theme/theme-mode';
import { act, renderHook } from '@testing-library/react';

import { AppearanceProvider } from './appearance-provider';
import { useAppearance } from './use-appearance';

describe('useAppearance', () => {
  beforeEach(() => localStorage.clear());

  it('starts dark and restores a saved choice after remounting', () => {
    const { result, unmount } = renderHook(useAppearance, {
      wrapper: AppearanceProvider,
    });

    expect(result.current.mode).toBe('dark');

    act(() => result.current.setMode('light'));
    expect(localStorage.getItem(themeModeStorageKey)).toBe('light');
    unmount();

    const restored = renderHook(useAppearance, { wrapper: AppearanceProvider });

    expect(restored.result.current.mode).toBe('light');
  });

  it('keeps System as the preference rather than storing a resolved color', () => {
    localStorage.setItem(themeModeStorageKey, 'system');

    const { result } = renderHook(useAppearance, { wrapper: AppearanceProvider });

    expect(result.current.mode).toBe('system');
    act(() => result.current.setMode('dark'));
    expect(localStorage.getItem(themeModeStorageKey)).toBe('dark');
  });

  it('reads legacy preferences and saves changes to the shared key', () => {
    localStorage.setItem(themeModeStorageKeys.documentation, 'light');
    localStorage.setItem(themeModeStorageKeys.landing, 'system');

    const { result, unmount } = renderHook(useAppearance, {
      wrapper: AppearanceProvider,
    });

    expect(result.current.mode).toBe('system');
    unmount();
    localStorage.removeItem(themeModeStorageKeys.landing);

    const docsPreference = renderHook(useAppearance, { wrapper: AppearanceProvider });

    expect(docsPreference.result.current.mode).toBe('light');
    act(() => docsPreference.result.current.setMode('dark'));
    expect(localStorage.getItem(themeModeStorageKey)).toBe('dark');
  });

  it('prefers the shared choice and skips invalid legacy values', () => {
    localStorage.setItem(themeModeStorageKey, 'system');
    localStorage.setItem(themeModeStorageKeys.landing, 'sepia');
    localStorage.setItem(themeModeStorageKeys.documentation, 'light');

    const shared = renderHook(useAppearance, { wrapper: AppearanceProvider });

    expect(shared.result.current.mode).toBe('system');
    shared.unmount();
    localStorage.removeItem(themeModeStorageKey);

    const legacy = renderHook(useAppearance, { wrapper: AppearanceProvider });

    expect(legacy.result.current.mode).toBe('light');
  });

  it('resets shared and legacy choices without clearing unrelated settings', () => {
    localStorage.setItem('unrelated', 'keep');
    localStorage.setItem(themeModeStorageKeys.landing, 'light');
    localStorage.setItem(themeModeStorageKeys.documentation, 'light');
    writeThemeModePreference('system');

    const { result } = renderHook(useAppearance, { wrapper: AppearanceProvider });

    expect(result.current.mode).toBe('system');
    act(resetThemeModePreference);
    expect(result.current.mode).toBe('dark');
    expect(readThemeModePreference()).toBe('dark');
    expect(localStorage.length).toBe(1);
    expect(localStorage.getItem('unrelated')).toBe('keep');
  });

  it('resets a temporary choice after a blocked write', () => {
    const { result } = renderHook(useAppearance, { wrapper: AppearanceProvider });

    const write = jest.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Storage is blocked', 'SecurityError');
    });

    try {
      act(() => result.current.setMode('light'));
      expect(readThemeModePreference()).toBe('light');
      act(resetThemeModePreference);
      expect(result.current.mode).toBe('dark');
    }
    finally {
      write.mockRestore();
    }
  });

  it('uses the default after a blocked reset until the next choice', () => {
    writeThemeModePreference('light');

    const { result } = renderHook(useAppearance, { wrapper: AppearanceProvider });

    const remove = jest.spyOn(Storage.prototype, 'removeItem')
      .mockImplementationOnce(() => {
        throw new DOMException('Storage is blocked', 'SecurityError');
      });

    try {
      act(resetThemeModePreference);
      expect(result.current.mode).toBe('dark');
      expect(localStorage.getItem(themeModeStorageKey)).toBe('light');

      act(() => result.current.setMode('system'));
      expect(result.current.mode).toBe('system');
      expect(localStorage.getItem(themeModeStorageKey)).toBe('system');
    }
    finally {
      remove.mockRestore();
    }
  });

  it('uses the default when the browser blocks storage', () => {
    const read = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is blocked', 'SecurityError');
    });

    try {
      const { result } = renderHook(useAppearance, { wrapper: AppearanceProvider });

      expect(result.current.mode).toBe('dark');
    }
    finally {
      read.mockRestore();
    }
  });

  it('follows another tab after a local write failed', () => {
    const { result } = renderHook(useAppearance, { wrapper: AppearanceProvider });

    const write = jest.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError');
    });

    try {
      act(() => result.current.setMode('light'));
      expect(result.current.mode).toBe('light');
    }
    finally {
      write.mockRestore();
    }

    localStorage.setItem(themeModeStorageKey, 'system');
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: themeModeStorageKey }));
    });

    expect(result.current.mode).toBe('system');
  });

  it('ignores an unrecognised saved preference', () => {
    localStorage.setItem(themeModeStorageKey, 'sepia');

    const { result } = renderHook(useAppearance, { wrapper: AppearanceProvider });

    expect(result.current.mode).toBe('dark');
  });

  it('keeps the shared appearance stable when the selected mode has not changed', () => {
    const { result } = renderHook(useAppearance, { wrapper: AppearanceProvider });
    const appearance = result.current;

    act(() => appearance.setMode('dark'));

    expect(result.current).toBe(appearance);
  });
});

it('shares appearance between consumers and persists their changes', () => {
  localStorage.clear();

  const { result } = renderHook(() => ({
    first: useAppearance(),
    second: useAppearance(),
  }), { wrapper: AppearanceProvider });

  expect(result.current.first).toBe(result.current.second);

  act(() => result.current.first.setMode('light'));

  expect(result.current.second.mode).toBe('light');
  expect(result.current.first).toBe(result.current.second);
  expect(localStorage.getItem(themeModeStorageKey)).toBe('light');
});
