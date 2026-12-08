import type { Issue } from './model.js';

export function formatIssue(issue: Issue): string {
  return issue.path === ''
    ? `${issue.file}: ${issue.message}`
    : `${issue.file}: ${issue.path}: ${issue.message}`;
}

/** Thrown with every problem found, never just the first. */
export class TokenError extends Error {
  readonly issues: readonly Issue[];

  constructor(issues: readonly Issue[]) {
    super(issues.map(formatIssue).join('\n'));
    this.name = 'TokenError';
    this.issues = issues;
  }
}
