/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */
import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { cardContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/card.js';
import { cx } from '../../internal/cx.js';
import { warnShim } from '../../internal/warn-deprecated.js';

export type CardPadding = PropValues<typeof cardContract, 'padding'>;
export type CardElement = PropValues<typeof cardContract, 'as'>;

export interface CardProps extends ComponentPropsWithRef<'div'> {
  /** Inner spacing of the parts. Default `md`. */
  padding?: CardPadding;
  as?: CardElement;
}

/** A surface that groups related content. */
export function Card({ padding = 'md', as = 'div', className, ...rest }: CardProps) {
  const Element = as as 'div';
  return <Element {...rest} className={cx(styles.root, className)} data-padding={padding} />;
}

export interface CardHeaderProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or menus at the end of the header. */
  actions?: ReactNode;
  /** Heading level of the title. Default 3. */
  headingLevel?: 2 | 3 | 4;
}

/**
 * @deprecated A children-only CardHeader (CardTitle, CardDescription, CardAction): use the
 * `title`, `description` and `actions` props. Removed in 2.0.0 (see COMPAT.md).
 */
export type LegacyCardHeaderProps = ComponentPropsWithRef<'div'> & { title?: undefined };

/** The card's title, with optional description and actions. */
export function CardHeader(props: CardHeaderProps | LegacyCardHeaderProps) {
  if (props.title === undefined) {
    warnShim('CardHeader.children');
    const { className, ...rest } = props as LegacyCardHeaderProps;
    return <div {...rest} className={cx(styles.legacyHeader, className)} />;
  }
  const { title, description, actions, headingLevel = 3, className, ...rest } = props;
  const Heading = `h${String(headingLevel)}` as 'h3';
  return (
    <div {...rest} className={cx(styles.header, className)}>
      <div className={styles.headerText}>
        <Heading className={styles.title}>{title}</Heading>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}

export function CardBody({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div {...rest} className={cx(styles.body, className)} />;
}

export function CardFooter({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div {...rest} className={cx(styles.footer, className)} />;
}

/** @deprecated Use the CardHeader `title` prop. Removed in 2.0.0 (see COMPAT.md). */
export function CardTitle({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('CardTitle');
  return <div {...rest} className={cx(styles.title, className)} />;
}

/** @deprecated Use the CardHeader `description` prop. Removed in 2.0.0 (see COMPAT.md). */
export function CardDescription({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('CardDescription');
  return <div {...rest} className={cx(styles.description, className)} />;
}

/** @deprecated Use the CardHeader `actions` prop. Removed in 2.0.0 (see COMPAT.md). */
export function CardAction({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('CardAction');
  return <div {...rest} className={cx(styles.legacyAction, className)} />;
}

/** @deprecated Use CardBody. Removed in 2.0.0 (see COMPAT.md). */
export function CardContent(props: ComponentPropsWithRef<'div'>) {
  warnShim('CardContent');
  return <CardBody {...props} />;
}
