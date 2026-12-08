import { defineContract } from '../contract.js';
import { TONES } from '../scales.js';

export const cardContract = defineContract({
  name: 'Card',
  description: 'A surface that groups related content. Header, body and footer are parts.',
  parts: ['CardHeader', 'CardBody', 'CardFooter'],
  props: {
    padding: {
      values: ['md', 'none', 'sm', 'lg'],
      default: 'md',
      description: 'Inner spacing of the parts.',
    },
    as: { values: ['div', 'section', 'article'], default: 'div', description: 'Rendered element.' },
  },
  example: '<Card><CardHeader title="Gelir" description="Bu ay" /><CardBody>…</CardBody></Card>',
});

export const badgeContract = defineContract({
  name: 'Badge',
  description: 'A short status or category label.',
  props: {
    tone: { values: TONES, default: 'neutral', description: 'Meaning color.' },
    variant: { values: ['soft', 'outline', 'solid'], default: 'soft', description: 'Emphasis.' },
  },
  example: '<Badge tone="success">Ödendi</Badge>',
});

export const alertContract = defineContract({
  name: 'Alert',
  description: 'An inline message about the page or a section. Danger and warning are announced.',
  props: {
    tone: {
      values: ['info', 'neutral', 'success', 'warning', 'danger'],
      default: 'info',
      description: 'Meaning color and icon.',
    },
    title: { type: 'node', description: 'Short headline.' },
    children: { type: 'node', description: 'Message body.' },
    action: { type: 'node', description: 'A button or link placed at the end.' },
  },
  example: '<Alert tone="danger" title="Kaydedilemedi">Bağlantı koptu.</Alert>',
});

export const avatarContract = defineContract({
  name: 'Avatar',
  description: "A person's or company's picture, with initials as a fallback.",
  props: {
    name: { type: 'string', required: true, description: 'Full name: alt text and initials.' },
    src: { type: 'string', description: 'Image URL.' },
    size: { values: ['md', 'sm', 'lg'], default: 'md', description: 'Diameter.' },
  },
  example: '<Avatar name="Ayşe Yılmaz" />',
});

export const skeletonContract = defineContract({
  name: 'Skeleton',
  description: 'A placeholder shape shown while content loads (hidden from assistive technology).',
  props: {
    shape: {
      values: ['rect', 'text', 'circle'],
      default: 'rect',
      description: 'Outline of the placeholder.',
    },
    width: { type: 'string', description: 'CSS length.' },
    height: { type: 'string', description: 'CSS length.' },
  },
  example: '<Skeleton shape="text" width="60%" />',
});

export const progressContract = defineContract({
  name: 'Progress',
  description: 'A progress bar; indeterminate without a value.',
  props: {
    value: { type: 'number', description: 'Current value; omit for indeterminate.' },
    max: { type: 'number', default: 100, description: 'Maximum value.' },
    label: { type: 'string', required: true, description: 'Accessible name.' },
    tone: {
      values: ['brand', 'success', 'warning', 'danger'],
      default: 'brand',
      description: 'Bar color.',
    },
  },
  example: '<Progress label="Yükleme" value={40} />',
});

export const emptyStateContract = defineContract({
  name: 'EmptyState',
  description: 'Explains an empty list or result and offers the next step.',
  props: {
    title: { type: 'node', required: true, description: 'What is empty.' },
    description: { type: 'node', description: 'Why, or what to do.' },
    icon: { type: 'icon', description: 'Illustrative icon.' },
    action: { type: 'node', description: 'Primary next step.' },
    size: {
      values: ['md', 'sm'],
      default: 'md',
      description: 'Spacing; `sm` inside cards and panels.',
    },
  },
  example: '<EmptyState title="Sipariş yok" action={<Button>Yeni sipariş</Button>} />',
});

export const tableContract = defineContract({
  name: 'Table',
  description: 'A data table that scrolls horizontally when it does not fit.',
  parts: [
    'TableCaption',
    'TableHeader',
    'TableBody',
    'TableFooter',
    'TableRow',
    'TableHead',
    'TableCell',
  ],
  props: {
    density: {
      values: ['comfortable', 'compact'],
      default: 'comfortable',
      description: 'Row height.',
    },
    striped: { type: 'boolean', default: false, description: 'Alternate row background.' },
    stickyHeader: {
      type: 'boolean',
      default: false,
      description: 'Keep the header visible while scrolling.',
    },
  },
  example:
    '<Table><TableHeader><TableRow><TableHead>Ad</TableHead></TableRow></TableHeader>…</Table>',
});
