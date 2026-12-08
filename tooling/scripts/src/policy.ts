/**
 * Package boundary policy. This file is the executable form of
 * ARCHITECTURE.md §4 ("Package boundaries"): change both together.
 */

export type PackageKind = 'config' | 'tooling' | 'library' | 'app';

export interface PackagePolicy {
  readonly kind: PackageKind;
  /** Internal packages allowed in dependencies / peerDependencies. */
  readonly runtime: readonly string[];
  /** Extra internal packages allowed in devDependencies only (configs are always allowed). */
  readonly devOnly?: readonly string[];
}

export const CONFIG_PACKAGES = ['@konfiqo/typescript-config', '@konfiqo/eslint-config'] as const;

export const POLICY: Readonly<Record<string, PackagePolicy>> = {
  // Shared configuration: leaves, never published.
  '@konfiqo/typescript-config': { kind: 'config', runtime: [] },
  '@konfiqo/eslint-config': { kind: 'config', runtime: [] },

  // Build-time tooling. The token engine never ships inside a UI bundle.
  '@konfiqo/token-engine': { kind: 'library', runtime: [] },
  '@konfiqo/workspace-scripts': { kind: 'tooling', runtime: [] },

  // Token artifacts are produced by the engine at build time only.
  '@konfiqo/tokens': { kind: 'library', runtime: [], devOnly: ['@konfiqo/token-engine'] },
  '@konfiqo/assets': { kind: 'library', runtime: [] },
  '@konfiqo/foundations': { kind: 'library', runtime: ['@konfiqo/tokens'] },
  // Runtime theme resolution: embeds token data at build time, so no runtime dependencies
  // (the CommonJS API, the sandbox and React Native all import it).
  '@konfiqo/theme': { kind: 'library', runtime: [], devOnly: ['@konfiqo/tokens'] },

  // Platform layers. Web and native never depend on each other.
  '@konfiqo/icons-react': {
    kind: 'library',
    runtime: ['@konfiqo/tokens', '@konfiqo/foundations'],
  },
  '@konfiqo/icons-react-native': {
    kind: 'library',
    runtime: ['@konfiqo/tokens', '@konfiqo/foundations'],
  },
  '@konfiqo/react': {
    kind: 'library',
    runtime: ['@konfiqo/tokens', '@konfiqo/foundations', '@konfiqo/assets', '@konfiqo/icons-react'],
  },
  '@konfiqo/react-native': {
    kind: 'library',
    runtime: [
      '@konfiqo/tokens',
      '@konfiqo/foundations',
      '@konfiqo/assets',
      '@konfiqo/icons-react-native',
    ],
  },

  // Applications are leaves: nothing may depend on them.
  '@konfiqo/docs': {
    kind: 'app',
    runtime: [
      '@konfiqo/tokens',
      '@konfiqo/foundations',
      '@konfiqo/assets',
      '@konfiqo/theme',
      '@konfiqo/react',
      '@konfiqo/icons-react',
    ],
  },
  '@konfiqo/playground': {
    kind: 'app',
    runtime: [
      '@konfiqo/tokens',
      '@konfiqo/foundations',
      '@konfiqo/assets',
      '@konfiqo/react',
      '@konfiqo/icons-react',
    ],
  },
  '@konfiqo/mobile-playground': {
    kind: 'app',
    runtime: [
      '@konfiqo/tokens',
      '@konfiqo/foundations',
      '@konfiqo/assets',
      '@konfiqo/react-native',
      '@konfiqo/icons-react-native',
    ],
  },
};

/** Scripts every publishable library must define, so turbo can build and verify it alone. */
export const REQUIRED_LIBRARY_SCRIPTS = ['build', 'typecheck', 'lint', 'test', 'clean'] as const;
