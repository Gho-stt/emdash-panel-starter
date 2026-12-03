import { getEmDashCollection, getEmDashEntry } from 'emdash';

/** Adnotacje edycji wizualnej EmDash – spread na element: {...ed(item.edit, 'pole')} */
export type Edit = Record<string, any> | undefined;

/** Pusty obiekt zamiast brakującej adnotacji – bezpieczny do {...spread}. */
export const ed = (edit: Edit, field?: string): Record<string, string> => (field ? edit?.[field] : edit) ?? {};

export type Item<T> = T & { id: string; edit: Edit };
type Data = Record<string, any>;

/** Wartość pola „image” z EmDash (do <Image image={...} /> z emdash/ui) */
export type ImageValue = { src?: string; alt?: string; width?: number; height?: number; meta?: { storageKey?: string } } | undefined;

/** Bezpośredni adres pliku z pola „image” (np. do og:image albo <img> bez optymalizacji) */
export const imageUrl = (img: ImageValue) => img?.src ?? (img?.meta?.storageKey ? `/_emdash/api/media/file/${img.meta.storageKey}` : undefined);

/** Rodzaje sekcji – wartości pola „typ” w kolekcji „sekcje” (seed.json). Każdy ma komponent w src/components/sekcje. */
export const TYPY_SEKCJI = ['hero', 'uslugi', 'o_nas', 'realizacje', 'opinie', 'zespol', 'cennik', 'cta', 'faq', 'kontakt', 'mapa'] as const;
export type TypSekcji = (typeof TYPY_SEKCJI)[number];

export type Sekcja = Item<{
  typ: TypSekcji;
  /** id elementu <section> – kotwica w menu (#uslugi) */
  anchor: string;
  nazwa: string;
  widoczna: boolean;
  menu?: string;
  nadtytul?: string;
  tytul: string;
  opis?: string;
  przycisk?: string;
  przycisk_link?: string;
  zdjecie?: ImageValue;
}>;

const items = (r: { entries: any[] }) => r.entries.map((e) => ({ ...(e.data as Data), id: e.data.id as string, edit: e.edit as Edit }));

const SOCIAL = ['facebook', 'instagram', 'linkedin', 'youtube', 'tiktok'] as const;

/**
 * Cała treść strony głównej z EmDash (jedno zapytanie na kolekcję).
 * Świeża baza dostaje treści startowe z seed/seed.json przy pierwszym żądaniu.
 * Nowa kolekcja: dodaj ją w seed.json (lub w panelu → Typy treści), tutaj i w astro.config.mjs (tagi cache).
 */
export async function getContent() {
  const sorted = { orderBy: { kolejnosc: 'asc' as const } };
  const [sekcje, firma, seo, uslugi, pakiety, faq, realizacje, opinie, zespol] = await Promise.all([
    getEmDashCollection('sekcje', sorted),
    getEmDashEntry('dane_firmy', 'dane-firmy'),
    getEmDashEntry('seo', 'seo'),
    getEmDashCollection('uslugi', sorted),
    getEmDashCollection('pakiety', sorted),
    getEmDashCollection('faq', sorted),
    getEmDashCollection('realizacje', sorted),
    getEmDashCollection('opinie', sorted),
    getEmDashCollection('zespol', sorted),
  ]);

  const f = (firma.entry?.data ?? {}) as Data;
  const listy = {
    uslugi: items(uslugi),
    pakiety: items(pakiety).map((p) => ({ ...p, cechy: String(p.cechy ?? '').split('\n').map((x) => x.trim()).filter(Boolean) })),
    faq: items(faq),
    realizacje: items(realizacje).filter((r) => imageUrl(r.zdjecie)),
    opinie: items(opinie),
    zespol: items(zespol),
  };

  // Sekcja z listą wpisów (np. opinie) bez żadnego wpisu nie pokazuje się – nie zostawiamy pustego nagłówka
  const pusta: Partial<Record<TypSekcji, boolean>> = {
    uslugi: !listy.uslugi.length,
    cennik: !listy.pakiety.length,
    faq: !listy.faq.length,
    realizacje: !listy.realizacje.length,
    opinie: !listy.opinie.length,
    zespol: !listy.zespol.length,
    mapa: !f.adres,
  };

  const uzyte = new Set<string>();
  const wszystkie = items(sekcje).map((s) => {
    // Kotwica = rodzaj sekcji (#uslugi), nagłówek to #top; druga sekcja tego samego rodzaju dostaje -2, -3…
    let anchor = s.typ === 'hero' ? 'top' : String(s.typ);
    for (let i = 2; uzyte.has(anchor); i++) anchor = `${s.typ}-${i}`;
    uzyte.add(anchor);
    return { ...s, anchor } as Sekcja;
  });
  const widoczne = wszystkie.filter((s) => s.widoczna !== false && (TYPY_SEKCJI as readonly string[]).includes(s.typ) && !pusta[s.typ]);
  const hero = widoczne.find((s) => s.typ === 'hero');
  const kontakt = widoczne.find((s) => s.typ === 'kontakt');

  return {
    /** Widoczne sekcje strony głównej w kolejności z panelu */
    sekcje: widoczne,
    /** Pozycje menu: widoczne sekcje z wypełnioną „Nazwą w menu” */
    menu: widoczne.filter((s) => s.menu?.trim()).map((s) => ({ label: s.menu!.trim(), href: `/#${s.anchor}` })),
    /** Główny przycisk w nagłówku strony – z sekcji „hero”, a bez niej do kontaktu */
    cta: hero?.przycisk
      ? { label: hero.przycisk, href: linkPrzycisku(hero.przycisk_link) }
      : kontakt ? { label: 'Kontakt', href: `/#${kontakt.anchor}` } : undefined,
    firma: { ...f, edit: firma.entry?.edit as Edit },
    logoUrl: imageUrl(f.logo),
    social: SOCIAL.filter((k) => f[k]).map((k) => ({ name: k, href: String(f[k]) })),
    seo: { ...((seo.entry?.data ?? {}) as Data), obrazUrl: imageUrl((seo.entry?.data as Data | undefined)?.obraz) },
    ...listy,
    /** Tagi cache – strona ustawia je przez Astro.cache.set(), EmDash czyści je po publikacji */
    cacheHints: [sekcje, firma, seo, uslugi, pakiety, faq, realizacje, opinie, zespol].map((r: any) => r.cacheHint).filter(Boolean),
  };
}

/** Link przycisku z panelu: „#kontakt” działa też z podstron (→ „/#kontakt”), puste → kontakt */
export function linkPrzycisku(link?: string) {
  const l = String(link ?? '').trim();
  if (!l) return '/#kontakt';
  if (l.startsWith('#')) return `/${l}`;
  // Tylko bezpieczne rodzaje linków (bez javascript: itp.)
  return /^(\/|https?:\/\/|tel:|mailto:)/i.test(l) ? l : '/#kontakt';
}

export type Content = Awaited<ReturnType<typeof getContent>>;
