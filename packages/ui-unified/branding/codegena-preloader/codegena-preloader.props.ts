export interface CodegenaPreloaderProps {
  /**
   * Solid fill override. The default gradient uses the theme's info,
   * primary, and secondary colors.
   */
  fillColor?: string;
  /**
   * Time per glyph in milliseconds. Defaults to 400.
   */
  intervalMs?: number;
  /**
   * Color of the offset outline. Defaults to the theme's secondary color.
   */
  outlineColor?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}
