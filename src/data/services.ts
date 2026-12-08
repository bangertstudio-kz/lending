// Услуги сайта: ключ — для текстов в локалях (services.<key>), slug — адрес страницы /services/<slug>.
// SERVICES — карточки главной и футер.
// ponytail: у десктопа пока своей иллюстрации нет — взята dev.png (ноутбук); появится — заменить.
export const SERVICES = [
  { key: 'mobile', slug: 'mobile-development', image: '/assets/services/mobile.png', footer: 'Mobile' },
  { key: 'desktop', slug: 'desktop-development', image: '/assets/services/dev.png', footer: 'Desktop' },
  { key: 'web', slug: 'web-development', image: '/assets/services/web.png', footer: 'Web' },
  { key: 'uiux', slug: 'ux-ui-design', image: '/assets/services/uiux.png', footer: 'UX/UI' },
  { key: 'dev', slug: 'development', image: '/assets/services/dev.png', footer: 'Development' },
] as const;

// Все страницы услуг: в выпадающем меню шапки есть ещё аудит, на главной его карточки нет.
export const ALL_SERVICES = [
  ...SERVICES,
  { key: 'audit', slug: 'system-audit', image: '/assets/services/audit.png', footer: 'Audit' },
] as const;

export type Service = (typeof ALL_SERVICES)[number];
