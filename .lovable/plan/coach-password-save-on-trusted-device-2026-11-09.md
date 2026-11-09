# Coach password: save on trusted device

## What the security standard says
NIST SP 800-63B, ANSSI and the UK NCSC no longer recommend forcing a new password every 90 days. Change it only if it may have leaked. They do recommend a long password, a check against leaked passwords (already on), the browser's password manager, and staying signed in only on your own devices.

## What you will get
1. **Save password on this device:** the sign-in page will be set up so Microsoft Edge (your default), Chrome, Safari or your phone offers to save the password and fill it in automatically next time.
2. **"Se souvenir de cet appareil" checkbox** on the sign-in page. Checked: you stay signed in on this device. Unchecked (for example on a school computer): you are signed out when you close the browser.
3. **"Mot de passe oublié"** keeps working exactly as it does today.

No forced password change and no reminder.

## Technical details
- `connexion.tsx`: add `name` + `autocomplete="username"` / `"current-password"` (sign-in) and `"new-password"` (sign-up); keep it a real `<form>` submit so password managers detect it.
- Remember-me checkbox, checked by default. Unchecked: store a "don't remember" flag in localStorage and a marker in sessionStorage. In `__root.tsx`, on load, if the flag is set and the marker is missing (meaning a new browser session), call `supabase.auth.signOut()`. Checking the box on a later sign-in clears the flag.
- No database changes. Note the behaviour in SPEC.md.
