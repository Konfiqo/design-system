import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { cardContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/card.js';
import { cx } from '../../internal/cx.js';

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

export function CardHeader({
  title,
  description,
  actions,
  headingLevel = 3,
  className,
  ...rest
}: CardHeaderProps) {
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
