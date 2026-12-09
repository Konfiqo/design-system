/**
 * @konfiqo/react
 *
 * Accessible React components styled with design-token CSS variables (`--ds-*`).
 * Import `@konfiqo/react/styles.css` once, plus the tokens or a resolved theme.
 */
export { DesignSystemProvider } from './provider/design-system-provider.js';
export type { DesignSystemProviderProps } from './provider/design-system-provider.js';
export type { LayerHost } from './internal/layer-gate.js';
export { useLocale, useMessages, usePortalContainer } from './internal/context.js';
export type { Locale, Messages } from './internal/messages.js';

export { Separator } from './components/separator/separator.js';
export type { SeparatorOrientation, SeparatorProps } from './components/separator/separator.js';

export { Stack } from './components/stack/stack.js';
export type {
  StackAlign,
  StackDirection,
  StackElement,
  StackGap,
  StackJustify,
  StackProps,
} from './components/stack/stack.js';
export { Grid } from './components/grid/grid.js';
export type { GridColumns, GridGap, GridMinItemWidth, GridProps } from './components/grid/grid.js';
export { VisuallyHidden } from './components/visually-hidden/visually-hidden.js';
export type { VisuallyHiddenProps } from './components/visually-hidden/visually-hidden.js';
export { Heading } from './components/heading/heading.js';
export type { HeadingLevel, HeadingProps, HeadingSize } from './components/heading/heading.js';
export { Text } from './components/text/text.js';
export type {
  TextElement,
  TextProps,
  TextSize,
  TextTone,
  TextWeight,
} from './components/text/text.js';
export { Link } from './components/link/link.js';
export type { LinkProps } from './components/link/link.js';

export { Button } from './components/button/button.js';
export type { ButtonProps, ButtonSize, ButtonVariant } from './components/button/button.js';
export { IconButton } from './components/icon-button/icon-button.js';
export type { IconButtonProps } from './components/icon-button/icon-button.js';
export { Spinner } from './components/spinner/spinner.js';
export type { SpinnerProps, SpinnerSize } from './components/spinner/spinner.js';

export { Field } from './components/field/field.js';
export type { FieldProps } from './components/field/field.js';
export { Label } from './components/label/label.js';
export type { LabelProps } from './components/label/label.js';
export { Input } from './components/input/input.js';
export type { InputProps, InputSize } from './components/input/input.js';
export { Textarea } from './components/textarea/textarea.js';
export type { TextareaProps, TextareaResize } from './components/textarea/textarea.js';
export { NativeSelect } from './components/native-select/native-select.js';
export type {
  NativeSelectProps,
  NativeSelectSize,
  SelectOption,
} from './components/native-select/native-select.js';

export { Checkbox } from './components/checkbox/checkbox.js';
export type { CheckboxProps, CheckedState } from './components/checkbox/checkbox.js';
export { Switch } from './components/switch/switch.js';
export type { SwitchProps, SwitchSize } from './components/switch/switch.js';
export { RadioGroup } from './components/radio-group/radio-group.js';
export type {
  RadioGroupOrientation,
  RadioGroupProps,
  RadioOption,
} from './components/radio-group/radio-group.js';
export { Select } from './components/select/select.js';
export type { SelectGroup, SelectProps, SelectSize } from './components/select/select.js';

export { Card, CardBody, CardFooter, CardHeader } from './components/card/card.js';
export type {
  CardElement,
  CardHeaderProps,
  CardPadding,
  CardProps,
} from './components/card/card.js';
export { Badge } from './components/badge/badge.js';
export type { BadgeProps, BadgeTone, BadgeVariant } from './components/badge/badge.js';
export { Alert } from './components/alert/alert.js';
export type { AlertProps, AlertTone } from './components/alert/alert.js';
export { Avatar } from './components/avatar/avatar.js';
export type { AvatarProps, AvatarSize } from './components/avatar/avatar.js';
export { Skeleton } from './components/skeleton/skeleton.js';
export type { SkeletonProps, SkeletonShape } from './components/skeleton/skeleton.js';
export { Progress } from './components/progress/progress.js';
export type { ProgressProps, ProgressTone } from './components/progress/progress.js';
export { EmptyState } from './components/empty-state/empty-state.js';
export type { EmptyStateProps, EmptyStateSize } from './components/empty-state/empty-state.js';
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './components/table/table.js';
export type {
  TableAlign,
  TableCellProps,
  TableDensity,
  TableHeadProps,
  TableProps,
  TableRowProps,
  TableSort,
} from './components/table/table.js';

