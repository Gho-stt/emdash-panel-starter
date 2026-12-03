import { getEmDashCollection, getEmDashEntry } from 'emdash';

/** Adnotacje edycji wizualnej EmDash – spread na element: {...ed(item.edit, 'pole')} */
export type Edit = Record<string, any> | undefined;

/** Pusty obiekt zamiast brakującej adnotacji – bezpieczny do {...spread}. */
export const ed = (edit: Edit, field?: string): Record<string, string> => (field ? edit?.[field] : edit) ?? {};

export type Item<T> = T & { id: string; edit: Edit };
type Data = Record<string, any>;

const items = (r: { entries: any[] }) => r.entries.map((e) => ({ ...(e.data as Data), id: e.data.id as string, edit: e.edit as Edit }));

/**
 * Cała treść strony głównej z EmDash (jedno zapytanie na kolekcję).
 * Świeża baza dostaje treści startowe z seed/seed.json przy pierwszym żądaniu.
 * Nowa kolekcja: dodaj ją w seed.json (lub w panelu → Typy treści), tutaj i w routeRules (tagi cache).
 */
export async function getContent() {
  const sorted = { orderBy: { kolejnosc: 'asc' as const } };
  const [strona, firma, uslugi, pakiety, faq] = await Promise.all([
    getEmDashEntry('strona', 'strona-glowna'),
    getEmDashEntry('dane_firmy', 'dane-firmy'),
    getEmDashCollection('uslugi', sorted),
    getEmDashCollection('pakiety', sorted),
    getEmDashCollection('faq', sorted),
  ]);

  const logo = (firma.entry?.data as Data | undefined)?.logo as { src?: string; meta?: { storageKey?: string } } | undefined;

  return {
    /** Teksty sekcji (pola z kolekcji „strona”) + adnotacje edycji */
    t: (strona.entry?.data ?? {}) as Data,
    tEdit: strona.entry?.edit as Edit,
    firma: { ...((firma.entry?.data ?? {}) as Data), edit: firma.entry?.edit as Edit },
    logoUrl: logo?.src ?? (logo?.meta?.storageKey ? `/_emdash/api/media/file/${logo.meta.storageKey}` : undefined),
    uslugi: items(uslugi),
    pakiety: items(pakiety).map((p) => ({ ...p, cechy: String(p.cechy ?? '').split('\n').map((x) => x.trim()).filter(Boolean) })),
    faq: items(faq),
    /** Tagi cache – strona ustawia je przez Astro.cache.set(), EmDash czyści je po publikacji */
    cacheHints: [strona, firma, uslugi, pakiety, faq].map((r: any) => r.cacheHint).filter(Boolean),
  };
}

export type Content = Awaited<ReturnType<typeof getContent>>;
