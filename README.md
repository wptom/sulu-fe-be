# Sulu CMS + Next.js — Full-Stack Project

Monorepo propojující **Sulu CMS** (Symfony 7 / PHP 8.2+) jako headless backend a **Next.js 15** jako frontendový renderer.

```
sulu-fe-be/
├── backend/   # Symfony + Sulu CMS (PHP-FPM, Nginx, MariaDB)
└── frontend/  # Next.js 15 (React 19, TypeScript, Tailwind CSS)
```

---

## Požadavky

| Nástroj | Minimální verze |
|---------|----------------|
| Docker Desktop | 4.x |
| Docker Compose | v2 (plugin) |
| Node.js *(volitelně, pro lokální vývoj frontendu)* | 20 LTS |
| PHP *(volitelně, bez Dockeru)* | 8.2 |
| Composer *(volitelně, bez Dockeru)* | 2.x |

---

## Rychlý start (Docker)

Vše běží v jediném Docker Compose stacku definovaném v `backend/compose.yaml`.

```bash
# 1. Přejít do složky backendu (zde je compose.yaml)
cd backend

# 2. Sestavit a nastartovat všechny služby (backend + frontend)
docker compose up -d --build

# 3. Inicializovat Sulu (první spuštění)
docker compose exec app php bin/adminconsole sulu:build dev --destroy
```

> **Poznámka:** Krok 3 vytvoří databázové tabulky, nahraje fixtures a nastaví admin uživatele. Trvá přibližně 1–2 minuty.

Frontend (`sulu-frontend`) se spouští automaticky jako součást Docker Compose stacku. Pokud chceš frontend spustit **lokálně mimo Docker** (rychlejší Hot Reload při vývoji):

```bash
# V novém terminálu – z kořene projektu
cd frontend

# Nainstalovat závislosti (jen první spuštění)
npm install

# Vytvořit lokální env soubor
cat > .env.local <<'EOF'
SULU_API_URL=http://localhost:8000
NEXT_PUBLIC_SULU_MEDIA_URL=http://localhost:8000
SULU_WEBSPACE=website
SULU_DEFAULT_LOCALE=en
SULU_ADMIN_USER=admin
SULU_ADMIN_PASS=admin
EOF

# Spustit vývojový server
npm run dev
```

> Frontend bude dostupný na http://localhost:3000 a komunikuje s backendem na http://localhost:8000.

### Přístupy po startu

| Služba | URL |
|--------|-----|
| Sulu Admin | http://localhost:8000/admin |
| Sulu Website (backend rendered) | http://localhost:8000 |
| Next.js Frontend | http://localhost:3000 |
| MariaDB (z hosta) | `localhost:13306` |

**Výchozí přihlášení do Sulu Admin:**
- Login: `admin`
- Heslo: `admin`

---

## Struktura služeb (Docker Compose)

| Kontejner | Role |
|-----------|------|
| `sulu-app` | PHP 8.4-FPM – Symfony aplikace |
| `sulu-nginx` | Nginx reverse proxy pro backend (:8000) |
| `sulu-db` | MariaDB 10.11 |
| `admin` (Node) | Build/watch Sulu admin assetů |
| `sulu-frontend` | Next.js 15 (:3000) |

---

## Lokální vývoj bez Dockeru

### Backend

```bash
cd backend

# Nainstalovat závislosti
composer install

# Nastavit prostředí – zkopírovat a upravit .env
cp .env .env.local
# Nastavit DATABASE_URL v .env.local

# Vytvořit databázi a spustit migrace
php bin/console doctrine:database:create
php bin/console doctrine:migrations:migrate

# Inicializovat Sulu
php bin/adminconsole sulu:build dev --destroy

# Spustit vestavěný server (pro vývoj)
symfony server:start
# nebo
php -S localhost:8000 -t public/
```

### Frontend

```bash
cd frontend

# Nainstalovat závislosti
npm install

# Vytvořit .env.local (příklad níže)
cp .env.example .env.local   # nebo vytvořit ručně

# Spustit vývojový server
npm run dev
```

