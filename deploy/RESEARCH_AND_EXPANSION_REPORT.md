# MOK (mokplus.ir) — Global Research & Feature Discovery Report

## 1. Platforms & Products Researched
- **Visual Builders**: Webflow, Framer, Wix Studio, Squarespace
- **Headless & Editorial CMS**: Sanity, Contentful, Strapi, Payload CMS, WordPress, Ghost, Notion
- **Marketing & Audience Hubs**: HubSpot Content Hub, Ghost Memberships
- **Android APK Distribution**: F-Droid, APKMirror, GitHub Releases
- **Security Standards**: OWASP CMS Security Checklist (TOTP 2FA, magic-byte file inspection, CSRF/XSS defenses, SHA-256 integrity)

## 2. Key Innovations Discovered
| Source Platform | Discovered Best Practice | Value for MOK |
| :--- | :--- | :--- |
| **Webflow / Framer** | Undo/Redo canvas stack, multi-breakpoint preview (Desktop/Tablet/Mobile), reusable section templates | Lets the non-technical owner experiment safely and preview phones before publishing |
| **Sanity / Contentful** | Structured AI editorial assistant, media usage tracking, duplicate detection, focal clarity | Prevents broken images and accelerates bilingual Persian/English writing |
| **Strapi / Payload** | Self-hosted modular REST API, strict RBAC, clean audit logs | Keeps MOK independent on the owner's VPS with zero vendor lock-in |
| **Ghost / HubSpot** | Reading progress bar, newsletter capture, URL redirects (301/302), clean JSON-LD SEO, related content | Boosts engagement and Persian/English search visibility with zero heavy plugins |
| **F-Droid / APKMirror / GitHub Releases** | QR code desktop-to-mobile download bridge, inline SHA-256 checksum + verification snippets, version archive, compatibility hint | Builds visitor trust for direct Android APK sideloading |
| **OWASP** | TOTP RFC 6238 two-factor auth, magic-byte upload inspection, strict `Bearer` auth, SHA-256 asset hashing | Hardens the admin CMS and uploaded APKs against tampering |

## 3. Feature Classification Matrix

### Category 1 — Implemented Now (High Value, Zero Extra Cost, Safe)
1. **Visual Builder Upgrades**: Undo/Redo stack (`Ctrl/Cmd+Z`), Desktop/Tablet/Mobile responsive live preview switcher, Reusable Section Templates library (save & re-insert), optional background video URL.
2. **Optional Server-Side AI Website Assistant (`gemini-helium`)**: Copy generation, rewrite/polish, headline ideas, SEO meta generator, FAQ generator, news drafting, image alt text, Persian ↔ English translation, homepage audit, and admin feature explanations—strictly proposal-only (never auto-publishes or deletes).
3. **Advanced Media Library**: Supports Images, Audio (MP3/WAV/OGG), Documents (PDF), plus existing Video/APK storage; magic-byte binary header validation; SHA-256 duplicate detection; **Where Is This Used?** media usage tracker; type/folder filters.
4. **Advanced Video Center**: Search, featured videos, collection filter, playback speed controls (`0.75x`–`2x`), subtitle track support (`.vtt`), server view tracking, and browser-local Continue Watching memory.
5. **Smart Public UX**: Global Search modal (`Ctrl/Cmd+K`), reading progress bar, visitor bookmarks/favorites, related news/videos, non-intrusive Announcement Banner, Newsletter subscription (stored locally on server DB), share buttons, breadcrumbs, custom 404 page, and optional PWA install prompt + offline banner.
6. **Advanced APK Distribution Center**: Dynamic QR code for direct mobile download, SHA-256 verification command snippet (`sha256sum` / PowerShell), copy/share link, and subtle Android OS compatibility note.
7. **SEO, Redirects & Health Monitoring**: 301/302 Redirect Manager enforced by Express middleware, live SEO audit (alt text, title/description length, duplicate slugs, robots/sitemap), search indexing toggle (`noindex`), dynamic Schema.org JSON-LD (`WebSite`, `SoftwareApplication`, `Article`, `FAQPage`), and Admin System Health + Pending Tasks widget.
8. **Scheduled Publishing**: Optional `scheduledAt` timestamp on News & Videos; server hides scheduled items until publication time passes.
9. **Security Hardening**: Optional RFC 6238 TOTP Two-Factor Authentication inside Admin Security (plus recovery codes), magic-byte binary inspection on uploads (including `PK\x03\x04` check for APKs).

### Category 2 — Prepared Architecturally for Future Expansion
- PostgreSQL + Prisma migration (`deploy/schema.prisma`) for high-concurrency multi-server deployments.
- S3-compatible object storage adapter for offloading large APK/video binaries when traffic scales.
- Additional locales beyond Persian (`fa`) and English (`en`) via the typed `LocalizedText` structure.
- Headless REST API consumption by the MOK Android app (remote banners, release announcements, educational feed).
- Interactive campaign landing pages using saved Section Templates.

### Category 3 — Optional / Requires Approval (Paid Services or External Accounts)
- Transactional email SMTP/API provider (Resend, Mailgun, SES) for sending automated newsletter campaigns.
- Adaptive bitrate video transcoding / CDN (Cloudflare Stream, Mux) if video library exceeds VPS bandwidth.
- External analytics/error monitoring SaaS (Plausible Cloud, Sentry, GA4) using owner-supplied accounts.
- Automated off-site encrypted cloud backup bucket (S3/R2/Backblaze B2).

## 4. Cost, Complexity & Security Summary
- **Incremental Infrastructure Cost**: $0 (uses existing VPS disk, built-in Node `crypto`/`zlib`, and optional existing server-side `GEMINI_API_KEY`).
- **Operational Complexity**: Low (single Node/Express service, zero extra containers or microservices).
- **VPS Safety**: All changes stay strictly inside this independent application and `DATA_DIR`; existing MOK backend, LiveKit, databases, and unrelated Nginx configs remain untouched.
