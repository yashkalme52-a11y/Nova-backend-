# ORUVIA — Worldwide Daily-Life Assistant

> **Tagline:** Make everyday easier.
> **Visual Identity:** Space + Ocean + Nature (Calm twilight theme)

---

## 🌟 Overview

**ORUVIA** is a complete, production-grade daily-life assistant app built for women and men worldwide. It helps users organize everyday tasks, keep track of saved item locations ("where did I keep that?"), manage shopping lists, handle time-sensitive reminders, and search across all personal data seamlessly without complexity.

---

## 🛠 Features & Module Specifications

- **Home:** Personalized greeting, urgent attention notifications, 10-day trial banner countdown, and live counts for pending items, saved locations, and reminders.
- **Shopping Assistant:** Add, edit, delete, mark purchased, and organize by categories (*Groceries, Household, Personal Care, Medicine, Clothing, Electronics, Other*).
- **My Things ("Where is it?"):** Save item names, exact locations, and optional notes. Fast location-based filtering.
- **Reminders:** Recurring options (*Daily, Weekly, Monthly, Custom*), timezone support, Web Audio chime alerts, SpeechSynthesis TTS reminders, snooze, and missed states.
- **Universal Search:** Instant cross-module search over Shopping, Things, and Reminders with entity source tags.
- **Assistant & Voice Add:** Natural language chat parsing and Web Speech API recognition mapping to user locales with graceful text fallback.
- **Account & Cloud Persistence:** Node.js/SQLite REST backend with JWT authentication, user isolation, JSON data export, and complete account deletion.
- **Family Sharing:** Secure group creation and invite codes for shared shopping lists and reminders.
- **Worldwide Localization (11 Languages + RTL):** EN, HI, MR, ES, FR, DE, PT, AR, JA, KO, ZH with full RTL support.
- **Premium Model ($29.99 Lifetime):** Server-authoritative entitlement via Google Play purchase token verification.

---

## 🔒 Security & Privacy Implementation

1. **Authentication & Authorization:** JWT tokens passed in `Authorization: Bearer <token>` headers. All SQL queries use parameterized arguments (`?`) preventing SQL injection.
2. **Payment Protection:** Direct checkout bypasses are strictly disabled (`403 Forbidden`). Entitlements require server verification of purchase tokens. Unique SQL constraints prevent duplicate token claims.
3. **Privacy Analytics:** Analytics events (`/api/analytics/event`) strictly restrict inputs to static event names (e.g. `reminder_created`) and never record user payload content.
4. **Data Ownership:** Full JSON user export (`/api/auth/export`) and immediate database cascading deletion (`/api/auth/delete`).

---

## 🚀 Quick Start & Environment Setup

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Installation
```bash
npm install
```

### Environment Variables (.env)
Create a `.env` file in the root directory:
```env
PORT=3000
JWT_SECRET=your_production_jwt_secret_key
GOOGLE_PLAY_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```

### Running Development Server
```bash
npm run dev
```

### Running Automated Test Suite
```bash
npm test
```
*Current Result: 15 / 15 Integration Tests Passed (100% pass rate).*

### Production Build
```bash
npm run build
```

---

## 🛒 Google Play Billing Setup Instructions

To activate live Google Play billing verification:
1. Open the [Google Play Console](https://play.google.com/console).
2. Create a In-App Product under your application:
   - **Product ID:** `oruvia_lifetime_premium`
   - **Price:** `$29.99 USD` (One-Time / Non-Consumable / Lifetime)
3. Navigate to **API Access** and link a Google Cloud Service Account with Google Play Android Developer API permissions.
4. Download the Service Account JSON key file.
5. Set `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` in your server environment variables.

---

## 📄 Legal & Compliance Notice

The document templates provided in `server/routes/legal.js` (Terms of Service, Privacy Policy, Premium Purchase Terms) contain explicit flags `[NOTICE: Final Legal & Compliance Human Review Required Prior to Public App Store Release]`. A qualified legal professional should review these documents prior to public deployment.
