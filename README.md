# Wzór: strona Astro z panelem EmDash

Startowy projekt dla stron klientów, w których klient sam edytuje treść:

- **Astro 7 + Tailwind CSS v4** – strona,
- **EmDash 1.7** – panel administracyjny po polsku pod `/_emdash/admin`,
- **edycja na żywo** – klient klika tekst na stronie i poprawia go w miejscu,
- **podgląd strony w panelu** (wtyczka `plugins/podglad`): Komputer / Tablet / Telefon, szkic / opublikowana, mini-podgląd w edytorze każdego wpisu,
- **logowanie**: Google, jednorazowy link na e-mail, klucz dostępu,
- **formularz kontaktowy** przez SMTP (poczta OVH),
- **hosting**: jeden serwer Node.js (VPS OVH) – baza SQLite i pliki w `data/`, bez zewnętrznych usług.

**Biblioteka sekcji** – w panelu → **Sekcje strony** klient włącza i wyłącza sekcje, zmienia ich kolejność, nazwę w menu, tytuł, opis, przycisk i zdjęcie:

| Rodzaj | Co pokazuje | Skąd treść |
|---|---|---|
| `hero` | duży nagłówek, przycisk, opcjonalnie zdjęcie obok | sama sekcja |
| `uslugi` | kafelki z ikonami | Usługi |
| `o_nas` | tekst + zdjęcie | sama sekcja |
| `realizacje` | galeria z powiększeniem | Realizacje / galeria |
| `opinie` | opinie z gwiazdkami | Opinie klientów |
| `zespol` | zdjęcia i role osób | Zespół |
| `cennik` | pakiety, wyróżniony pakiet | Cennik |
| `cta` | pas w kolorze marki (albo na zdjęciu) z przyciskiem | sama sekcja |
| `faq` | rozwijane pytania | FAQ |
| `kontakt` | dane, godziny, social media, formularz | Dane firmy |
| `mapa` | adres, godziny, mapa Google po kliknięciu | Dane firmy |

Menu w nagłówku (także ☰ na telefonie) buduje się samo z widocznych sekcji, które mają „Nazwę w menu”. Sekcja z pustą listą (np. brak opinii) się nie pokazuje. Plus polityka prywatności.

---

## Nowy projekt z tego wzoru

1. Skopiuj folder (bez `node_modules`, `dist`, `data/*.db`) albo utwórz repozytorium z tego wzoru na GitHubie (**Use this template**).
2. `package.json` → `name`; `astro.config.mjs` → `SITE_URL`.
3. Wygląd: tokeny w `src/styles/global.css` (`@theme`), uzupełnij `claude-skills/marka-klienta/SKILL.md`.
4. Wybór sekcji: w `seed/seed.json` → `content.sekcje` zostaw sekcje potrzebne w projekcie (pozostałe możesz też tylko ukryć: `"widoczna": false`). Nieużywane kolekcje list (np. `zespol`) usuń z `collections` i `content`, żeby nie zaśmiecały panelu.
5. Treści startowe i pola panelu: `seed/seed.json`. Wygląd sekcji: `src/components/sekcje/*.astro`, zapytania w `src/lib/content.ts`.
6. Nowy rodzaj sekcji? Komponent w `src/components/sekcje/`, wpis w `KOMPONENTY` (`src/pages/index.astro`), w `TYPY_SEKCJI` (`src/lib/content.ts`) i w opcjach pola `typ` kolekcji `sekcje` (`seed/seed.json`).
7. Nowa kolekcja? Dopisz ją w trzech miejscach:
   - `seed/seed.json` (pola) – albo w panelu → **Typy treści**,
   - `src/lib/content.ts` (zapytanie),
   - `astro.config.mjs` → `cached.tags` (żeby publikacja czyściła cache),
   - opcjonalnie `plugins/podglad/src/admin.tsx` → `SECTION` (do której sekcji przewija mini-podgląd).
8. Edycja na stronie: na elemencie z samym tekstem dodaj `{...ed(wpis.edit, 'pole')}`, na całej karcie `{...ed(wpis.edit)}`.

## Praca lokalnie

```bash
npm install
npm run dev
```

