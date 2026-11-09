# Coach password: save on trusted device + 90-day renewal

## What the security standard says
The current reference (NIST SP 800-63B, also what ANSSI and the UK NCSC recommend):
- **Forced password changes every 90 days are no longer recommended.** People end up choosing weaker passwords (Password1 → Password2). You should change it right away only if it may have leaked.
- **Recommended instead:** a long password (12+ characters), a check against known leaked passwords (already on for your account), saving it in the browser's password manager, staying signed in only on your own devices, and a confirmation step to change it.

So the plan follows the standard. You get a **gentle reminder** at 90 days, not a forced lockout. If you would rather have a forced change, say so and I will adjust step 4.

## What you will get
1. **Save password on this device:** the sign-in page will be set up so Chrome/Safari/your phone offer to save the password and fill it in later.
2. **"Se souvenir de cet appareil" checkbox** on the sign-in page. Checked: you stay signed in on this device. Unchecked (for example a school computer): you are signed out when you close the browser.
3. **"Changer mon mot de passe"** in the coach space. You must type your current password, then the new one twice (12 characters minimum for new passwords).
4. **90-day reminder:** after 90 days without a change, a polite banner at the top of the coach space says « Ton mot de passe a plus de 90 jours — pense à le renouveler », with a button that opens the change form. You can close it for 7 days.
5. "Mot de passe oublié" keeps working as it does today.

## Technical details
- `connexion.tsx`: `autocomplete="username"` / `"current-password"` / `"new-password"` and `name` attributes. Remember-me unchecked → set a sessionStorage marker; on app load, if a localStorage flag says "don't remember" and the marker is missing (new browser session), sign out.
- New change-password form in `_authenticated/coach.tsx` → `supabase.auth.updateUser({ password, current_password })`; turn on `require_current_password` via configure_auth.
- Track the change date in a small `coach_security` table (user_id PK, password_changed_at), with RLS limited to the owner, updated on change and on reset-password. Banner shows if more than 90 days old or no row exists (first reminder 90 days after first row creation).
- Test: reminder logic (89 days → no banner, 91 days → banner).
- Record in SPEC.md under technical rules.
