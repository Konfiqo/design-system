import { COMPAT_SHIMS } from '../compat/shims.js';

// Local to this module (not a global): the build has no Node types, and bundlers replace the
// literal `process.env.NODE_ENV`.
declare const process: { readonly env: { readonly NODE_ENV?: string } } | undefined;

const warned = new Set<string>();

/** Warns once per `id`, in development only. */
export function warnDeprecated(id: string, message: string): void {
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') return; // eslint-disable-line @typescript-eslint/prefer-optional-chain -- `process?.` throws where process is undeclared
  if (warned.has(id)) return;
  warned.add(id);
  console.warn(message);
}

/** Warns about a COMPAT_SHIMS row, naming its replacement and the version that removes it. */
export function warnShim(id: string): void {
  const shim = COMPAT_SHIMS.find((s) => s.id === id);
  if (!shim) throw new Error(`no compatibility shim "${id}"`);
  const version = shim.removeIn.slice(shim.removeIn.lastIndexOf('@') + 1);
  warnDeprecated(
    id,
    `${shim.legacy} is deprecated: use ${shim.replacement}. It will be removed in ${version}.`,
  );
}

/** Test hook: forget which warnings were shown. */
export function resetDeprecationWarnings(): void {
  warned.clear();
}