- Strona: http://localhost:4321
- Szybki start bez kreatora: http://localhost:4321/_emdash/api/setup/dev-bypass (konto testowe, tylko w trybie dev)
- Panel: http://localhost:4321/_emdash/admin

Linki logowania z e-maila lokalnie nie są wysyłane – pojawiają się w terminalu.
Zmiany w `seed/seed.json` wchodzą tylko do świeżej bazy: lokalnie usuń `data/emdash.db*` i uruchom ponownie.
Skille dla Claude: `npm run skills:install`.

## Wdrożenie na VPS OVH (jednorazowo)

Na VPS z Ubuntu 24.04 (zaloguj się przez SSH):

```bash
# 1. Node.js 24, nginx, certbot, git, PM2
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs nginx certbot python3-certbot-nginx git
sudo npm install -g pm2

# 2. Użytkownik i kod
sudo adduser --disabled-password strona && sudo su - strona
git clone https://github.com/TWOJ-LOGIN/TWOJE-REPO.git app && cd app
cp .env.example .env && nano .env      # adres strony, klucz, poczta OVH, Google
npm ci && npm run build

# 3. Uruchomienie na stałe
pm2 start ecosystem.config.cjs && pm2 save
pm2 startup                            # wykonaj polecenie, które wypisze

# 4. Nginx + HTTPS (jako root)
sudo cp deploy/nginx.conf /etc/nginx/sites-available/strona   # podmień domenę
sudo ln -s /etc/nginx/sites-available/strona /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d twojadomena.pl -d www.twojadomena.pl

# 5. Kopie zapasowe codziennie o 3:15 (crontab -e jako użytkownik strona)
15 3 * * * /home/strona/app/deploy/backup.sh >> /home/strona/backup.log 2>&1
```

Potem wejdź na `https://twojadomena.pl/_emdash/admin` → kreator: **Przykładowa treść**, konto administratora (Google albo klucz dostępu). Do tego czasu strona pokazuje „Strona w przygotowaniu”.

DNS w OVH: rekord **A** domeny (i `www`) na IP VPS-a.

### Automatyczne wdrożenia
`.github/workflows/deploy.yml` – każdy push na `main` loguje się na VPS i uruchamia `deploy/deploy.sh` (git pull, build, restart PM2). Sekrety repozytorium: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_APP_DIR`. Klucz SSH utwórz osobny, tylko do wdrożeń (`ssh-keygen -t ed25519`), publiczny dopisz do `~/.ssh/authorized_keys` użytkownika `strona`.

Zmiany treści z panelu nie wymagają wdrożenia – zapisują się w bazie na serwerze.

## Logowanie do panelu

- **Klucz dostępu** – działa od razu (wymaga `https` albo `localhost`).
- **Link na e-mail** – po uzupełnieniu `EMAIL_SMTP_*` w `.env` (poczta OVH: `ssl0.ovh.net`, port 465). Test: panel → Ustawienia → E-mail → wyślij testowy.
- **Google** – Google Cloud Console → Google Auth Platform (External, Publish app) → Clients → Web application, adres przekierowania `https://twojadomena.pl/_emdash/api/auth/oauth/google/callback` (i `http://localhost:4321/...` do testów); ID i sekret do `.env`.

Konta tylko przez zaproszenie: panel → **Użytkownicy → Zaproś** (rola redaktora dla klienta).
Układ menu (np. „Podgląd strony / edycja live” na górę): ikona ołówka na dole menu → **Nawigacja** → przeciągnij.

## Kopie zapasowe

`npm run backup` (albo cron) – `backups/emdash-DATA.db` i `backups/uploads-DATA.tar.gz`, trzymane 14 dni. Przywrócenie: zatrzymaj stronę (`pm2 stop strona`), skopiuj kopię na `data/emdash.db`, rozpakuj pliki do `data/`, `pm2 start strona`. Kopie regularnie pobieraj poza serwer.

## Aktualizacje

EmDash pokazuje w panelu informację o nowej wersji. Aktualizacja: zmień wersję `emdash` w `package.json`, przeczytaj zmiany (CHANGELOG w repo `emdash-cms/emdash`), `npm install`, sprawdź lokalnie, wypchnij.
