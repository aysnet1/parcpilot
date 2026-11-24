import { Injectable, signal } from '@angular/core';
import coreFr from './fr.json';

export type SupportedLocale = 'fr' | 'ar' | 'en';
export type TranslationDict = Record<string, unknown>;
export type LocaleLoader = () => Promise<{ default: TranslationDict }>;

/**
 * Lightweight Signal-based runtime i18n service.
 * French (`fr`) is the default language. Each feature module registers its own
 * namespaced JSON dictionaries dynamically via its FeatureManifest.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly _locale = signal<SupportedLocale>('fr');
  private readonly _dictionaries = signal<Record<string, TranslationDict>>({
    core: coreFr as TranslationDict,
  });
  private readonly _loadedScopes = new Set<string>(['core:fr']);

  readonly locale = this._locale.asReadonly();

  setLocale(locale: SupportedLocale): void {
    this._locale.set(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }

  async registerScope(
    namespace: string,
    loaders: Partial<Record<SupportedLocale, LocaleLoader>>
  ): Promise<void> {
    const activeLocale = this._locale();
    const cacheKey = `${namespace}:${activeLocale}`;
    if (this._loadedScopes.has(cacheKey)) {
      return;
    }

    const loader = loaders[activeLocale] ?? loaders['fr'];
    if (!loader) {
      return;
    }

    const mod = await loader();
    this._dictionaries.update((current) => ({
      ...current,
      [namespace]: mod.default,
    }));
    this._loadedScopes.add(cacheKey);
  }

  translate(key: string): string {
    const [namespace, ...path] = key.split('.');
    const dict = this._dictionaries()[namespace];
    if (!dict || path.length === 0) {
      return key;
    }

    let cursor: unknown = dict;
    for (const segment of path) {
      if (cursor && typeof cursor === 'object' && segment in cursor) {
        cursor = (cursor as Record<string, unknown>)[segment];
      } else {
        return key;
      }
    }
    return typeof cursor === 'string' ? cursor : key;
  }
}
