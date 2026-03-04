# Deploying "Only Me" on Hostinger

## Prerequisites
- Hostinger **Premium** or **Business** hosting plan (needs MySQL + PHP 8+)
- Domain pointed to Hostinger nameservers
- SSH access enabled (hPanel → Advanced → SSH Access)

---

## Step 1: Set Up MySQL Database

1. Go to **hPanel → Databases → MySQL Databases**
2. Create a new database:
   - Database name: `onlyme_db`
   - Username: `onlyme_user`
   - Password: (generate a strong password, save it)
3. Click **phpMyAdmin** → Select `onlyme_db`
4. Go to **Import** tab → Choose `database/setup.sql` → Click **Go**
5. All 15 tables will be created

---

## Step 2: Deploy PHP Backend

### 2.1 Upload Files

1. Go to **hPanel → Files → File Manager**
2. Navigate to `public_html/`
3. Create folder: `public_html/api/`
4. Upload the entire `backend/` contents into `public_html/api/`:

```
public_html/
└── api/
    ├── .env
    ├── config/
    │   ├── database.php
    │   ├── cors.php
    │   └── env.php
    ├── middleware/
    │   ├── auth.php
    │   └── response.php
    ├── utils/
    │   ├── jwt.php
    │   └── encryption.php
    ├── api/
    │   ├── auth/
    │   ├── tasks/
    │   ├── debts/
    │   ├── events/
    │   ├── gym/
    │   ├── health/
    │   ├── snapshots/
    │   ├── notes/
    │   ├── links/
    │   ├── passwords/
    │   └── profile/
    └── uploads/
        └── snapshots/
```

**Alternative: Upload via SSH**
```bash
ssh u123456789@your-domain.com

# Upload using scp from your local machine
scp -r backend/* u123456789@your-domain.com:~/public_html/api/
```

### 2.2 Configure Backend .env

Edit `public_html/api/.env`:
```env
DB_HOST=localhost
DB_NAME=u123456789_onlyme_db
DB_USER=u123456789_onlyme_user
DB_PASS=your_database_password_here
JWT_SECRET=generate_a_random_64_char_string_here
ENCRYPTION_KEY=generate_another_random_32_char_string
```

> **Important:** Hostinger prefixes database names and users with your account ID (e.g., `u123456789_`). Check the exact names in hPanel → Databases.

### 2.3 Generate Secure Keys

Run this locally to generate random keys:
```bash
# JWT Secret
openssl rand -hex 32

# Encryption Key
openssl rand -hex 16
```

### 2.4 Set Permissions

Via SSH or File Manager, set permissions:
```bash
chmod 600 public_html/api/.env
chmod 755 public_html/api/uploads/snapshots/
```

### 2.5 Protect .env from Web Access

Create `public_html/api/.htaccess`:
```apache
# Deny access to .env file
<Files ".env">
    Order allow,deny
    Deny from all
</Files>

# Enable CORS
<IfModule mod_headers.c>
    Header set Access-Control-Allow-Origin "*"
    Header set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
    Header set Access-Control-Allow-Headers "Content-Type, Authorization"
</IfModule>
```

### 2.6 Test Backend

Visit these URLs in your browser:
```
https://your-domain.com/api/api/auth/signin.php
→ Should return: {"message":"Method not allowed"} (because it's a GET, not POST)
```

Test with curl:
```bash
curl -X POST https://your-domain.com/api/api/auth/signup.php \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"123456"}'
```

---

## Step 3: Build & Deploy Frontend

### 3.1 Update API URL

Edit `frontend/.env.local` before building:
```env
NEXT_PUBLIC_API_URL=https://your-domain.com/api/api
NEXT_PUBLIC_APP_NAME=Only Me
```

> Note the `/api/api` path — first `/api` is the backend folder, second `/api` is the endpoint folder inside it.

### 3.2 Build the Frontend

```bash
cd frontend
npm run build
```

This generates the `.next/` build output.

### 3.3 Option A: Deploy with Node.js (Recommended)

If your Hostinger plan supports **Node.js** (Business plan or VPS):

1. Go to **hPanel → Advanced → Node.js**
2. Create Node.js app:
   - Node.js version: **18.x** or **20.x**
   - Application root: `public_html/frontend`
   - Application startup file: `node_modules/.bin/next`
   - Start command: `npm start`

3. Upload the frontend:
```bash
# Via SSH
cd ~/public_html
mkdir frontend
```

