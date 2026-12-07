# Aveon Infotech | PRODUCTS OF PSG PRODUCTS 2026 — Visitor Registration System

A mobile-first QR-based exhibition visitor registration system built for **Aveon Infotech** for **PRODUCTS OF PSG PRODUCTS 2026** (*The Largest Alumni Enterprise Exhibition*, 9–13 December 2026, CODISSIA Trade Fair Complex, Coimbatore, India).

---

## Architecture Overview

The repository is split into two independent applications:

- **`frontend/`** — React + TypeScript + Vite + Tailwind CSS + Lucide React
  - **Public Registration (`/`):** 3-step mobile-first flow (*Your Details* → *Interested Services* → *Confirmation* + Thank-You screen).
  - **Employee Admin (`/admin/login`, `/admin`):** Staff-authenticated dashboard with total registration count, live search, visitor detail modal, and CSV export.
  - **Branded QR Generator (`/admin/qr`):** Generates high-contrast QR codes (Error Correction Level `H`) with the extracted Aveon V-shaped symbol at the centre, downloadable in **PNG (1024px)** and **SVG** formats.
- **`backend/`** — Python + Django + Django REST Framework + PostgreSQL
  - **Models (`registrations/models.py`):** `Service`, `Visitor`, and `VisitorServiceInterest` (with unique constraint and `submission_token` UUID for duplicate-click protection).
  - **Public APIs:** `GET /api/health/`, `GET /api/services/`, `POST /api/registrations/`.
  - **Admin APIs (`IsAdminUser`):** `POST /api/admin/login/`, `POST /api/admin/logout/`, `GET /api/admin/me/`, `GET /api/admin/visitors/`, `GET /api/admin/visitors/export/`.

---

## Included Services

Seeded via `python manage.py seed_services` from Aveon Infotech's existing Services:

- **BUILD**
  - **Process Automation** — Workflow Automation
  - **Mobile App Development** — iOS & Android Apps
  - **Custom Software Development** — Bespoke Development
- **OPERATIONS**
  - **Order Management System** — Orders & Procurement
  - **Warehouse Management System** — Inventory & Logistics
  - **Offshore Team** — Dedicated Dev Teams

---

## Design Tokens

All UI colours, typography, spacing, and border radii are centralized in [`frontend/src/styles/tokens.css`](frontend/src/styles/tokens.css) using CSS custom properties so the colour palette can be updated in one place.

---

## Local Development Setup

### 1. Backend (Django)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# For local dev without PostgreSQL, set DB_ENGINE=django.db.backends.sqlite3 and DB_NAME=db.sqlite3 in .env

python manage.py migrate
python manage.py seed_services
python manage.py createsuperuser   # ensure is_staff=True for admin dashboard access
python manage.py runserver 127.0.0.1:8000
```

Run backend tests:

```bash
backend/.venv/bin/python backend/manage.py test registrations
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Build and lint:

```bash
cd frontend
npm run build
npm run lint
```

---

## Production / Linux Hosting Deployment

### 1. PostgreSQL Setup

Create a PostgreSQL database and user, then configure `backend/.env` (see `backend/.env.example`):

```env
DJANGO_SECRET_KEY=<strong-random-secret-key>
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=your-domain.com,api.your-domain.com

DB_ENGINE=django.db.backends.postgresql
DB_NAME=aveon_psg_2026
DB_USER=aveon_app
DB_PASSWORD=<strong-db-password>
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=https://your-domain.com
CSRF_TRUSTED_ORIGINS=https://your-domain.com
```

### 2. Prepare Backend & Run with Gunicorn

```bash
cd backend
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_services
python manage.py collectstatic --noinput
python manage.py createsuperuser

gunicorn config.wsgi:application --bind 127.0.0.1:8000 --workers 3
```

### 3. Build Frontend & Serve via Nginx

Set `frontend/.env` before building:

```env
VITE_API_BASE_URL=https://api.your-domain.com
VITE_PUBLIC_REGISTRATION_URL=https://your-domain.com/
```

Then build the static bundle:

```bash
cd frontend
npm ci
npm run build
```

Serve `frontend/dist/` as a static SPA (`try_files $uri $uri/ /index.html;`) and reverse-proxy `/api/` (and `/static/` if needed) to Gunicorn (`127.0.0.1:8000`) over HTTPS.

---

## Branded QR Code

1. Sign in to `/admin/login` with a staff account.
2. Open `/admin/qr`.
3. Enter the final public HTTPS registration URL (localhost URLs are blocked).
4. Download **PNG (1024px)** or **SVG** (both include the Aveon V-shaped symbol at the centre with Error Correction Level `H`) and test scanning on Android and iPhone cameras before printing.
