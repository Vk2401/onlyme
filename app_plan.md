# Personal Life Management App — Full Implementation Plan

**Project Name:** Only me 
**Owner:** Vasanth  
**Date:** March 2026  

---

## 1. Overview

A mobile-first personal productivity web app covering daily tasks, debt tracking, event planning, health/gym logging, photo snapshots, notes, saved links, and a password manager. Built as a Next.js static export + PHP REST API hosted on Hostinger with MySQL database. Can be wrapped as an Android APK via WebView/Capacitor.

---

## 2. Final Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend | Next.js 14 (Static Export) | Fast, SEO-ready, hostable as static files |
| Styling | Tailwind CSS + shadcn/ui | Mobile-first, responsive, beautiful UI |
| Backend API | PHP 8+ REST API | Works on Hostinger shared hosting |
| Database | MySQL | Already available on Hostinger |
| DB Access | PHP PDO (raw queries) | No ORM needed, lightweight |
| Auth | JWT via PHP | Stateless, secure token auth |
| Image Storage | Local filesystem (Hostinger) | Simple, no third-party needed |
| Mobile APK | Capacitor or WebView wrapper | Wraps the web app into Android APK |
| Hosting | Hostinger (existing plan) | Already owned |

---

## 3. Folder Structure

```
/public_html/
  index.html               ← Next.js static export entry
  /assets/                 ← Next.js JS/CSS bundles
  /api/
    /auth/
      register.php
      login.php
      logout.php
    /tasks/
      index.php            ← GET all, POST create
      [id].php             ← PUT update, DELETE
    /debts/
      index.php
      [id].php
      payments.php
    /events/
      index.php
      [id].php
      items.php
    /gym/
      plans.php
      exercises.php
    /snapshots/
      upload.php
      index.php
    /notes/
      index.php
      [id].php
    /links/
      index.php
      [id].php
    /passwords/
      index.php
      [id].php
    /profile/
      index.php
      measurements.php
  /uploads/
    /snapshots/
      /user_1/
        /hairstyle/
        /body/
        /skin/
        /other/
    /gym/
```

---

## 4. MySQL Database Schema

### users
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  dob DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### body_measurements
```sql
CREATE TABLE body_measurements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  date DATE NOT NULL,
  weight DECIMAL(5,2),
  height DECIMAL(5,2),
  chest DECIMAL(5,2),
  waist DECIMAL(5,2),
  arms DECIMAL(5,2),
  thighs DECIMAL(5,2),
  notes TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### tasks
```sql
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  time TIME,
  repeat_type ENUM('none','daily','custom') DEFAULT 'none',
  repeat_days VARCHAR(20),    -- e.g., "1,3,5" for Mon/Wed/Fri
  category VARCHAR(100),
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### task_logs
```sql
CREATE TABLE task_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task_id INT NOT NULL,
  date DATE NOT NULL,
  completed TINYINT(1) DEFAULT 0,
  FOREIGN KEY (task_id) REFERENCES tasks(id)
);
```

### debts
```sql
CREATE TABLE debts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  person_name VARCHAR(100) NOT NULL,
  type ENUM('i_owe','they_owe') NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  paid_amount DECIMAL(10,2) DEFAULT 0,
  tenure_months INT,
  due_date DATE,
  notes TEXT,
  status ENUM('active','settled') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### debt_payments
```sql
CREATE TABLE debt_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  debt_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  date DATE NOT NULL,
  notes TEXT,
  FOREIGN KEY (debt_id) REFERENCES debts(id)
);
```

### events
```sql
CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  event_date DATE,
  notes TEXT,
  status ENUM('upcoming','in_progress','completed') DEFAULT 'upcoming',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### event_items
```sql
CREATE TABLE event_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  label VARCHAR(200) NOT NULL,
  estimated_cost DECIMAL(10,2) DEFAULT 0,
  actual_cost DECIMAL(10,2) DEFAULT 0,
  is_checked TINYINT(1) DEFAULT 0,
  FOREIGN KEY (event_id) REFERENCES events(id)
);
```

