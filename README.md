# Heritage Gaming Cafe (React Native / Expo)

Pura app React Native me hai (Android, iOS aur Web). Koi HTML file nahi.

## Run
    npm install
    npx expo install --fix
    npx expo start --web -c      (browser)
    npx expo start               (phone par Expo Go se QR scan)

## Vercel
GitHub par push karo, Vercel me import karo, Deploy dabao.
`vercel.json` me build command aur output folder (`dist`) pehle se set hai.

## Flow
Home -> Games / Game detail -> Book (4 steps: game, date & time, confirm, payment)
-> UPI QR (2 min timer, reference no. ya screenshot) ya Cash on counter
-> Processing -> Ticket (printer animation, barcode, Download PDF, Share)
-> Bookings (login required; cancel, ID card, Get help) -> My Tickets (support)
Login: Google -> mobile number -> success. Offers + coupons, Notifications, Profile, Legal, Cookie banner, custom 404.

## Files
- App.js          navigation (tabs + stack)
- Screens.js      Home, Games, Game detail, Offers, Notifications
- Booking.js      booking flow, coupon sheet, UPI gateway, processing
- Ticket.js       ticket card, barcode, printer animation, download/share
- Account.js      Bookings, ticket view, support tickets, Profile, Login, Legal
- NotFound.js     custom 404 page
- Cookie.js       cookie banner, cookie policy
- GoogleIcon.js   Google logo (google-logo.png)
- googleAuth.js   Google sign-in (abhi demo; real login yahin lagana)
- store.js        saved data (login, bookings, tickets) in AsyncStorage
- data.js         games, prices, offers, coupons, helpers
- legalData.js    legal text
- ui.js, theme.js shared components, colors, images

## Payment setup
`data.js` me `UPI_ID` aur `UPI_NAME` apni asli UPI ID se badal dena.

## Real Google login (baad me)
`googleAuth.js` ke `signInWithGoogle()` me demo code hata kar real login lagao. Return: `{ name, email, picture }`.

## Supabase (database + Google login) + Vercel keys
1. supabase.com par project banao. SQL Editor me `supabase.sql` ka poora text paste karke Run karo (dobara run karna safe hai).
2. Supabase > Authentication > Providers > Google: ON karo, Google Cloud ka Client ID / Secret daalo.
3. Authentication > URL Configuration: Site URL = apni Vercel site, Redirect URLs me bhi wahi site (testing ke liye `http://localhost:8081` bhi).
4. Supabase > Project Settings > API se 2 cheezein copy karo: Project URL aur `anon` public key.
5. Vercel > Project > Settings > Environment Variables me ye 2 add karo (Production + Preview), phir Redeploy:
       SUPABASE_URL
       SUPABASE_ANON_KEY
   (EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY naam bhi chalte hain.)
   Build se pehle `scripts/gen-env.js` ye keys `env.generated.js` me copy karta hai. Build log me
   `[gen-env] Supabase keys found` dikhna chahiye.
   `service_role` key kabhi app ya Vercel me mat daalna.
6. Site par ek baar Google se login karo, phir SQL Editor me apne ko admin banao (steps `supabase.sql` ke top par likhe hain).

Keys na ho to app purane local/demo mode me chalta hai.

## Admin commands (SQL Editor ya apna admin app)
    select admin_ban_phone('9876543210', 'Fake bookings');        -- phone permanent ban (Banned page dikhega)
    select admin_unban_phone('9876543210');
    select admin_set_maintenance(true, 'Website under maintenance', 'Back soon!', now() + interval '2 hours');
    select admin_set_maintenance(false);                           -- site wapas on
UPI payment verify: `bookings` table me `payment_status` ko `Paid` karo. Ticket reply: `tickets` me `admin_reply` likho (status `in_progress` / `closed`).
Naye files: `supabase.js` (connection), `Status.js` (Maintenance + Banned pages), `supabase.sql`.
