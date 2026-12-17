// Технологии студии: вкладка «Технологии» в шапке, каталог /technologies и посадочная /technologies/<slug>.
// Тексты — technologies.items.<slug> в локалях; кейсы технологии — cases.technologies в базе (те же slug).
// mono — две буквы на плитке вместо логотипа; services — slug услуг для блока «Где применяем»;
// pairs — slug технологий для «С чем сочетаем».

export const TECH_GROUPS = ['mobile', 'web', 'desktop', 'backend'] as const;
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
  tech('kafka', 'Kafka', 'Ka', 'backend', ['backend-api', 'business-automation'], ['go', 'nodejs', 'docker']),
  tech('redis', 'Redis', 'Rd', 'backend', ['backend-api', 'system-audit'], ['go', 'nodejs', 'postgresql']),
  tech('docker', 'Docker', 'Dk', 'backend', ['backend-api', 'support'], ['go', 'nodejs', 'postgresql', 'kafka']),
];

export const techBySlug = (slug: string) => TECHNOLOGIES.find((t) => t.slug === slug);
