import { defineContract } from '../contract.js';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

export const tabsContract = defineContract({
  name: 'Tabs',
  description:
    'Switch between views of the same context. Parts: TabsList, TabsTrigger, TabsContent.',
  parts: ['TabsList', 'TabsTrigger', 'TabsContent'],
  props: {
    value: { type: 'string', description: 'Controlled active tab.' },
    defaultValue: { type: 'string', description: 'Initial tab when uncontrolled.' },
    onValueChange: { type: 'function', description: 'Called with the new tab value.' },
    variant: {
      values: ['pill', 'line'],
      default: 'pill',
      description:
        'TabsList look: a segmented pill track, or `line` (underline) for dense page navigation.',
    },
  },
  example:
    '<Tabs defaultValue="a"><TabsList><TabsTrigger value="a">Genel</TabsTrigger></TabsList><TabsContent value="a">…</TabsContent></Tabs>',
});

export const scrollAreaContract = defineContract({
  name: 'ScrollArea',
  description: 'A bounded region that scrolls; labelled regions are keyboard focusable.',
  props: {
    maxHeight: { type: 'string', description: 'CSS length bounding the height.' },
    orientation: {
      values: ['vertical', 'horizontal', 'both'],
      default: 'vertical',
      description: 'Scroll axis.',
    },
    label: {
      type: 'string',
      description: 'Accessible name; makes the region focusable for keyboard scrolling.',
    },
  },
  example: '<ScrollArea maxHeight="20rem" label="Bildirimler">…</ScrollArea>',
});

export const tooltipContract = defineContract({
  name: 'Tooltip',
  description: 'A short hint shown on hover and focus of one focusable element.',
  props: {
    content: { type: 'node', required: true, description: 'The hint.' },
    side: { values: SIDES, default: 'top', description: 'Preferred side.' },
    children: { type: 'node', required: true, description: 'A single focusable element.' },
  },
  example:
    '<Tooltip content="Dışa aktar"><IconButton icon={Download} label="Dışa aktar" /></Tooltip>',
});

export const popoverContract = defineContract({
  name: 'Popover',
  description:
    'Non-modal floating content anchored to a trigger. Parts: PopoverTrigger, PopoverContent.',
  parts: ['PopoverTrigger', 'PopoverContent'],
  props: {
    open: { type: 'boolean', description: 'Controlled open state.' },
    onOpenChange: { type: 'function', description: 'Called with the new open state.' },
    side: { values: SIDES, default: 'bottom', description: 'PopoverContent preferred side.' },
    align: {
      values: ['center', 'start', 'end'],
      default: 'center',
      description: 'PopoverContent alignment.',
    },
    width: {
      values: ['md', 'sm', 'lg', 'auto'],
      default: 'md',
      description: 'PopoverContent width.',
    },
  },
  example:
    '<Popover><PopoverTrigger asChild><Button>Filtre</Button></PopoverTrigger><PopoverContent>…</PopoverContent></Popover>',
});

export const dropdownMenuContract = defineContract({
  name: 'DropdownMenu',
  description: 'A menu of actions opened from a trigger.',
  parts: [
    'DropdownMenuTrigger',
    'DropdownMenuContent',
    'DropdownMenuItem',
    'DropdownMenuCheckboxItem',
    'DropdownMenuLabel',
    'DropdownMenuSeparator',
  ],
  props: {
    open: { type: 'boolean', description: 'Controlled open state.' },
    onOpenChange: { type: 'function', description: 'Called with the new open state.' },
    tone: {
      values: ['default', 'danger'],
      default: 'default',
      description: 'DropdownMenuItem meaning.',
    },
    startIcon: { type: 'icon', description: 'DropdownMenuItem leading icon.' },
    shortcut: { type: 'string', description: 'DropdownMenuItem keyboard hint (display only).' },
  },
  example:
    '<DropdownMenu><DropdownMenuTrigger asChild><Button>İşlemler</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Düzenle</DropdownMenuItem></DropdownMenuContent></DropdownMenu>',
});

const MODAL_PROPS = {
  open: { type: 'boolean', description: 'Controlled open state.' },
  defaultOpen: { type: 'boolean', default: false, description: 'Initial state when uncontrolled.' },
  onOpenChange: { type: 'function', description: 'Called with the new open state.' },
  trigger: { type: 'node', description: 'Element that opens it; focus returns here on close.' },
  title: { type: 'node', required: true, description: 'Heading and accessible name.' },
  description: { type: 'node', description: 'Accessible description under the title.' },
  footer: { type: 'node', description: 'Actions at the bottom.' },
  dismissible: {
    type: 'boolean',
    default: true,
    description: 'False: no close button; Escape and outside clicks do nothing.',
  },
} as const;

export const dialogContract = defineContract({
  name: 'Dialog',
  description: 'A modal window for a focused task or confirmation.',
  props: {
    ...MODAL_PROPS,
    size: {
      values: ['md', 'sm', 'lg', 'xl', 'full'],
      default: 'md',
      description: 'Maximum width.',
    },
  },
  example:
    '<Dialog title="Siparişi sil" trigger={<Button>Sil</Button>} footer={<Button>Sil</Button>}>…</Dialog>',
});

export const sheetContract = defineContract({
  name: 'Sheet',
  description: 'A modal panel sliding in from an edge, for details and forms.',
  props: {
    ...MODAL_PROPS,
    side: {
      values: ['right', 'left', 'top', 'bottom'],
      default: 'right',
      description: 'Edge it slides from.',
    },
    size: {
      values: ['md', 'sm', 'lg'],
      default: 'md',
      description: 'Width (or height for top/bottom).',
    },
  },
  example: '<Sheet title="Müşteri" trigger={<Button>Aç</Button>}>…</Sheet>',
});
