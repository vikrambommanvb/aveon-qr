#!/usr/bin/env bash
set -o errexit

PY=".vercel/python/.venv/bin/python"
if [ ! -x "$PY" ]; then
  PY="$(command -v python3)"
fi

if ! "$PY" -c "import django" >/dev/null 2>&1; then
  "$PY" -m pip install --no-cache-dir -r requirements.txt
fi

"$PY" manage.py migrate --noinput
"$PY" manage.py seed_services
if [ -n "${DJANGO_SUPERUSER_USERNAME:-}" ] && [ -n "${DJANGO_SUPERUSER_PASSWORD:-}" ]; then
  "$PY" manage.py createsuperuser --noinput || true
fi
"$PY" manage.py collectstatic --noinput
