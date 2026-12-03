# Wedding Questionnaire Setup

## Overview
The wedding questionnaire system uses a simple password-based access model with `astro-password` integration for route protection.

## How It Works

### 1. Guest Access
- Guests receive an email with the questionnaire link and access password
- They visit `/wedding-questionnaire/` and enter the password
- Upon successful authentication, they can access the Google Form embed
- Access is stored in an HTTP-only cookie that lasts 24 hours

### 2. Admin Actions
- Wedding coordinator opens the Weddings admin panel `/booking-manager/weddings/`
- Finds the **Wedding Questionnaire** section
- Enters guest email address(es)
- Clicks "Send Questionnaire"
- Guests receive the email with the access password and link

### 3. Email Template
The template at `emails/wedding-questionnaire/index.mjml` includes:
- An "Access code" section displaying `{{password}}`
- A button linking to `/wedding-questionnaire/login/`
- Instructions for guests
- Current year footer using `{{currentYear}}`

## Configuration

### Environment Variable
```bash
WEDDING_QUESTIONNAIRE_PASSWORD=GUEST123  # Set a 6-digit code or any password
PUBLIC_WEDDING_QUESTIONNAIRE_PASSWORD=GUEST123 # Exists for the wedding coordinator to copy/use from the Weddings admin panel
```

This password is shared with all guests. Change it whenever you want to revoke access to previous guests.

### Astro Config
The integration is configured in `astro.config.mjs`:
```javascript
astroPassword({
  password: process.env.WEDDING_QUESTIONNAIRE_PASSWORD || 'changeme',
  paths: '/wedding-questionnaire/[...path]',
  auth: {
    path: '/wedding-questionnaire/login',
  },
  maxAge: 8172800, // 48 hours
})
```

## Files Changed

- `astro.config.mjs` - Added astro-password integration
- `.env.example` - Added WEDDING_QUESTIONNAIRE_PASSWORD example
- `src/pages/wedding-questionnaire/index.astro` - Simple page with Google Form embed
- `netlify/functions/admin-send-wedding-questionnaire-email.ts` - Simplified to use `password` variable
- `src/components/admin/WeddingsAdmin.tsx` - Added questionnaire email section
- `emails/wedding-questionnaire/index.mjml` - Email template with password variable

## To Use

1. Make sure `WEDDING_QUESTIONNAIRE_PASSWORD` and `PUBLIC_WEDDING_QUESTIONNAIRE_PASSWORD` is set in your `.env`
2. Go to the Wedding Admin panel
3. Scroll to "Wedding Questionnaire" section
4. Enter guest email(s)
5. Click "Send Questionnaire"
6. Guests will receive an email with the password and link

## Changing the Password

To change the access password:
1. Update `WEDDING_QUESTIONNAIRE_PASSWORD` and `PUBLIC_WEDDING_QUESTIONNAIRE_PASSWORD` in `.env`
2. Redeploy or restart the dev server
3. Send new emails to guests with the updated password
4. Previous guests can no longer access the questionnaire

## Notes

- The password is shared across all weddings
- Each guest has 48-hour access after entering the password correctly
- The access is session-based using HTTP-only cookies
- No database changes needed; much simpler than token-based approach!
