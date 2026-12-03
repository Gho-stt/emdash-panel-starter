// @ts-check
import { defineConfig, memoryCache } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import emdash, { local } from 'emdash/astro';
import { sqlite } from 'emdash/db';
import { google } from 'emdash/auth/providers/google';
import { podglad } from '@kacper/emdash-podglad';
import { mkdirSync } from 'node:fs';

// SQLite nie tworzy brakujących katalogów – baza i wgrane pliki lądują w data/
mkdirSync('./data/uploads', { recursive: true });

// Docelowy adres strony (canonical, OG). Na serwerze ustaw też EMDASH_SITE_URL w .env.
const SITE_URL = 'https://twojadomena.pl';

// Strony renderowane z bazy i trzymane w cache serwera. EmDash czyści cache po publikacji
// (tagi = nazwy kolekcji), więc zmiany z panelu widać od razu.
const cached = { maxAge: 3600, swr: 86_400, tags: ['sekcje', 'uslugi', 'pakiety', 'faq', 'realizacje', 'opinie', 'zespol', 'dane_firmy', 'seo', 'emdash:settings', 'all'] };

export default defineConfig({
  site: SITE_URL,
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  cache: { provider: memoryCache() },
  // Język treści: bez tego EmDash zapisuje nowe wpisy z panelu jako „English”, a treści startowe są „pl”
  i18n: { defaultLocale: 'pl', locales: ['pl'] },
  routeRules: {
    '/': cached,
    '/polityka-prywatnosci': cached,
  },
  integrations: [
    react(),
    emdash({
      // Jeden serwer: baza SQLite i pliki na dysku (katalog data/ – kopie zapasowe: deploy/backup.sh)
      database: sqlite({ url: 'file:./data/emdash.db' }),
      storage: local({ directory: './data/uploads', baseUrl: '/_emdash/api/media/file' }),
      // Pasek edycji ładowany w przeglądarce – nie miesza się z cache stron
      toolbar: 'client',
      // Logowanie: Google (gdy ustawione EMDASH_OAUTH_GOOGLE_*), link na e-mail (SMTP z .env), klucz dostępu
      authProviders: [google()],
      // Podgląd strony / edycja live w panelu (plugins/podglad)
      plugins: [podglad()],
      admin: {
        locales: ['pl'],
        hiddenNavItems: ['comments', 'menus', 'redirects', 'widgets', 'sections', 'bylines', 'import', 'calendar'],
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
});
