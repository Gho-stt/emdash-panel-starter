# Wzór: Astro + EmDash (panel klienta) na serwer Node / VPS OVH

## Stack (przypięte wersje)
- astro 7.4.14 (`output: 'server'`) + @astrojs/node 11.1.15 (standalone), route cache `memoryCache()` + `routeRules`
- emdash 1.7.0: `sqlite({ url: 'file:./data/emdash.db' })`, `local({ directory: './data/uploads' })`, `toolbar: 'client'`, `authProviders: [google()]`, `admin.locales: ['pl']`
- tailwindcss 4.3.5 przez @tailwindcss/vite – konfiguracja tylko w CSS (`@theme`, `@utility` w `src/styles/global.css`). Bez `tailwind.config.js`.
- @astrojs/react 7.1.9 + react 19.3.1 (wymagane przez panel), nodemailer 10.6.3 (formularz)
- Node 24 (`.node-version`), wymagane >= 22.23.4

## Struktura
- `seed/seed.json` – kolekcje panelu i treści startowe (jedyne źródło treści domyślnych). Pola snake_case, `kolejnosc` do sortowania, `routable: false`.
- `src/lib/content.ts` – `getContent()` (wszystkie kolekcje strony głównej), helper `ed(edit, 'pole')` do adnotacji edycji wizualnej, `cacheHints`.
- `src/components/*.astro` – sekcje; każdy tekst z panelu ma `{...ed(...)}`. Nie na listach z wielu elementów (np. `cechy`).
- `src/pages/index.astro` – ekran „Strona w przygotowaniu”, dopóki panel nie jest skonfigurowany.
- `src/pages/api/kontakt.ts` – formularz → SMTP (`EMAIL_SMTP_*`, `CONTACT_TO`), honeypot `website`.
- `plugins/podglad` – wtyczka panelu: strona „Podgląd strony / edycja live” + mini-podgląd w edytorze. Mapowanie kolekcja → sekcja w `SECTION` (admin.tsx). Bez Kumo, style inline.
- `src/live.config.ts` – boilerplate EmDash, nie zmieniać.
- `deploy/` – `deploy.sh` (pull, build, PM2), `backup.sh` (VACUUM INTO + tar), `nginx.conf`; `ecosystem.config.cjs` (PM2); `.github/workflows/deploy.yml`.
- `data/` – baza i pliki klienta, poza gitem.

## Zasady
- Nowa kolekcja: seed.json + content.ts + `cached.tags` w astro.config.mjs (+ `SECTION` w podglądzie).
- Po zmianach: `npm run build`, test lokalnie (`npm run dev` + dev-bypass), mobile 390 px i desktop.
- Sekrety tylko w `.env` na serwerze / w sekretach GitHuba – nigdy w kodzie ani w rozmowie.
- Dokumentacja EmDash: repo `emdash-cms/emdash`, `docs/src/content/docs` (deployment/nodejs, guides/preview, querying-content, route-caching, seed-files, field-types).
