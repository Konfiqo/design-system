import { composeStories } from '@storybook/react';
import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import { DesignSystemProvider } from '../src/index.js';
import { expectNoAxeViolations } from './axe.js';
import { rel, srcDir, walk } from './css-lint.js';

type StoryModule = Parameters<typeof composeStories>[0];
const files = walk(srcDir, (f) => f.endsWith('.stories.tsx')).sort();

describe('stories', () => {
  it('exist', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  for (const file of files) {
    describe(rel(file), () => {
      it('every story renders and passes axe', async () => {
        const stories = composeStories((await import(file)) as StoryModule);
        const entries = Object.entries(stories);
        expect(entries.length).toBeGreaterThan(0);
        for (const [name, composed] of entries) {
          const Story = composed as ComponentType;
          const { container, unmount } = render(
            <DesignSystemProvider>
              <Story />
            </DesignSystemProvider>,
          );
          await expectNoAxeViolations(container).catch((e: unknown) => {
            throw new Error(`${name}: ${String(e)}`);
          });
          unmount();
        }
      });
    });
  }
});
