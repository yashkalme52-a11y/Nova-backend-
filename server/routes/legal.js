const express = require('express');
const router = express.Router();

const LEGAL_DOCS = {
  terms: {
    title: "ORUVIA Terms of Service",
    updated_at: "2026-08-29",
    notice: "[NOTICE: Final Legal & Compliance Human Review Required Prior to Public App Store Release]",
    content: `Welcome to ORUVIA ("Make everyday easier").

1. ACCEPTANCE OF TERMS
By accessing or using ORUVIA, you agree to be bound by these Terms of Service. ORUVIA is a daily-life assistant designed for personal productivity, reminder management, shopping organization, and item location tracking.

2. USER ACCOUNTS & 10-DAY TRIAL
- Every new account is granted 10 days of free, full-feature trial access.
- Following the 10-day trial period, continued access to Premium features requires a one-time lifetime purchase of $29.99.
- ORUVIA does NOT use recurring monthly or annual subscriptions.

3. ACCEPTABLE USE & DATA OWNERSHIP
- You retain full ownership of all personal items, reminders, notes, and locations entered into ORUVIA.
- You agree not to misuse the service, attempt unauthorized access to other user accounts, or interfere with system security.

4. FAMILY SHARING
- Selected lists and reminders may be explicitly shared with family members via unique invite codes.
- Private records remain strictly isolated to your user account unless explicitly designated as shared.

5. LIMITATION OF LIABILITY
ORUVIA provides daily-life assistance on an "as-is" basis. ORUVIA is not liable for missed real-world appointments, delayed notifications caused by operating system background restrictions, or device hardware failures.`
  },
  privacy: {
    title: "ORUVIA Privacy Policy",
    updated_at: "2026-08-29",
    notice: "[NOTICE: Final Legal & Privacy Human Review Required Prior to Public App Store Release]",
    content: `ORUVIA is built on a core principle of strict user privacy and data security.

1. DATA WE COLLECT
- Account Information: Email address, encrypted password hash (bcrypt), full name.
- Daily Life Data: Shopping items, saved item locations, reminders, and user settings.
- Voice Data: Voice inputs are processed locally via browser/OS Web Speech APIs. ORUVIA NEVER performs continuous background microphone recording or passive audio eavesdropping.

2. DATA ISOLATION & SECURITY
- All personal database records are isolated at the server level using user-specific database foreign keys and JSON Web Tokens (JWT).
- Plaintext passwords are NEVER stored or logged.

3. USER RIGHTS: EXPORT & DELETION
- Export: You may download a complete JSON export of all your stored data anytime from Settings.
- Account Deletion: You may permanently delete your account at any time. Account deletion purges all your shopping items, stored locations, reminders, and settings instantly from our active database.

4. THIRD-PARTY SERVICES & PAYMENTS
- Payment processing for the $29.99 lifetime purchase is handled via secure payment gateways (e.g. Google Play Billing / Stripe). ORUVIA never stores full credit card numbers on its servers.`
  },
  premium_terms: {
    title: "ORUVIA Premium Purchase Terms",
    updated_at: "2026-08-29",
    notice: "[NOTICE: Final Legal & Payment Compliance Human Review Required Prior to Public App Store Release]",
    content: `ORUVIA PREMIUM PURCHASE TERMS:

- Price: $29.99 USD One-Time Purchase.
- Billing Type: ONE-TIME PAYMENT (Lifetime Entitlement).
- NO Subscriptions: No monthly charges, no annual renewals, no recurring billing.
- Entitlement Restore: Your purchase entitlement is tied permanently to your authenticated account email and can be restored across devices anytime.`
  }
};

// GET /api/legal/:docType
router.get('/:docType', (req, res) => {
  const { docType } = req.params;
  const doc = LEGAL_DOCS[docType];
  if (!doc) {
    return res.status(404).json({ error: "Legal document not found." });
  }
  res.json(doc);
});

module.exports = router;
