// Технологии студии: вкладка «Технологии» в шапке, каталог /technologies и посадочная /technologies/<slug>.
// Тексты — technologies.items.<slug> в локалях; кейсы технологии — cases.technologies в базе (те же slug).
// mono — две буквы на плитке вместо логотипа; services — slug услуг для блока «Где применяем»;
// pairs — slug технологий для «С чем сочетаем».

export const TECH_GROUPS = ['mobile', 'web', 'desktop', 'backend', 'infra'] as const;
export type TechGroup = (typeof TECH_GROUPS)[number];

export interface Technology {
  slug: string;
  name: string;
  mono: string;
  group: TechGroup;
  services: string[];
  pairs: string[];
}

const tech = (slug: string, name: string, mono: string, group: TechGroup, services: string[], pairs: string[]): Technology => ({
  slug,
  name,
  mono,
  group,
  services,
  pairs,
});

export const TECHNOLOGIES: Technology[] = [
  tech('flutter', 'Flutter', 'Fl', 'mobile', ['mobile-development', 'desktop-development', 'mvp-development'], ['flutter-desktop', 'supabase', 'go', 'nodejs', 'swift', 'kotlin']),
  tech('swift', 'Swift / SwiftUI', 'Sw', 'mobile', ['mobile-development', 'support'], ['swiftui-macos', 'flutter', 'supabase', 'nodejs']),
  tech('kotlin', 'Kotlin / Compose', 'Kt', 'mobile', ['mobile-development', 'business-automation'], ['flutter', 'go', 'nodejs', 'postgresql']),
  tech('react-native', 'React Native', 'RN', 'mobile', ['mobile-development', 'support'], ['react', 'typescript', 'nodejs', 'supabase']),
  tech('react', 'React', 'Re', 'web', ['web-development', 'backend-api'], ['nextjs', 'typescript', 'nodejs', 'electron']),
  tech('nextjs', 'Next.js', 'Nx', 'web', ['web-development', 'mvp-development'], ['react', 'typescript', 'supabase', 'nodejs']),
  tech('typescript', 'TypeScript', 'TS', 'web', ['web-development', 'backend-api'], ['react', 'nextjs', 'nodejs', 'vue']),
  tech('vue', 'Vue / Nuxt', 'Vu', 'web', ['web-development', 'support'], ['typescript', 'nodejs', 'go', 'php']),
  tech('flutter-desktop', 'Flutter Desktop', 'FD', 'desktop', ['desktop-development', 'mobile-development'], ['flutter', 'supabase', 'go']),
  tech('swiftui-macos', 'SwiftUI (macOS)', 'Sx', 'desktop', ['desktop-development'], ['swift', 'flutter-desktop', 'supabase']),
  tech('electron', 'Electron', 'El', 'desktop', ['desktop-development', 'web-development'], ['react', 'typescript', 'vue', 'nodejs']),
  tech('nodejs', 'Node.js / NestJS', 'No', 'backend', ['backend-api', 'telegram-bots', 'business-automation'], ['typescript', 'postgresql', 'redis', 'kafka', 'docker']),
  tech('go', 'Go', 'Go', 'backend', ['backend-api', 'business-automation'], ['postgresql', 'redis', 'kafka', 'docker']),
  tech('php', 'PHP / Laravel', 'PH', 'backend', ['backend-api', 'legacy-migration', 'support'], ['postgresql', 'redis', 'docker', 'vue']),
  tech('supabase', 'Supabase', 'Sb', 'backend', ['mvp-development', 'backend-api'], ['postgresql', 'flutter', 'nextjs']),
  tech('postgresql', 'PostgreSQL', 'Pg', 'backend', ['backend-api', 'legacy-migration'], ['go', 'nodejs', 'supabase', 'redis']),
  tech('clickhouse', 'ClickHouse', 'CH', 'backend', ['backend-api', 'system-audit'], ['kafka', 'postgresql', 'go']),
  tech('docker', 'Docker', 'Dk', 'infra', ['backend-api', 'support'], ['kubernetes', 'ci-cd', 'go', 'nodejs', 'postgresql']),
  tech('kubernetes', 'Kubernetes', 'K8', 'infra', ['backend-api', 'system-audit', 'support'], ['docker', 'terraform', 'ci-cd']),
  tech('terraform', 'Terraform', 'Tf', 'infra', ['backend-api', 'system-audit'], ['kubernetes', 'ci-cd']),
  tech('ci-cd', 'CI/CD', 'CI', 'infra', ['development', 'support', 'mobile-development'], ['docker', 'kubernetes', 'terraform', 'flutter']),
  tech('kafka', 'Kafka', 'Ka', 'infra', ['backend-api', 'business-automation'], ['go', 'nodejs', 'docker']),
  tech('redis', 'Redis', 'Rd', 'infra', ['backend-api', 'system-audit'], ['go', 'nodejs', 'postgresql']),
];

/** Инструменты без своей страницы: только названия в каталоге. label — ключ заголовка в локалях. */
export const TECH_TOOLS = [
  { label: 'technologies.groups.mobile.short', names: ['Android Studio'] },
  { label: 'technologies.groups.web.short', names: ['JavaScript', 'Redux'] },
  { label: 'technologies.groups.infra.short', names: ['AWS', 'DigitalOcean', 'Ansible', 'GitLab CI', 'Jenkins', 'CircleCI', 'ELK', 'Sentry', 'Prometheus'] },
  { label: 'technologies.tools.design', names: ['Figma', 'Sketch', 'Adobe Illustrator', 'Adobe Photoshop'] },
  { label: 'technologies.tools.management', names: ['Jira', 'Slack', 'Trello', 'GitHub', 'Bitbucket'] },
];

export const techBySlug = (slug: string) => TECHNOLOGIES.find((t) => t.slug === slug);
