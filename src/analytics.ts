/**
 * Единая точка отправки событий в Яндекс.Метрику.
 *
 * Компоненты не зовут window.ym напрямую: счётчик грузится только после согласия
 * на cookie (loadMetrika), на сервере его нет вовсе, а имена целей
 * должны совпадать с теми, что заведены в интерфейсе Метрики. Поэтому все
 * идентификаторы живут здесь одним списком — переименование цели не
 * превращается в поиск строки по всему проекту.
 */

export const METRIKA_ID = 105997418;

declare global {
  interface Window {
    ym?: ((id: number, method: string, ...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
  }
}

const CONSENT_KEY = 'bangert_cookie_consent';

export type Consent = 'accepted' | 'declined';

export function getConsent(): Consent | null {
  try {
    return localStorage.getItem(CONSENT_KEY) as Consent | null;
  } catch {
    return null; // localStorage заблокирован политикой браузера
  }
}

export function setConsent(value: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // ignore
  }
  if (value === 'accepted') loadMetrika();
}

/** Забыть выбор: перезагрузка выгружает счётчик, и плашка спрашивает заново. */
export function resetConsent() {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    // ignore
  }
  // Свои cookie Метрики (_ym_*) ставит на домен второго уровня.
  const domain = window.location.hostname.split('.').slice(-2).join('.');
  for (const name of document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => n.startsWith('_ym'))) {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
  }
  window.location.reload();
}

/** Счётчик Метрики с Вебвизором. Только после согласия на cookie. */
export function loadMetrika() {
  if (window.ym) return;
  const ym: NonNullable<Window['ym']> = (...args) => {
    (ym.a ??= []).push(args);
  };
  ym.l = Date.now();
  window.ym = ym;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}`;
  document.head.appendChild(script);
  ym(METRIKA_ID, 'init', { ssr: true, webvisor: true, clickmap: true, ecommerce: 'dataLayer', accurateTrackBounce: true, trackLinks: true });
}

export const GOALS = {
  // Навигация
  navClick: 'nav_click',
  mobileMenuOpen: 'mobile_menu_open',
  logoClick: 'logo_click',
  langChange: 'lang_change',
  mobileScrollNext: 'mobile_scroll_next',
  servicesSearch: 'services_search',

  // Главная
  heroCtaConsultation: 'hero_cta_consultation',
  heroCtaWork: 'hero_cta_work',
  caseOpen: 'case_open',
  caseSiteOpen: 'case_site_open',
  casesViewAll: 'cases_view_all',
  devSolutionsCta: 'dev_solutions_cta',

  // Калькулятор
  calculatorCtaSubmit: 'calculator_cta_submit',
  calculatorAnalyzeStart: 'calculator_analyze_start',
  calculatorAnalyzeSuccess: 'calculator_analyze_success',
  calculatorAnalyzeError: 'calculator_analyze_error',
  calculatorStageSelect: 'calculator_stage_select',
  calculatorFeatureToggle: 'calculator_feature_toggle',
  calculatorFeatureCustomAdd: 'calculator_feature_custom_add',
  calculatorFileAttach: 'calculator_file_attach',

  // Заявка и контакты
  contactFormSubmit: 'contact_form_submit',
  contactFormSuccess: 'contact_form_success',
  contactFormError: 'contact_form_error',
  contactLinkClick: 'contact_link_click',
  footerEmailClick: 'footer_email_click',
  footerSocialClick: 'footer_social_click',

  // Пакеты
  packagePubClick: 'package_pub_click',
  packageGithubClick: 'package_github_click',
  packagesAllClick: 'packages_all_click',
} as const;

export type Goal = (typeof GOALS)[keyof typeof GOALS];

/** Параметры визита: Метрика принимает любой сериализуемый объект. */
export type GoalParams = Record<string, string | number | boolean>;

function send(method: string, ...args: unknown[]) {
  if (typeof window === 'undefined') return;
  // До согласия на cookie ym нет, и события никуда не уходят. После него
  // стаб копит вызовы в очередь, пока едет tag.js.
  window.ym?.(METRIKA_ID, method, ...args);
}

/** Достижение цели. Пустые параметры не шлём — в отчётах они лишний шум. */
export function trackGoal(goal: Goal, params?: GoalParams) {
  if (params && Object.keys(params).length > 0) {
    send('reachGoal', goal, params);
    return;
  }
  send('reachGoal', goal);
}

/** Параметры визита — например, вариант A/B-теста, чтобы строить отчёты в разрезе вариантов. */
export function trackParams(params: GoalParams) {
  send('params', params);
}

/**
 * Просмотр страницы при клиентском переходе. Счётчик сам считает только
 * первую загрузку, а тут SPA: без ручного hit весь маршрут после первого
 * клика сваливался бы в один просмотр.
 */
export function trackPageView(url: string) {
  send('hit', url);
}
