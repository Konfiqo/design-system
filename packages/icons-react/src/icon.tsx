import type { LucideIcon, LucideProps } from 'lucide-react';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg';

export interface IconProps extends Omit<LucideProps, 'size' | 'ref'> {
  /** Any Lucide icon component. */
  icon: LucideIcon;
  /** Token size (`--ds-icon-size-*`). Default `md`. */
  size?: IconSize;
  /** Accessible name. Without it the icon is decorative and hidden from assistive technology. */
  label?: string;
}

/** A Lucide icon sized by tokens, decorative unless labelled. */
export function Icon({ icon: Glyph, size = 'md', label, style, ...rest }: IconProps) {
  const length = `var(--ds-icon-size-${size})`;
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <Glyph
      {...rest}
      {...a11y}
      stroke="currentColor"
      style={{ width: length, height: length, flexShrink: 0, ...style }}
    />
  );
}
Icon.displayName = 'Icon';
