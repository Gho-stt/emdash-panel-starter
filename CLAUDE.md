# Wzór: Astro + EmDash (panel klienta) na serwer Node / VPS OVH

## Stack (przypięte wersje)
- astro 7.4.14 (`output: 'server'`) + @astrojs/node 11.1.15 (standalone), route cache `memoryCache()` + `routeRules`
- emdash 1.7.0: `sqlite({ url: 'file:./data/emdash.db' })`, `local({ directory: './data/uploads' })`, `toolbar: 'client'`, `authProviders: [google()]`, `admin.locales: ['pl']`
- tailwindcss 4.3.5 przez @tailwindcss/vite – konfiguracja tylko w CSS (`@theme`, `@utility` w `src/styles/global.css`). Bez `tailwind.config.js`.
- @astrojs/react 7.1.9 + react 19.3.1 (wymagane przez panel), nodemailer 10.6.3 (formularz)
- Node 24 (`.node-version`), wymagane >= 22.23.4

## Struktura
- `seed/seed.json` – kolekcje panelu i treści startowe (jedyne źródło treści domyślnych). Pola snake_case, `kolejnosc` do sortowania, `routable: false`.
- Biblioteka sekcji: kolekcja `sekcje` (jeden wpis = jedna sekcja: `typ`, `widoczna`, `kolejnosc`, `menu`, `nadtytul`, `tytul`, `opis`, `przycisk`, `przycisk_link`, `zdjecie`). Rodzaje: hero, uslugi, o_nas, realizacje, opinie, zespol, cennik, cta, faq, kontakt, mapa. Listy wpisów: `uslugi`, `pakiety`, `realizacje`, `opinie`, `zespol`, `faq`. Ustawienia: `dane_firmy` (logo, kontakt, godziny, social), `seo` (tytuł/opis Google, obrazek OG).
- `src/lib/content.ts` – `getContent()`: widoczne sekcje w kolejności, `menu` (z pola „Nazwa w menu”), `cta` nagłówka, listy; sekcja z pustą listą się nie pokazuje. `ed(edit, 'pole')` do edycji wizualnej, `imageUrl()`, `linkPrzycisku()` (tylko #, /, http(s), tel:, mailto:).
- `src/components/sekcje/*.astro` – po jednym komponencie na rodzaj sekcji (props `s`, `content`), wspólne `Naglowek.astro` i `Przycisk.astro`. Każdy tekst z panelu ma `{...ed(...)}`, `<section>` ma `{...ed(s.edit)}` (mini-podgląd podświetla sekcję). Zdjęcia przez `Image` z `emdash/ui`.
- `src/pages/index.astro` – mapa rodzaj → komponent (`KOMPONENTY`); ekran „Strona w przygotowaniu”, dopóki panel nie jest skonfigurowany.
- `astro.config.mjs` → `i18n: { defaultLocale: 'pl' }` – wymagane, inaczej nowe wpisy z panelu dostają język „English”.
- `src/pages/api/kontakt.ts` – formularz → SMTP (`EMAIL_SMTP_*`, `CONTACT_TO`), honeypot `website`.
- `plugins/podglad` – wtyczka panelu: strona „Podgląd strony / edycja live” + mini-podgląd w edytorze. Mapowanie kolekcja → sekcja w `SECTION` (admin.tsx). Bez Kumo, style inline.
- `src/live.config.ts` – boilerplate EmDash, nie zmieniać.
- `deploy/` – `deploy.sh` (pull, build, PM2), `backup.sh` (VACUUM INTO + tar), `nginx.conf`; `ecosystem.config.cjs` (PM2); `.github/workflows/deploy.yml`.
- `data/` – baza i pliki klienta, poza gitem.

## Zasady
- Nowy projekt: zostaw w seed.json tylko potrzebne sekcje (wpisy w `content.sekcje`) i ich kolekcje list; reszta kodu może zostać.
- Nowy rodzaj sekcji: komponent w `components/sekcje`, wpis w `KOMPONENTY` (index.astro), `TYPY_SEKCJI` (content.ts) i opcje pola `typ` (seed.json).
- Nowa kolekcja: seed.json + content.ts + `cached.tags` w astro.config.mjs (+ `SECTION` w podglądzie).
- Zmiana seed.json działa tylko na świeżej bazie (lokalnie: usuń `data/emdash.db*`).
- Po zmianach: `npm run build`, test lokalnie (`npm run dev` + dev-bypass), mobile 390 px i desktop.
- Sekrety tylko w `.env` na serwerze / w sekretach GitHuba – nigdy w kodzie ani w rozmowie.
- Dokumentacja EmDash: repo `emdash-cms/emdash`, `docs/src/content/docs` (deployment/nodejs, guides/preview, querying-content, route-caching, seed-files, field-types).