### gym_plans
```sql
CREATE TABLE gym_plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  plan_name VARCHAR(100) NOT NULL,
  total_weeks INT DEFAULT 1,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### gym_days
```sql
CREATE TABLE gym_days (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plan_id INT NOT NULL,
  week_number INT DEFAULT 1,
  day_number INT NOT NULL,
  day_label VARCHAR(100),
  cardio_notes TEXT,
  FOREIGN KEY (plan_id) REFERENCES gym_plans(id)
);
```

### gym_exercises
```sql
CREATE TABLE gym_exercises (
  id INT AUTO_INCREMENT PRIMARY KEY,
  day_id INT NOT NULL,
  exercise_name VARCHAR(150) NOT NULL,
  sets INT,
  reps VARCHAR(50),
  weight VARCHAR(50),
  sort_order INT DEFAULT 0,
  FOREIGN KEY (day_id) REFERENCES gym_days(id)
);
```

### gym_logs
```sql
CREATE TABLE gym_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  day_id INT NOT NULL,
  date DATE NOT NULL,
  completed TINYINT(1) DEFAULT 0,
  notes TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (day_id) REFERENCES gym_days(id)
);
```

### snapshots
```sql
CREATE TABLE snapshots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category ENUM('hairstyle','body','skin','other') NOT NULL,
  image_path VARCHAR(500) NOT NULL,
  caption TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### notes
