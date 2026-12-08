'use client';

import { useState, type ComponentPropsWithRef } from 'react';
import type { avatarContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/avatar.js';
import { useLocale } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';

export type AvatarSize = PropValues<typeof avatarContract, 'size'>;

export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Full name: the accessible name and the source of the initials. */
  name: string;
  src?: string;
  size?: AvatarSize;
}

/** Initials from the first and last word, uppercased for the locale (Turkish dotted İ/ı). */
export function initials(name: string, locale: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  if (first === undefined) return '';
  const last = words.length > 1 ? words.at(-1) : undefined;
  // First grapheme, so combining marks and emoji stay whole.
  const segmenter = new Intl.Segmenter(locale, { granularity: 'grapheme' });
  const letter = (w: string | undefined) =>
    w ? (segmenter.segment(w)[Symbol.iterator]().next().value?.segment ?? '') : '';
  return (letter(first) + letter(last)).toLocaleUpperCase(locale);
}

/** A person's or company's picture, with initials as a fallback. */
export function Avatar({ name, src, size = 'md', className, ...rest }: AvatarProps) {
  const locale = useLocale();
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const showImage = src !== undefined && failedSrc !== src;
  return (
    <span
      {...rest}
      role="img"
      aria-label={name}
      className={cx(styles.root, className)}
      data-size={size}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          className={styles.image}
          onError={() => {
            setFailedSrc(src);
          }}
        />
      ) : (
        initials(name, locale)
      )}
    </span>
  );
}
