DWERS - Firebase hosting and Google Play files

1. Every push to the main branch puts the app live by itself (GitHub Actions, see .github/workflows).
   It needs one secret in this repository: Settings > Secrets and variables > Actions >
   New repository secret, named FIREBASE_SERVICE_ACCOUNT_DWERS_9E361, holding the Firebase
   service account key. Then Actions > Deploy to Firebase Hosting > Run workflow.
2. Your app goes live at https://dwers-9e361.web.app
3. Open https://www.pwabuilder.com, type https://dwers-9e361.web.app and choose Android.
   Package ID: com.dwers.moneybook   App name: Dwers
   Download the package. Keep the signing key file and its passwords safe: you need them for every update.
4. PWABuilder's download includes a file called assetlinks.json.
   Copy it over public/.well-known/assetlinks.json, then push the change (or edit the file on github.com) so it deploys again.
   (Without the real file, the Android app shows a browser address bar at the top.)
5. Upload the .aab file to Google Play Console.

When you change the app later: change VERSION in public/sw.js (for example dwers-v2) so phones get the new files.
Data is saved on each phone only (in the browser storage of the app). Sign-in and Google Drive backup are still demo screens.
