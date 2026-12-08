/** Built-in strings components use for accessible names and status text. */
export interface Messages {
  readonly close: string;
  readonly loading: string;
  readonly openMenu: string;
  readonly previousMonth: string;
  readonly nextMonth: string;
  readonly selectDate: string;
  readonly clear: string;
  readonly toggleSidebar: string;
  readonly breadcrumb: string;
  readonly required: string;
  readonly opensInNewTab: string;
  readonly today: string;
  readonly selected: string;
  readonly calendarNavigation: string;
}

export type Locale = 'tr' | 'en';

export const MESSAGES: Readonly<Record<Locale, Messages>> = Object.freeze({
  tr: Object.freeze({
    close: 'Kapat',
    loading: 'Yükleniyor',
    openMenu: 'Menüyü aç',
    previousMonth: 'Önceki ay',
    nextMonth: 'Sonraki ay',
    selectDate: 'Tarih seçin',
    clear: 'Temizle',
    toggleSidebar: 'Kenar çubuğunu aç/kapat',
    breadcrumb: 'Konum',
    required: 'zorunlu',
    opensInNewTab: '(yeni sekmede açılır)',
    today: 'Bugün',
    selected: 'seçili',
    calendarNavigation: 'Takvim gezintisi',
  }),
  en: Object.freeze({
    close: 'Close',
    loading: 'Loading',
    openMenu: 'Open menu',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    selectDate: 'Select a date',
    clear: 'Clear',
    toggleSidebar: 'Toggle sidebar',
    breadcrumb: 'Breadcrumb',
    required: 'required',
    opensInNewTab: '(opens in a new tab)',
    today: 'Today',
    selected: 'selected',
    calendarNavigation: 'Calendar navigation',
  }),
});
