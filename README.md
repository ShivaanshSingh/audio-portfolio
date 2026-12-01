# Shivaansh Singh — Audio Production Portfolio

Minimal audio production portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Firebase Spark Plan ($0/month)** (Firestore + Authentication only — no Blaze Storage required).

## Gig Categories (Up to 5 Managed Gigs)
- **Cinematic Scores**
- **Hip Hop Beats**
- **SFXs & Sound Design**
- **Creation for Personal Profit**
- **Freelance Work**

## Firebase Spark Plan Setup ($0/month)
1. Copy `.env.local.example` to `.env.local` and fill in your Firebase Web App credentials.
2. In **Firebase Console** (Spark Plan):
   - Enable **Firestore Database** and paste `firestore.rules` under **Rules**.
   - Enable **Authentication -> Email/Password** and create/sign up your admin email.
   - *(No Firebase Storage / Blaze plan needed — uploaded audio files are stored in `public/audio/` via `/api/upload-audio`, embedded inline for clips under 650 KB, or linked via external MP3/WAV URLs.)*
3. Declare your email-based admin role in **Firestore Database**:
   - Collection: `users`
   - Document ID: `<your-admin-email-lowercase>` (e.g. `shivaansh@example.com`)
   - Fields:
     - `email`: `"<your-admin-email-lowercase>"`
     - `usertype`: `"admin"`
4. Open `/studio` to sign in as admin, seed up to **5 gigs**, edit titles/prices/descriptions/audio files, and manage booking inquiries.

## Run Locally
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (portfolio) or [http://localhost:3000/studio](http://localhost:3000/studio) (admin panel).
