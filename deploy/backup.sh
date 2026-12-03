#!/usr/bin/env bash
# Kopia zapasowa bazy SQLite i wgranych plików. Uruchamiaj codziennie z crona:
#   15 3 * * * /home/strona/app/deploy/backup.sh >> /home/strona/backup.log 2>&1
# Kopie z ostatnich 14 dni zostają w backups/. Raz na jakiś czas pobierz je poza serwer
# (np. scp na swój komputer albo rclone do OVH Object Storage).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p backups
STAMP=$(date +%F-%H%M)

# Spójna kopia bazy w trakcie pracy strony (VACUUM INTO przez wbudowany node:sqlite)
node --no-warnings --input-type=module -e "
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('data/emdash.db');
db.exec(\"VACUUM INTO 'backups/emdash-$STAMP.db'\");
db.close();"

tar -czf "backups/uploads-$STAMP.tar.gz" -C data uploads
find backups -type f -mtime +14 -delete
echo "Kopia $STAMP gotowa"