export { Tabs, TabsContent, TabsList, TabsTrigger } from './components/tabs/tabs.js';
export type { TabsListProps, TabsListVariant, TabsProps } from './components/tabs/tabs.js';
export { ScrollArea } from './components/scroll-area/scroll-area.js';
export type {
  ScrollAreaOrientation,
  ScrollAreaProps,
} from './components/scroll-area/scroll-area.js';
export { Tooltip } from './components/tooltip/tooltip.js';
export type { TooltipProps, TooltipSide } from './components/tooltip/tooltip.js';
export { Popover, PopoverContent, PopoverTrigger } from './components/popover/popover.js';
export type {
  PopoverAlign,
  PopoverContentProps,
  PopoverProps,
  PopoverSide,
  PopoverWidth,
} from './components/popover/popover.js';
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './components/dropdown-menu/dropdown-menu.js';
export type {
  DropdownMenuItemProps,
  DropdownMenuItemTone,
  DropdownMenuProps,
} from './components/dropdown-menu/dropdown-menu.js';
export { Dialog } from './components/dialog/dialog.js';
export type { DialogProps, DialogSize } from './components/dialog/dialog.js';
export type { ModalProps } from './components/dialog/modal.js';
export { Sheet } from './components/sheet/sheet.js';
export type { SheetProps, SheetSide, SheetSize } from './components/sheet/sheet.js';

export { Calendar } from './components/calendar/calendar.js';
export type {
  CalendarProps,
  DateRange,
  RangeCalendarProps,
  SingleCalendarProps,
} from './components/calendar/calendar.js';
export { DatePicker } from './components/date-picker/date-picker.js';
export type { DatePickerProps } from './components/date-picker/date-picker.js';
export type { PickerProps } from './components/date-picker/picker-frame.js';
export { DateRangePicker } from './components/date-range-picker/date-range-picker.js';
export type { DateRangePickerProps } from './components/date-range-picker/date-range-picker.js';

export { AppShell } from './components/app-shell/app-shell.js';
export type { AppShellProps } from './components/app-shell/app-shell.js';
export {
  Sidebar,
  SidebarGroup,
  SidebarItem,
  SidebarSection,
  SidebarTrigger,
} from './components/sidebar/sidebar.js';
export type {
  SidebarGroupProps,
  SidebarItemProps,
  SidebarProps,
  SidebarSectionProps,
  SidebarTriggerProps,
} from './components/sidebar/sidebar.js';
export { TopBar } from './components/top-bar/top-bar.js';
export type { TopBarProps } from './components/top-bar/top-bar.js';
export { Breadcrumbs } from './components/breadcrumbs/breadcrumbs.js';
export type { BreadcrumbItem, BreadcrumbsProps } from './components/breadcrumbs/breadcrumbs.js';
export { Page, PageBody, PageHeader } from './components/page/page.js';
export type { PageHeaderProps, PageLayout, PageProps, PageWidth } from './components/page/page.js';
export { useIsMobile, useShell } from './internal/shell-context.js';
export type { ShellState } from './internal/shell-context.js';

/* eslint-disable @typescript-eslint/no-deprecated -- re-exports of the deprecated names below */
/*
 * Deprecated: names kept for pages written against @konfiqo/ui. Each warns once in development
 * and is removed in 2.0.0; COMPAT.md lists the replacements.
 */
export { AlertDescription, AlertTitle } from './components/alert/alert.js';
export type { LegacyAlertVariant } from './components/alert/alert.js';
export { AvatarFallback, AvatarImage } from './components/avatar/avatar.js';
export type { LegacyAvatarProps } from './components/avatar/avatar.js';
export type { LegacyBadgeVariant } from './components/badge/badge.js';
export type { LegacyButtonSize, LegacyButtonVariant } from './components/button/button.js';
export { CardAction, CardContent, CardDescription, CardTitle } from './components/card/card.js';
export type { LegacyCardHeaderProps } from './components/card/card.js';
export {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from './components/dialog/legacy-parts.js';
export type { DialogContentProps, SheetContentProps } from './components/dialog/legacy-parts.js';
export type { LegacyDialogProps } from './components/dialog/dialog.js';
export type { LegacyDropdownMenuItemVariant } from './components/dropdown-menu/dropdown-menu.js';
export {
  Empty,
  EmptyAction,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from './components/empty-state/legacy-parts.js';
export { FieldDescription, FieldLabel, FieldMessage } from './components/field/field.js';
export type { LegacyFieldProps } from './components/field/field.js';
export type { LegacySheetProps } from './components/sheet/sheet.js';
