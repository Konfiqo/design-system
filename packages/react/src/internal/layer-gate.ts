'use client';

import { useContext, useEffect, useRef, useState } from 'react';
import { DesignSystemContext } from './context.js';
import { useControllable } from './use-controllable.js';

/**
 * Decides when a layer (dialog, sheet, popover, select, menu, date picker) may take the screen,
 * e.g. a sandbox frame that must first cover its page. Tooltips do not ask.
 */
export interface LayerHost {
  /** Asked before the first layer opens. `true` lets it open; `false` keeps it closed. */
  acquire(): Promise<boolean>;
  /** Called once the last layer has closed and its exit animation has ended. */
  release(): void;
  /**
   * Optional: the host took the screen back on its own (e.g. its close button). The open layers
   * close through their `onOpenChange(false)`, and nothing is released. Returns an unsubscribe.
   */
  onRevoke?(listener: () => void): () => void;
}

/**
 * The provider's single hold on the screen. `count` is what keeps it: each layer asking to be
 * open, and each layer's content still on screen (open, or animating out).
 */
export class ScreenHold {
  private host: LayerHost | undefined;
  private count = 0;
  private held = false;
  private pending: Promise<boolean> | null = null;
  private unsubscribe: (() => void) | undefined;
  private readonly revokeListeners = new Set<() => void>();

  /** Set by the provider before any layer can ask. */
  setHost(host: LayerHost | undefined): void {
    if (host === this.host) return;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.host = host;
    this.unsubscribe = host?.onRevoke?.(() => {
      this.revoke();
    });
  }

  /** Tells a granted layer when the host takes the screen back. Returns an unsubscribe. */
  onRevoke(listener: () => void): () => void {
    this.revokeListeners.add(listener);
    return () => {
      this.revokeListeners.delete(listener);
    };
  }

  /** The host already freed the screen: forget the hold without a release, close the layers. */
  private revoke(): void {
    if (!this.held) return;
    this.held = false;
    for (const listener of [...this.revokeListeners]) listener();
  }

  /** A layer asks to open: true at once while held, else after the host answers. */
  claim(): Promise<boolean> {
    this.count += 1;
    if (this.held) return Promise.resolve(true);
    const host = this.host;
    if (!host) return Promise.resolve(false);
    this.pending ??= new Promise<boolean>((resolve) => {
      resolve(host.acquire());
    }).then(
      (granted) => {
        this.pending = null;
        if (granted) {
          this.held = true;
          // Everyone who asked may have gone while the host was answering.
          this.releaseIfIdle();
        }
        return granted;
      },
      () => {
        this.pending = null;
        return false;
      },
    );
    return this.pending;
  }

  /** Content that is on screen keeps the hold (never asks: it only mounts once granted). */
  enter(): void {
    this.count += 1;
  }

  leave(): void {
    this.count -= 1;
    // A layer that opens in the same commit as another closes keeps the hold.
    queueMicrotask(() => {
      this.releaseIfIdle();
    });
  }

  private releaseIfIdle(): void {
    if (this.count > 0 || !this.held) return;
    this.held = false;
    this.host?.release();
  }
}

/**
 * Returns the open state a layer may show: `requested` without a layer host; with one, only once
 * the host has granted the screen. A refusal calls `onDenied`.
 */
export function useLayerGate(requested: boolean, onDenied: () => void): boolean {
  const hold = useContext(DesignSystemContext).screenHold;
  const [granted, setGranted] = useState(false);
  const denied = useRef(onDenied);
  useEffect(() => {
    denied.current = onDenied;
  });
  useEffect(() => {
    if (!hold || !requested) return undefined;
    let live = true;
    let counted = true;
    let stopListening: (() => void) | undefined;
    void hold.claim().then((ok) => {
      if (!live) return;
      if (ok) {
        setGranted(true);
        stopListening = hold.onRevoke(() => {
          setGranted(false);
          denied.current();
        });
        return;
      }
      // A refused layer gives its count back at once: a controlled caller may keep `open` true.
      counted = false;
      hold.leave();
      denied.current();
    });
    return () => {
      live = false;
      stopListening?.();
      setGranted(false);
      if (counted) hold.leave();
    };
  }, [hold, requested]);
  return hold ? requested && granted : requested;
}

interface OpenState {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}

/**
 * Root props for a gated Radix layer. Without a layer host the caller's own props pass through
 * untouched; with one, the layer is controlled here so it stays closed until granted.
 */
export function useGatedOpen({ open, defaultOpen, onOpenChange }: OpenState): {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
} {
  const gated = useContext(DesignSystemContext).screenHold !== undefined;
  const [requested, setRequested] = useControllable(open, defaultOpen ?? false, onOpenChange);
  const effective = useLayerGate(requested, () => {
    setRequested(false);
  });
  if (gated) return { open: effective, onOpenChange: setRequested };
  return Object.fromEntries(
    Object.entries({ open, defaultOpen, onOpenChange }).filter(([, v]) => v !== undefined),
  );
}

/** Rendered inside a layer's content: keeps the hold while the content is on screen. */
export function LayerPresence(): null {
  const hold = useContext(DesignSystemContext).screenHold;
  useEffect(() => {
    if (!hold) return undefined;
    hold.enter();
    return () => {
      hold.leave();
    };
  }, [hold]);
  return null;
}
