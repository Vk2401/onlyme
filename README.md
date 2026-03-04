# Only Me — Personal Life Management App

A full-stack personal productivity app with 10 modules: Tasks, Debts, Events, Gym, Health, Snapshots, Notes, Links, Passwords, and Settings.

**Tech Stack:** Next.js 14 (JavaScript) · PHP 8+ REST API · MySQL · Tailwind CSS v4 · Framer Motion

---

## Requirements

- **Node.js** 18+ and npm
- **PHP** 8.0+ with extensions: `pdo_mysql`, `openssl`, `json`, `mbstring`, `fileinfo`
- **MySQL** 5.7+ or 8.0+

### macOS (Homebrew)

```bash
brew install node php mysql
brew services start mysql
```

### Ubuntu/Debian

```bash
sudo apt update
sudo apt install nodejs npm php php-mysql php-mbstring php-json mysql-server
sudo systemctl start mysql
```

### Windows

Install [Node.js](https://nodejs.org), [XAMPP](https://www.apachefriends.org) (includes PHP + MySQL), or use WSL.

---

## Quick Start

### 1. Clone & Enter Project

```bash
cd /path/to/personal_app
```

### 2. Set Up Database

```bash
mysql -u root -p < database/setup.sql
```

This creates the `onlyme_db` database with all 15 tables.

> If your MySQL root has no password: `mysql -u root < database/setup.sql`

### 3. Configure Backend

```bash
cp backend/.env backend/.env.local   # optional backup
```

Edit `backend/.env`:

```env
DB_HOST=localhost
DB_NAME=onlyme_db
DB_USER=root
DB_PASS=your_mysql_password
JWT_SECRET=change_this_to_a_random_string
ENCRYPTION_KEY=change_this_to_another_random_string
```

Generate secure keys:

```bash
openssl rand -hex 32   # use for JWT_SECRET
openssl rand -hex 16   # use for ENCRYPTION_KEY
```

### 4. Start Backend (PHP)

```bash
cd backend
php -S localhost:8000
```

The API is now running at `http://localhost:8000/api/`.

### 5. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 6. Configure Frontend

The default `.env.local` is already set up:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_NAME=Only Me
```

### 7. Start Frontend (Next.js)

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Running Both Servers

Open two terminal tabs:

```bash
# Tab 1 — Backend
cd backend && php -S localhost:8000

# Tab 2 — Frontend
cd frontend && npm run dev
```

Or run both in one command:

```bash
# From project root
(cd backend && php -S localhost:8000 &) && cd frontend && npm run dev
```

---

## Project Structure

```
personal_app/
├── README.md
├── DEPLOYMENT.md                 # Hostinger deployment guide
├── app_plan.md                   # Original app plan
│
├── database/
│   └── setup.sql                 # MySQL schema (15 tables)
│
├── backend/                      # PHP REST API
│   ├── .env                      # DB credentials, JWT secret
│   ├── config/
│   │   ├── database.php          # PDO singleton
│   │   ├── cors.php              # CORS headers
│   │   └── env.php               # .env parser
│   ├── middleware/
│   │   ├── auth.php              # JWT auth middleware
│   │   └── response.php          # JSON response helpers
│   ├── utils/
│   │   ├── jwt.php               # JWT encode/decode
│   │   └── encryption.php        # AES-256 encrypt/decrypt
│   ├── api/
│   │   ├── auth/                 # signin, signup
│   │   ├── profile/              # GET/PUT profile + language
│   │   ├── tasks/                # CRUD + daily logs
│   │   ├── debts/                # CRUD + payments
│   │   ├── events/               # CRUD + checklist items
│   │   ├── gym/                  # plans, days, exercises, logs
│   │   ├── health/               # body measurements
│   │   ├── snapshots/            # photo upload/delete
│   │   ├── notes/                # CRUD with colors + pinning
│   │   ├── links/                # CRUD with categories
│   │   └── passwords/            # CRUD with AES encryption
│   └── uploads/
│       └── snapshots/            # User photo storage
│
└── frontend/                     # Next.js 14 App
    ├── .env.local                # API URL config
    ├── next.config.mjs
    ├── postcss.config.mjs
    ├── jsconfig.json
    ├── package.json
    ├── public/
    │   ├── manifest.json         # PWA manifest
    │   ├── sw.js                 # Service worker
    │   └── icons/
    │       └── icon.svg          # App icon
    └── src/
        ├── app/                  # Pages (App Router)
        │   ├── layout.js         # Root layout + providers
        │   ├── page.js           # Home dashboard
        │   ├── globals.css       # Tailwind + CSS variables
        │   ├── (auth)/
        │   │   ├── signin/
        │   │   └── signup/
        │   ├── tasks/
        │   ├── debts/
        │   ├── events/
        │   │   └── [id]/
        │   ├── gym/
        │   │   └── [id]/
        │   ├── health/
        │   ├── snapshots/
        │   ├── notes/
        │   │   └── [id]/
        │   ├── links/
        │   ├── passwords/
        │   └── settings/         # Language + theme toggle
        ├── components/
        │   ├── ui/               # Button, Input, Card, Modal, Badge, Select, Textarea, EmptyState
        │   ├── layout/           # Header, BottomNav, AppShell, PageWrapper
        │   ├── auth/             # AuthGuard
        │   └── PWARegister.js
        ├── config/
        │   ├── theme.js          # Design tokens
        │   ├── nav.js            # Navigation config
        │   ├── constants.js      # App constants
        │   └── translations.js   # English + Thanglish i18n
        ├── context/
        │   ├── AuthContext.js     # JWT auth state
        │   ├── ThemeContext.js    # Dark/light mode
        │   └── LanguageContext.js # Language switching
        ├── hooks/
        │   ├── useApi.js         # SWR data fetching
        │   ├── useAuth.js
        │   ├── useTheme.js
        │   └── useLanguage.js
        ├── lib/
        │   ├── api.js            # Axios + interceptors + NProgress
        │   ├── utils.js          # Date, currency, helpers
        │   └── validators.js     # Form validation
        └── styles/
            └── animations.js     # Framer Motion presets
```

---

## Modules

| Module | Route | Description |
|--------|-------|-------------|
| Auth | `/signin`, `/signup` | JWT-based login/register |
| Dashboard | `/` | Today's tasks, upcoming events, debt summary |
| Tasks | `/tasks` | Daily/weekly/monthly task tracker with completion toggle |
| Debts | `/debts` | Track money owed/owing with payment history |
| Events | `/events`, `/events/[id]` | Event planner with checklist items |
| Gym | `/gym`, `/gym/[id]` | Workout plans → days → exercises with tutorial links |
| Health | `/health` | Body measurement tracking over time |
| Snapshots | `/snapshots` | Photo gallery organized by category |
| Notes | `/notes`, `/notes/[id]` | Color-coded notes with pinning |
| Links | `/links` | Saved bookmarks with categories |
| Passwords | `/passwords` | Password manager with AES-256 encryption |
| Settings | `/settings` | Language (English/Thanglish), dark mode, profile |

---

## API Endpoints

All endpoints except auth require `Authorization: Bearer <token>` header.

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup.php` | Register (name, email, password) → token |
| POST | `/api/auth/signin.php` | Login (email, password) → token |

### Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile/index.php` | Get profile |
| PUT | `/api/profile/index.php` | Update name, language |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/index.php` | List tasks (`?today=1` for completion status) |
| POST | `/api/tasks/index.php` | Create task |
| PUT | `/api/tasks/update.php` | Update task |
| DELETE | `/api/tasks/delete.php` | Delete task |
| GET | `/api/tasks/logs.php` | Get logs by `?date=` |
| POST | `/api/tasks/logs.php` | Toggle task completion |

### Debts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/debts/index.php` | List debts with balances |
| POST | `/api/debts/index.php` | Create debt |
| PUT | `/api/debts/update.php` | Update debt |
| DELETE | `/api/debts/delete.php` | Delete debt |
| GET | `/api/debts/payments.php` | Get payments (`?debt_id=`) |
| POST | `/api/debts/payments.php` | Add payment (auto-settles when full) |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events/index.php` | List events (`?upcoming=1` filter) |
| POST | `/api/events/index.php` | Create event |
| PUT | `/api/events/update.php` | Update event |
| DELETE | `/api/events/delete.php` | Delete event |
| GET | `/api/events/items.php` | Get checklist (`?event_id=`) |
| POST | `/api/events/items.php` | Add checklist item |
| PUT | `/api/events/items.php` | Toggle/rename item |
| DELETE | `/api/events/items.php` | Delete item |

### Gym
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST/PUT/DELETE | `/api/gym/plans.php` | Gym plans CRUD |
| GET/POST/PUT/DELETE | `/api/gym/days.php` | Days CRUD (`?plan_id=`) |
| GET/POST/PUT/DELETE | `/api/gym/exercises.php` | Exercises CRUD (`?day_id=`) with `tutorial_link` |
| GET | `/api/gym/logs.php` | Workout history (`?plan_id=`) |
| POST | `/api/gym/logs.php` | Log workout |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health/measurements.php` | List measurements |
| POST | `/api/health/measurements.php` | Add measurement |

### Snapshots
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/snapshots/index.php` | List photos (`?category=`) |
| POST | `/api/snapshots/upload.php` | Upload photo (multipart form) |
| DELETE | `/api/snapshots/delete.php` | Delete photo + file |

### Notes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notes/index.php` | List notes (pinned first) |
| POST | `/api/notes/index.php` | Create note |
| PUT | `/api/notes/update.php` | Update note (title, content, color, pin) |
| DELETE | `/api/notes/delete.php` | Delete note |

### Links
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/links/index.php` | List links (`?category=`) |
| POST | `/api/links/index.php` | Save link |
| PUT | `/api/links/update.php` | Update link |
| DELETE | `/api/links/delete.php` | Delete link |

### Passwords
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/passwords/index.php` | List passwords (decrypted) |
| POST | `/api/passwords/index.php` | Save password (encrypted) |
| PUT | `/api/passwords/update.php` | Update password |
| DELETE | `/api/passwords/delete.php` | Delete password |

---

## Features

### Language Support
- **English** — Standard English UI
- **Thanglish** — Tamil written in English text (e.g., "Save pannu", "Kalai vanakkam")
- Switch in Settings page, persisted in localStorage

### Dark Mode
- Toggle via header icon or Settings page
- System preference detection on first visit
- No flash on page load (inline script)

### PWA
- Installable on mobile (Add to Home Screen)
- Offline support with service worker caching
- App shortcuts to Tasks and Notes

### Mobile-First UI
- Bottom navigation with 5 tabs + expandable "More" menu
- 375px optimized, max-width constrained layout
- Framer Motion page transitions and staggered list animations
- Safe area support for notched devices

---

## Database

15 tables with foreign keys and proper indexing:

```
users → tasks → task_logs
      → debts → debt_payments
      → events → event_items
      → gym_plans → gym_days → gym_exercises
                             → gym_logs
      → health_measurements
      → snapshots
      → notes
      → links
      → passwords
```

Reset database:
```bash
mysql -u root -p -e "DROP DATABASE IF EXISTS onlyme_db;"
mysql -u root -p < database/setup.sql
```

---

## Common Commands

```bash
# Start backend
cd backend && php -S localhost:8000

# Start frontend
cd frontend && npm run dev

# Build frontend
cd frontend && npm run build

# Test API signup
curl -X POST http://localhost:8000/api/auth/signup.php \
  -H "Content-Type: application/json" \
  -d '{"name":"Vasanth","email":"vasanth@test.com","password":"123456"}'

# Test API signin
curl -X POST http://localhost:8000/api/auth/signin.php \
  -H "Content-Type: application/json" \
  -d '{"email":"vasanth@test.com","password":"123456"}'

# Test authenticated endpoint (replace TOKEN)
curl http://localhost:8000/api/tasks/index.php \
  -H "Authorization: Bearer TOKEN"
```

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full Hostinger deployment guide.
