'use client';
/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */

import { useState, type ComponentPropsWithRef } from 'react';
import type { avatarContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/avatar.js';
import { useLocale } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { warnShim } from '../../internal/warn-deprecated.js';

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

/**
 * @deprecated Avatar without `name` (a frame around AvatarImage and AvatarFallback): use the `name`
 * and `src` props. Removed in 2.0.0 (see COMPAT.md).
 */
export type LegacyAvatarProps = ComponentPropsWithRef<'span'> & {
  name?: undefined;
  size?: AvatarSize;
};

/** A person's or company's picture, with initials as a fallback. */
export function Avatar(props: AvatarProps | LegacyAvatarProps) {
  if (props.name === undefined) {
    warnShim('Avatar.children');
    const { size = 'md', className, ...rest } = props;
    return <span {...rest} className={cx(styles.root, className)} data-size={size} />;
  }
  return <NamedAvatar {...props} />;
}

function NamedAvatar({ name, src, size = 'md', className, ...rest }: AvatarProps) {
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

/** @deprecated Use the Avatar `src` prop. Removed in 2.0.0 (see COMPAT.md). */
export function AvatarImage({
  className,
  alt = '',
  onError,
  ...rest
}: ComponentPropsWithRef<'img'>) {
  warnShim('AvatarImage');
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      {...rest}
      alt={alt}
      className={cx(styles.image, className)}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}

/** @deprecated Use the Avatar `name` prop (initials). Removed in 2.0.0 (see COMPAT.md). */
export function AvatarFallback(props: ComponentPropsWithRef<'span'>) {
  warnShim('AvatarFallback');
  return <span {...props} />;
}