```sql
CREATE TABLE notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(200),
  content LONGTEXT,
  tags VARCHAR(300),
  is_pinned TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### saved_links
```sql
CREATE TABLE saved_links (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  url TEXT NOT NULL,
  category VARCHAR(100),
  description TEXT,
  is_pinned TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### passwords
```sql
CREATE TABLE passwords (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  site_name VARCHAR(200) NOT NULL,
  username VARCHAR(200),
  encrypted_password TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 5. Modules Detail

### Module 1 — Auth & Profile
- Register with name, email, password
- Login → returns JWT token
- Store DOB and body measurements
- Edit profile anytime
- JWT stored in localStorage, sent as Bearer token in all API calls

### Module 2 — Daily Task Tracker
- Add tasks with title, description, time, and category
- Repeat options: One-time / Daily / Custom days (select Mon–Sun)
- Mark complete each day
- View today's pending vs completed
- Streak counter for daily habits
- Pre-loaded defaults: Gym days, morning skincare, night skincare

### Module 3 — Debt Manager
- Two types: **I Owe** (borrowed) and **They Owe Me** (lent)
- Add person name, total amount, tenure in months, due date, notes
- Log partial payments with date and note
- Auto-calculate pending balance per debt
- Dashboard totals: Total I Owe | Total Owed To Me
- Filter by person, status (active/settled)
- Full CRUD + mark as settled

### Module 4 — Event Planner
- Create events with title, date, notes
- Add checklist items with estimated and actual costs
- Check off items as done
- Auto-total: estimated budget vs actual spent
- Progress bar: items completed out of total
- Status: Upcoming / In Progress / Completed

### Module 5 — Gym Planner (Full CRUD)
- Create multiple workout plans (e.g., Cutting, Bulking)
- Add weeks, days, and exercises per day
- Set sets/reps/weight per exercise
- Reorder exercises via drag or arrows
- Log workout completion per day with notes
- View history of completed workouts
- Default data: Your current 2-week split pre-loaded

### Module 6 — Health & Skincare
- Daily skincare checklist (morning and night routines)
- Retinol days auto-toggle (Mon/Wed/Fri)
- Log body measurements over time
- View measurement history with simple progress chart
- Notes per measurement entry

### Module 7 — Snapshot Gallery
- Upload photos under categories: Hairstyle / Body / Skin / Other
- Each photo stored with timestamp and date automatically
- Gallery view per category in chronological order
- Caption/notes per photo
- Delete photos
- Used for tracking hairstyles and body transformation

### Module 8 — Notes
- Create notes with title and rich content
- Add tags for easy filtering
- Pin important notes to top
- Search notes by title or content
- Full CRUD

### Module 9 — Saved Links
- Save links with title, URL, category, description
- Pin important links
- Search and filter by category
- One-tap to open link
- Full CRUD

### Module 10 — Password Manager
- Store site name, username, password
- Passwords encrypted using AES-256 before saving to DB
- Master PIN required to view passwords
- Copy to clipboard button
- Search by site name
- Full CRUD

---

## 6. UI Design Principles

- **Mobile-first:** Designed for 375px width (iPhone SE) as baseline
- **Bottom navigation bar** with 5 main sections (thumb-friendly)
- **Card-based layouts** for all data lists
- **Large tap targets** — minimum 48px for all buttons
- **Dark mode support** (easy on eyes for night use and gym)
- **Responsive breakpoints:** 375px → 768px (tablet) → 1280px (desktop)
- No horizontal scrolling anywhere
- Loading skeletons for all data fetches
- Toast notifications for all CRUD actions

### Bottom Navigation Tabs
1. 🏠 Home (Today's summary dashboard)
2. ✅ Tasks
3. 💰 Finance (Debts)
4. 🎉 Events
5. ☰ More (Gym, Health, Snapshots, Notes, Links, Passwords)

---

## 7. Build Phases

### Phase 1 — Foundation (Week 1–2)
- MySQL database setup on Hostinger
- PHP auth API (register, login, JWT)
- Next.js project setup with Tailwind + shadcn/ui
- Login and Register screens
- Bottom navigation layout
- Home dashboard skeleton

### Phase 2 — Core Daily Features (Week 3–4)
- Task Tracker (full CRUD + repeat logic)
- Debt Manager (full CRUD + payment tracking)
- Today's summary dashboard (tasks + debts overview)

### Phase 3 — Events + Notes (Week 5–6)
- Event Planner with checklist and budget totals
- Notes module (CRUD + tags + pin)
- Saved Links module

### Phase 4 — Health + Gym (Week 7–8)
- Gym Planner full CRUD
- Pre-load existing 2-week split data
- Skincare routine checklist
- Body measurements log + chart

### Phase 5 — Media + Security (Week 9–10)
- Snapshot Gallery with image upload
- Category view + timestamps
- Password Manager with AES encryption
- Master PIN protection

### Phase 6 — Polish + APK (Week 11–12)
- Dark mode
- PWA manifest + service worker
- Performance optimization
- Capacitor Android APK wrap
- APK testing on device

---

## 8. API Design (PHP REST)

All endpoints follow this pattern:
- Base URL: `https://yourdomain.com/api/`
- Auth header: `Authorization: Bearer <jwt_token>`
- Response format: JSON

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register.php | Register new user |
| POST | /auth/login.php | Login, get JWT |
| GET | /tasks/index.php | Get all tasks |
| POST | /tasks/index.php | Create task |
| PUT | /tasks/[id].php | Update task |
| DELETE | /tasks/[id].php | Delete task |
| GET | /debts/index.php | Get all debts |
| POST | /debts/payments.php | Add payment |
| GET | /events/index.php | Get all events |
| POST | /events/items.php | Add checklist item |
| GET | /gym/plans.php | Get gym plans |
| POST | /snapshots/upload.php | Upload photo |
| GET | /passwords/index.php | Get passwords (encrypted) |

---

## 9. Security Checklist

- [ ] Passwords hashed with bcrypt (never plain text)
- [ ] JWT tokens expire in 7 days, refresh on activity
- [ ] All API inputs sanitized with PHP PDO prepared statements
- [ ] Vault passwords encrypted with AES-256 before DB storage
- [ ] Image uploads validated (type + size limit 5MB)
- [ ] CORS configured to allow only your domain
- [ ] HTTPS enforced on Hostinger (free SSL)
- [ ] Master PIN stored as hash, never plain text

---

## 10. APK Deployment

### Option A — Capacitor (Recommended)
1. Build Next.js: `next build && next export`
2. Add Capacitor: `npx cap init`
3. Add Android platform: `npx cap add android`
4. Copy build: `npx cap copy`
5. Open in Android Studio: `npx cap open android`
6. Build signed APK → install on phone

### Option B — Simple WebView APK
1. Create new Android project in Android Studio
2. Add a single WebView Activity
3. Load URL: `webview.loadUrl("https://yourdomain.com")`
4. Build APK → install directly

**Capacitor is recommended** as it gives access to native camera for snapshot uploads.

---

## 11. Suggested Enhancements (Future)

- Push notifications for task reminders and debt due dates
- Export debt records to PDF
- Export event budget to PDF
- Monthly health report (weight + measurements chart)
- Backup and restore all data as JSON
- Google Drive sync for snapshots
- Fingerprint / biometric unlock for password manager
- Calendar view for tasks and events

---

*Plan prepared for Vasanth — Personal Life Management App*  
*Stack: Next.js + PHP + MySQL | Hosted on Hostinger*
