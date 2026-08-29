# ORUVIA — Daily-Life Personal Assistant

> **Tagline:** Make everyday easier.

ORUVIA is a simple, calm, trustworthy, and privacy-first daily-life personal assistant web and mobile application. It helps users remember, organize, and quickly access everyday information without complexity.

---

## 🌟 Visual Identity & Product Principles
- **Visual Design Tokens:** Space + Ocean + Nature (Twilight Ocean dark mode & Ocean Mist light mode)
- **Tone:** Calm, Caring, Premium, Natural, Modern, Gender-neutral, Trustworthy
- **Product Model:** **10 Days Free Access**, followed by a **$29.99 One-Time Lifetime Purchase**. No recurring monthly or annual subscriptions.

---

## 🚀 Key Modules & Capabilities
1. **Home Overview:** Smart urgent attention bar, summary cards, trial countdown, and quick actions.
2. **Shopping Assistant:** Categorized shopping lists, quantity support, pending vs. purchased filter.
3. **My Things:** Personal item location tracker ("Passport -> Bedroom drawer") with notes and optional photo attachment.
4. **Reminders:** Timezone-aware scheduling, snooze (15m/1h/tomorrow), recurring patterns, and lifecycle tracking (`DUE_NOW`, `MISSED`, `UPCOMING`).
5. **ORUVIA Chat Assistant:** Natural language processing endpoint (`/api/assistant/chat`) converting queries into real ORUVIA actions.
6. **Voice Assistant:** Web Speech API voice recognition with natural text fallback and explicit microphone permissions (no continuous background recording).
7. **Universal Search:** Fast, case-insensitive cross-module search.
8. **Family Sharing:** Secure family group creation and item sharing via invite codes.
9. **Privacy & Control:** JSON personal data export (`/api/auth/export`) and permanent account deletion (`/api/auth/delete`).
10. **Legal Compliance:** In-app pages for Terms of Service, Privacy Policy, and Premium Purchase Terms (`/api/legal/:docType`).
11. **Worldwide i18n:** Multi-language support across 11 languages (EN, HI, MR, ES, FR, DE, PT, AR, JA, KO, ZH) with full RTL support for Arabic.

---

## 🛠️ Local Development & Testing

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
```bash
npm install
```

### Run Server & Development
```bash
# Start Node.js Express server on port 3000
npm start

# Run Vite development server for client
npm run dev
```

### Automated Testing
```bash
# Run Jest integration test suite (15 integration tests)
npm test
```

### Production Build
```bash
# Compile Vite frontend into dist/
npm run build
```

---

## 🔐 Production Environment Variables

Configure the following environment variables in production:

```env
PORT=3000
NODE_ENV=production
JWT_SECRET=your_production_super_secret_jwt_key
DATABASE_PATH=./database.sqlite

# Google Play Billing Integration
GOOGLE_PLAY_PACKAGE_NAME=com.oruvia.app
GOOGLE_PLAY_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
```

---

## 📲 Android Packaging & Google Play Setup Guidance

To package ORUVIA for Android deployment (e.g. via TWA / Capacitor / React Native WebView / Android Studio):

1. **Google Play Console Setup:**
   - Create an application entry in Google Play Console (`com.oruvia.app`).
   - Navigate to **Monetize -> Products -> In-app products**.
   - Create an in-app product with Product ID `oruvia_lifetime_premium` priced at **$29.99 USD** (Non-consumable).

2. **Google Play Developer API Service Account:**
   - Link a Google Cloud Service Account in Google Play Console API Access.
   - Assign `Google Play Android Developer` permission.
   - Download the JSON Service Account Key and set `GOOGLE_PLAY_SERVICE_ACCOUNT_KEY` in server environment.

3. **Android Native WebView / TWA Integration:**
   - Bind Google Play Billing Library v6+ in your Android wrapper.
   - Pass the returned `purchaseToken` to `POST /api/premium/google-play-verify`.

---

## 📋 Manual Setup Steps Remaining for Production Release

1. Set a strong `JWT_SECRET` in production `.env`.
2. Configure Google Play Developer API service account key for server-side token validation.
3. Link payment merchant account (Google Play Billing / Stripe) in Google Play Console.
4. Perform final human legal review of Terms of Service and Privacy Policy text in `server/routes/legal.js`.
