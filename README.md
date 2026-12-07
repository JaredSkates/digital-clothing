## Get started w/ Digital Clothing

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start

   For IOS:
   npx expo start --dev-client
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Project Structure

- **app/**: Screens and routes. Keep them thin.
- **components/**: Reusable UI components.
- **constants/**: Static values (theme, gradients).
- **hooks/auth/**: Client-side Clerk sign-in, SSO, and user-sync hooks.
- **lib/api.ts**: Client-safe authenticated requests to Expo API routes.
- **server/**: Clerk token verification, Neon/Drizzle access, and database services. Keep server code out of client imports.
- **lib/db/schema.ts**: Drizzle schema for user-owned closet items and saved outfits.
- **types/**: TypeScript types and interfaces.
- **utils/**: Pure helper functions (formatting, conversions).

**Auth/data flow:** screens use client hooks and API helpers; API routes verify Clerk tokens, scope closet queries to the verified user, and call server services that use Neon. The app never connects to Neon directly.

**Database setup:** set `CLERK_SECRET_KEY` and `DATABASE_URL` in the server environment, then run `npx drizzle-kit migrate` against a new, empty Neon database. Keep both values private. The migration creates the closet/outfit enums and tables and relates each record to its Clerk user.

**API deployment:** API routes run on the Expo Router server. In development, relative `/api/...` requests use the dev server. For production native builds, set `EXPO_PUBLIC_APP_ORIGIN` to the deployed app server URL; `app.config.js` passes it to Expo Router. Configure `CLERK_SECRET_KEY` and `DATABASE_URL` on that server as private environment secrets.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.
