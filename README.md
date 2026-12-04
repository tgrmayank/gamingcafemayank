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