**.env.local pro frontend (příklad):**

```env
SULU_API_URL=http://localhost:8000
NEXT_PUBLIC_SULU_MEDIA_URL=http://localhost:8000
SULU_WEBSPACE=website
SULU_DEFAULT_LOCALE=en
SULU_ADMIN_USER=admin
SULU_ADMIN_PASS=admin
```

---

## Správa backendu

### Sulu CLI příkazy

```bash
# Vytvořit admin uživatele
docker compose exec app php bin/adminconsole sulu:security:user:create

# Vyčistit cache
docker compose exec app php bin/console cache:clear

# Spustit fixtures
docker compose exec app php bin/console doctrine:fixtures:load

# Indexovat obsah pro vyhledávání
docker compose exec app php bin/adminconsole massive:search:reindex
```

### Sulu Admin assety (při změnách v assets/admin/)

```bash
# Build pro produkci
docker compose exec admin npm run build

# Watch mód (běží automaticky v kontejneru admin)
docker compose exec admin npm run watch
```

### Databáze

```bash
# Přístup do MariaDB CLI
docker compose exec db mariadb -u sulu -psulu sulu

# Dump databáze
docker compose exec db mariadb-dump -u sulu -psulu sulu > backup.sql

# Obnovení ze zálohy
docker compose exec -T db mariadb -u sulu -psulu sulu < backup.sql
```

---

## Lokalizace (webspace)

Webspace **website** je nakonfigurován v `backend/config/webspaces/website.xml` se třemi jazyky:

| Jazyk | Kód | Výchozí |
|-------|-----|---------|
| Angličtina | `en` | ✓ |
| Čeština | `cs` | |
| Němčina | `de` | |

---

## Produkční nasazení

1. Nastavit silný `APP_SECRET` (min. 32 znaků) v prostředí.
2. Změnit `APP_ENV=prod`.
3. Změnit výchozí hesla databáze a admin uživatele.
4. Nastavit `NEXT_PUBLIC_SULU_MEDIA_URL` na veřejnou doménu backendu.
5. Sestavit frontend pro produkci:
   ```bash
   npm run build
   ```

---

## Řešení problémů

### Kontejner `app` se nespustí

```bash
# Zobrazit logy
docker compose logs app

# Ověřit oprávnění k var/ složce
docker compose exec app chown -R www-data:www-data var
```

### Chyba 502 Bad Gateway

Nginx nemůže dosáhnout PHP-FPM. Zkontrolujte, zda kontejner `app` běží:

```bash
docker compose ps
docker compose logs app --tail=50
```

### Frontend nemůže načíst data ze Sulu

- Ujistěte se, že `SULU_API_URL` v prostředí frontendu odpovídá dostupné URL backendu.
- Uvnitř Docker sítě používejte jméno kontejneru (`http://nginx:80`), nikoliv `localhost`.

### Vendor složka problémy (cache vrstvy)

```bash
# Smazat Docker volume s vendorem a znovu sestavit
docker compose down -v
docker compose up -d --build
```

---

## Technologický stack

| Vrstva | Technologie |
|--------|-------------|
| CMS / API | [Sulu CMS](https://sulu.io) 3.x na Symfony 7 |
| PHP | 8.4 (FPM) |
| Databáze | MariaDB 10.11 |
| Web server | Nginx Alpine |
| Frontend | Next.js 15, React 19 |
| Styling | Tailwind CSS 3 |
| Jazyk frontendu | TypeScript 5 |
| Kontejnerizace | Docker + Docker Compose v2 |

---

## Užitečné zdroje

- [Sulu dokumentace](https://docs.sulu.io/)
- [Sulu headless bundle](https://github.com/sulu/SuluHeadlessBundle)
- [Next.js dokumentace](https://nextjs.org/docs)
- [Symfony dokumentace](https://symfony.com/doc/current/index.html)
