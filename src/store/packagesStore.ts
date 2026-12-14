import { create } from 'zustand';

/** A package as published on pub.dev — nothing about it is stored in this repo. */
export interface DevPackage {
  /** Где опубликован. Сейчас только pub.dev; Go-модули и другие источники добавятся сюда же. */
  source: 'pub';
  name: string;
  sdk: 'flutter' | 'dart';
  repo: string | null;
  /** pub.dev summary, used when the package has no curated translation yet. */
  description: string;
  version: string;
  likes: number;
  downloads30d: number;
  /** ISO date of the latest release, null if pub.dev didn't report one. */
  published: string | null;
  /** pub.dev platform tags without the prefix: android, ios, web, windows, macos, linux. */
  platforms: string[];
  /** pub points, из 160. */
  points: number;
  /** SPDX-идентификатор, как его отдаёт pub.dev: bsd-3-clause, mit. */
  license: string | null;
  /** Последние 5 версий, новые сверху. */
  versions: { version: string; published: string | null }[];
}

export const PLATFORM_LABEL: Record<string, string> = {
  android: 'Android',
  ios: 'iOS',
  web: 'Web',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

interface PackagesState {
  packages: DevPackage[];
  loading: boolean;
  /** i18n key, so the UI can render it in the current language. */
  error: string | null;
  fetch: () => Promise<void>;
}

export const usePackagesStore = create<PackagesState>((set, get) => ({
  packages: [],
  loading: false,
  error: null,

  fetch: async () => {
    if (get().packages.length > 0) return;
    set({ loading: true, error: null });
    try {
      const res = await fetch('/api/packages');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json() as DevPackage[];
      set({ packages: data });
    } catch {
      set({ error: 'packages.loadError' });
    } finally {
      set({ loading: false });
    }
  },
}));