4. Upload these from your local `frontend/` folder:
   - `package.json`
   - `package-lock.json`
   - `next.config.mjs`
   - `jsconfig.json`
   - `postcss.config.mjs`
   - `.env.local`
   - `.next/` (entire folder)
   - `public/` (entire folder)
   - `src/` (entire folder)
   - `node_modules/` (or run `npm install --production` on server)

```bash
# Install dependencies on server
cd ~/public_html/frontend
npm install --production

# Start
npm start
```

5. Set up the domain to proxy to the Node.js app port.

### 3.3 Option B: Static Export (Shared Hosting - No Node.js)

If you're on shared hosting without Node.js support:

1. Update `next.config.mjs` for static export:
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
};

export default nextConfig;
```

2. Build:
```bash
cd frontend
npm run build
```

3. This creates an `out/` folder with static HTML files.

4. Upload the entire `out/` contents to `public_html/`:
```bash
scp -r out/* u123456789@your-domain.com:~/public_html/
```

5. Create `public_html/.htaccess` for SPA routing:
```apache
RewriteEngine On
RewriteBase /

# Don't rewrite API requests
RewriteRule ^api/ - [L]

# Don't rewrite files and directories that exist
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d

# Rewrite everything else to the corresponding .html file or index.html
RewriteRule ^([^.]+)$ $1.html [L]
RewriteRule ^([^.]+)/$ $1/index.html [L]

# Final fallback to index
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ /index.html [L]
```

---

## Step 4: Final Directory Structure on Hostinger

```
public_html/
├── .htaccess                    ← SPA routing (Option B only)
├── api/                         ← PHP Backend
│   ├── .env
│   ├── .htaccess                ← Protect .env
│   ├── config/
│   ├── middleware/
│   ├── utils/
│   ├── api/
│   │   ├── auth/
│   │   ├── tasks/
│   │   ├── debts/
│   │   ├── events/
│   │   ├── gym/
│   │   ├── health/
│   │   ├── snapshots/
│   │   ├── notes/
│   │   ├── links/
│   │   ├── passwords/
│   │   └── profile/
│   └── uploads/
│       └── snapshots/
├── frontend/                    ← Node.js (Option A)
│   ├── .next/
│   ├── public/
│   ├── node_modules/
│   └── package.json
│
│   OR (Option B - static files directly in public_html/)
│
├── index.html
├── signin.html
├── tasks.html
├── manifest.json
├── sw.js
├── icons/
└── _next/                       ← Static assets
```

---

## Step 5: SSL Certificate

1. Go to **hPanel → Security → SSL**
2. Enable **Free SSL** (Let's Encrypt)
3. Wait for it to activate (usually a few minutes)
4. Enable **Force HTTPS** in hPanel → Domains → Force HTTPS

---

## Step 6: Update CORS (Production)

Edit `public_html/api/config/cors.php` — replace `*` with your domain:
```php
<?php
$allowed = 'https://your-domain.com';
header("Access-Control-Allow-Origin: $allowed");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
```

---

## Step 7: PHP Version Check

1. Go to **hPanel → Advanced → PHP Configuration**
2. Set PHP version to **8.1** or **8.2**
3. Ensure these extensions are enabled:
   - `pdo_mysql`
   - `openssl`
   - `json`
   - `mbstring`
   - `fileinfo`

---

## Troubleshooting

### API returns 500 error
- Check `.env` database credentials match hPanel exactly
- Check PHP error logs: **hPanel → Files → Error Logs**
- Ensure `pdo_mysql` extension is enabled

### CORS errors in browser
- Verify `cors.php` has your frontend domain
- Check `.htaccess` CORS headers

### Photos not uploading
- Check `uploads/snapshots/` has write permission (755)
- Check PHP `upload_max_filesize` is at least 10M:
  **hPanel → PHP Configuration → upload_max_filesize → 10M**

### Service Worker not registering
- Must be served over HTTPS
- Check browser DevTools → Application → Service Workers

### Dark mode not working
- Clear browser cache (Ctrl+Shift+R)
- Check `globals.css` has the `@custom-variant dark` line

---

## Quick Deploy Checklist

- [ ] MySQL database created and `setup.sql` imported
- [ ] Backend files uploaded to `public_html/api/`
- [ ] `.env` configured with correct DB credentials and secrets
- [ ] `.env` protected with `.htaccess`
- [ ] `uploads/snapshots/` has write permissions
- [ ] Frontend `.env.local` API URL updated
- [ ] Frontend built (`npm run build`)
- [ ] Frontend deployed (Option A or B)
- [ ] SSL enabled and HTTPS forced
- [ ] CORS updated with production domain
- [ ] PHP 8.1+ with required extensions
- [ ] Test: signup → signin → create task → toggle dark mode → switch language
