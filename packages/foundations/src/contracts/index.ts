import type { ComponentContract } from '../contract.js';
import { buttonContract, iconButtonContract, spinnerContract } from './actions.js';
import {
  gridContract,
  separatorContract,
  stackContract,
  visuallyHiddenContract,
} from './layout.js';
import { headingContract, linkContract, textContract } from './typography.js';

export * from './actions.js';
export * from './layout.js';
export * from './typography.js';

/** Every component contract, in manifest order. Each area module appends its contracts here. */
export const CONTRACTS: readonly ComponentContract[] = Object.freeze([
  stackContract,
  gridContract,
  separatorContract,
  visuallyHiddenContract,
  headingContract,
  textContract,
  linkContract,
  buttonContract,
  iconButtonContract,
  spinnerContract,
]);
