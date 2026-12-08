import type { ComponentContract } from '../contract.js';
import { separatorContract } from './layout.js';

export { separatorContract };

/** Every component contract, in manifest order. Each area module appends its contracts here. */
export const CONTRACTS: readonly ComponentContract[] = Object.freeze([separatorContract]);
