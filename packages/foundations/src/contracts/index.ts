import type { ComponentContract } from '../contract.js';
import {
  checkboxContract,
  fieldContract,
  radioGroupContract,
  selectContract,
  switchContract,
  inputContract,
  labelContract,
  nativeSelectContract,
  textareaContract,
} from './forms.js';
import {
  alertContract,
  avatarContract,
  badgeContract,
  cardContract,
  emptyStateContract,
  progressContract,
  skeletonContract,
  tableContract,
} from './display.js';
import {
  dialogContract,
  dropdownMenuContract,
  popoverContract,
  scrollAreaContract,
  sheetContract,
  tabsContract,
  tooltipContract,
} from './overlays.js';
import { calendarContract, datePickerContract, dateRangePickerContract } from './dates.js';
import {
  appShellContract,
  breadcrumbsContract,
  pageContract,
  sidebarContract,
  topBarContract,
} from './shell.js';
import { buttonContract, iconButtonContract, spinnerContract } from './actions.js';
import {
  gridContract,
  separatorContract,
  stackContract,
  visuallyHiddenContract,
} from './layout.js';
import { headingContract, linkContract, textContract } from './typography.js';

export * from './actions.js';
export * from './display.js';
export * from './overlays.js';
export * from './dates.js';
export * from './shell.js';
export * from './forms.js';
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
  fieldContract,
  labelContract,
  inputContract,
  textareaContract,
  nativeSelectContract,
  checkboxContract,
  switchContract,
  radioGroupContract,
  selectContract,
  cardContract,
  badgeContract,
  alertContract,
  avatarContract,
  skeletonContract,
  progressContract,
  emptyStateContract,
  tableContract,
  tabsContract,
  scrollAreaContract,
  tooltipContract,
  popoverContract,
  dropdownMenuContract,
  dialogContract,
  sheetContract,
  calendarContract,
  datePickerContract,
  dateRangePickerContract,
  appShellContract,
  sidebarContract,
  topBarContract,
  breadcrumbsContract,
  pageContract,
]);
