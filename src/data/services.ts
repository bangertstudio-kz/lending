// Услуги сайта: ключ — для текстов в локалях (services.<key>), slug — адрес страницы /services/<slug>.
// SERVICES — карточки главной и футер. platforms — строки из cases.platforms: по ним страница услуги
// показывает карточки платформ и вкладки кейсов; пусто — все кейсы без вкладок.
// group — колонка в меню услуг шапки (services.menu.<group>).
// ponytail: у десктопа пока своей иллюстрации нет — взята dev.png (ноутбук); появится — заменить.
export const SERVICES = [
  { key: 'mobile', group: 'build', slug: 'mobile-development', image: '/assets/services/mobile.png', footer: 'Mobile', platforms: ['iOS', 'Android'] },
  { key: 'desktop', group: 'build', slug: 'desktop-development', image: '/assets/services/dev.png', footer: 'Desktop', platforms: ['macOS', 'Windows'] },
  { key: 'web', group: 'build', slug: 'web-development', image: '/assets/services/web.png', footer: 'Web', platforms: ['Web', 'Telegram'] },
  { key: 'uiux', group: 'grow', slug: 'ux-ui-design', image: '/assets/services/uiux.png', footer: 'UX/UI', platforms: [] },
  { key: 'dev', group: 'build', slug: 'development', image: '/assets/services/dev.png', footer: 'Development', platforms: [] },
] as const;

// Услуги из меню без карточки на главной. caseIds — какие кейсы показать на странице (без него — все).
// ponytail: своих иллюстраций у них нет — взяты картинки ближайших услуг; появятся — заменить.
const EXTRA_SERVICES = [
  { key: 'telegram', group: 'build', slug: 'telegram-bots', image: '/assets/services/web.png', footer: 'Telegram', platforms: ['Telegram'] },
  { key: 'mvp', group: 'build', slug: 'mvp-development', image: '/assets/services/dev.png', footer: 'MVP', platforms: [] },
  { key: 'backend', group: 'build', slug: 'backend-api', image: '/assets/services/dev.png', footer: 'Backend', platforms: [] },
  { key: 'support', group: 'grow', slug: 'support', image: '/assets/services/audit.png', footer: 'Support', platforms: [] },
  { key: 'migration', group: 'grow', slug: 'legacy-migration', image: '/assets/services/audit.png', footer: 'Migration', platforms: [] },
  { key: 'automation', group: 'grow', slug: 'business-automation', image: '/assets/services/dev.png', footer: 'Automation', platforms: [], caseIds: ['request', 'manovermetal', 'ladim'] },
  { key: 'ai', group: 'grow', slug: 'ai-integration', image: '/assets/services/uiux.png', footer: 'AI', platforms: [], caseIds: ['cookmyfridge', 'pings'] },
] as const;

// Все страницы услуг: в выпадающем меню шапки есть ещё аудит, на главной его карточки нет.
export const ALL_SERVICES = [
  ...SERVICES,
  { key: 'audit', group: 'grow', slug: 'system-audit', image: '/assets/services/audit.png', footer: 'Audit', platforms: [] },
  ...EXTRA_SERVICES,
] as const;

export type Service = (typeof ALL_SERVICES)[number];

export const SERVICE_GROUPS = ['build', 'grow'] as const;

// Ниши кейсов: значения cases.niche в базе, подписи — services.niches.<key> в локалях.
export const NICHES = ['marketplace', 'social', 'music', 'health', 'productivity', 'education', 'b2b', 'ads', 'saas', 'ai'] as const;
