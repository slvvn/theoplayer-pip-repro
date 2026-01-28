# THEOPlayer PiP Crash

This is a reproduction repo for a THEOPlayer bug in React Native when using PiP on Android with reparentPiP enabled.

## Get started

1. Install dependencies

   ```bash
   pnpm install
   ```

2. Prebuild

   ```bash
   pnpm expo prebuild
   ```

3. Build and run the app

   ```bash
   pnpm android
   ```

## Reproduction steps

1. Open the app on Android, the video starts playing automatically
2. Enter PiP using the player control button
3. Close PiP using the native interface
4. Notice how the video player is gone in the UI
