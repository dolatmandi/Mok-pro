# MOK Official Website & CMS — VPS Deployment Guide (`mokplus.ir`)

This deployment guide installs the MOK Website & CMS as a **completely independent service** without touching your existing MOK backend, database, firewall rules, or Nginx sites.

## 1. Non-Destructive VPS Inspection (Run First)
Before making any change:
```bash
# Check running services and ports in use (choose an unused port, e.g. 3100)
sudo ss -tlnp
sudo systemctl list-units --type=service --state=running

# Inspect existing Nginx configs without modifying them
ls -la /etc/nginx/sites-enabled/
sudo nginx -T | grep -E "server_name|proxy_pass|listen"

# Verify available disk space & existing database services
df -h
ls -la /var/www/
```

## 2. Create Isolated Directories
```bash
sudo mkdir -p /var/www/mok-website
sudo mkdir -p /var/lib/mok-website-data/uploads/{images,videos,audio,documents,apks}
sudo mkdir -p /var/lib/mok-website-data/backups
sudo chown -R www-data:www-data /var/lib/mok-website-data
```
Keeping `DATA_DIR=/var/lib/mok-website-data` outside `/var/www/mok-website` guarantees uploaded images, videos, APKs, and backups persist across deployments and restarts.

## 3. Install & Build
Upload the project files into `/var/www/mok-website`, then:
```bash
cd /var/www/mok-website
cp .env.example .env
# Edit .env: set PORT=3100, DATA_DIR=/var/lib/mok-website-data, NODE_ENV=production,
# a strong random SESSION_SECRET (openssl rand -hex 32), optional ADMIN_PASSCODE,
# and optional GEMINI_API_KEY (server-side only, enables proposal-only AI Assistant).
npm ci
npm run build
```

## 4. Enable Dedicated Systemd Service
```bash
sudo cp deploy/mok-website.service /etc/systemd/system/mok-website.service
sudo systemctl daemon-reload
sudo systemctl enable --now mok-website
sudo systemctl status mok-website
```

## 5. SSL & Dedicated Nginx Configuration
```bash
# Issue Let's Encrypt certificate for mokplus.ir & www.mokplus.ir
sudo certbot certonly --nginx -d mokplus.ir -d www.mokplus.ir

# Install isolated site config (verify port matches .env PORT)
sudo cp deploy/nginx-mokplus.conf /etc/nginx/sites-available/mokplus.ir
sudo ln -s /etc/nginx/sites-available/mokplus.ir /etc/nginx/sites-enabled/mokplus.ir
sudo nginx -t && sudo systemctl reload nginx
```

## 6. Administrator Setup
1. Open `https://mokplus.ir/admin`.
2. If `ADMIN_PASSCODE` is unset in `.env`, the first-run setup screen lets you claim the owner account (hashed with `scrypt`). Once created, initial setup locks permanently.
3. Alternatively, set `ADMIN_EMAIL` and a strong `ADMIN_PASSCODE` in `.env` and restart `mok-website`.
4. After signing in, open **Admin → Users & Roles** to enable optional **Two-Factor Authentication (TOTP)** and save your single-use recovery codes.

## 7. Backup & Restore Strategy
- **In-app backups**: Open **Admin → Backup & Restore → Create Backup Snapshot**. Backups are stored inside `/var/lib/mok-website-data/backups` (never publicly accessible) and downloadable as JSON.
- **Full VPS archive (including uploaded APKs & videos)**:
```bash
tar -czf /root/mok-data-$(date +%F).tar.gz -C /var/lib mok-website-data
```
- **Restore**: Stop `mok-website`, extract archive back to `/var/lib/mok-website-data`, verify ownership (`www-data`), and start `mok-website`.

## 8. Key API Endpoints
- Public: `GET /api/public/site`, `GET /api/public/apks`, `POST /api/public/visit`, `POST /api/public/contact`, `POST /api/public/newsletter`, `POST /api/public/video/:id/view`, `GET /api/apk/latest/download`, `GET /api/apk/:id/download`, `GET /api/media/file/:folder/:filename`, `GET /sitemap.xml`, `GET /robots.txt`
- Auth: `GET /api/auth/status`, `POST /api/auth/setup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/totp/setup`, `POST /api/auth/totp/enable`, `POST /api/auth/totp/disable`
- Admin (Bearer token required): `GET /api/admin/state`, `PUT /api/admin/draft`, `POST /api/admin/publish`, `POST /api/admin/rollback/:snapshotId`, `POST /api/admin/ai/assist`, `DELETE /api/admin/newsletter/:id`, `POST /api/admin/media`, `POST /api/admin/media/:id/replace`, `DELETE /api/admin/media/:id`, `POST /api/admin/videos/upload`, `POST /api/admin/apks/upload`, `DELETE /api/admin/apks/:id`, `POST /api/admin/users`, `DELETE /api/admin/users/:id`, `POST /api/admin/backups`, `GET /api/admin/backups/:id/download`, `POST /api/admin/backups/:id/restore`
- Redirects: Published 301/302 redirect rules managed in **Admin → Marketing & Redirects** are applied automatically by the server before page routing (excluding `/api/*` and `/admin`).

## 9. Optional PostgreSQL Migration
If you prefer PostgreSQL on your VPS, create a dedicated database (`mok_website`) separate from your existing MOK backend database, configure `DATABASE_URL` in `.env`, and use `deploy/schema.prisma` with Prisma migrations.
