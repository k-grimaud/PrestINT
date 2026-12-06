#!/bin/sh
set -e
cd "$(dirname "$0")"
docker compose up -d --build
make network_fix
until curl -skf https://prestint.localhost/api/health >/dev/null; do sleep 2; done
open https://mail.prestint.localhost
open https://prestint.localhost
