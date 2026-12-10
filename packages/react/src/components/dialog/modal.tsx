'use client';

import { useRef, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { X } from '@konfiqo/icons-react';
import styles from '../../generated/styles/modal.js';
import { usePortalContainer, useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { LayerPresence, useGatedOpen } from '../../internal/layer-gate.js';
import { IconButton } from '../icon-button/icon-button.js';

/** Props shared by Dialog and Sheet. */
export interface ModalProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens it; focus returns here on close. */
  trigger?: ReactElement;
  /** Heading and accessible name. */
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  /** False: no close button; Escape and outside clicks do nothing. Default true. */
  dismissible?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

interface ModalFrameProps extends ModalProps {
  kind: 'dialog' | 'sheet';
  data: Record<`data-${string}`, string>;
}

const prevent = (event: Event) => {
  event.preventDefault();
};

/** Radix Dialog with our header/body/footer layout; used by Dialog and Sheet. */
type AutoFocusHandler = (event: Event) => void;

/**
 * Focus return for modals opened by something other than a Radix Trigger (a controlled `open`):
 * Radix only refocuses its own trigger, so remember what had focus when the modal opened and
 * return there if it is still in the document.
 */
export function useReturnFocus(
  onOpenAutoFocus?: AutoFocusHandler,
  onCloseAutoFocus?: AutoFocusHandler,
): { onOpenAutoFocus: AutoFocusHandler; onCloseAutoFocus: AutoFocusHandler } {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (event) => {
      const active =
        event.target instanceof Node ? event.target.ownerDocument?.activeElement : null;
      opener.current =
        active instanceof HTMLElement && active !== active.ownerDocument.body ? active : null;
      onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus: (event) => {
      onCloseAutoFocus?.(event);
      if (event.defaultPrevented) return;
      const target = opener.current;
      opener.current = null;
      if (target?.isConnected) {
        event.preventDefault();
        target.focus();
      }
    },
  };
}

export function ModalFrame({
  kind,
  data,
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  footer,
  dismissible = true,
  children,
  className,
  style,
}: ModalFrameProps) {
  const container = usePortalContainer();
  const messages = useMessages();
  const returnFocus = useReturnFocus();
  const state = useGatedOpen({ open, defaultOpen, onOpenChange });
  const lock = dismissible
    ? {}
    : { onEscapeKeyDown: prevent, onPointerDownOutside: prevent, onInteractOutside: prevent };
  return (
    <DialogPrimitive.Root {...state}>
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay className={styles.overlay} />
        <DialogPrimitive.Content
          {...lock}
          {...returnFocus}
          aria-modal="true"
          {...data}
          // No description: tell Radix so instead of letting it point at a missing element.
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cx(styles.content, styles[kind], className)}
          style={style}
        >
          <div className={styles.header}>
            <div className={styles.headerText}>
              <DialogPrimitive.Title className={styles.title}>{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className={styles.description}>
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            {dismissible ? (
              <DialogPrimitive.Close asChild>
                <IconButton
                  icon={X}
                  label={messages.close}
                  variant="ghost"
                  className={styles.close}
                />
              </DialogPrimitive.Close>
            ) : null}
          </div>
          {children === undefined ? null : <div className={styles.body}>{children}</div>}
          {footer ? <div className={styles.footer}>{footer}</div> : null}
          <LayerPresence />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
