# ALFA Mobile PWA / Median.co Setup

## What changed
- Added a web app manifest and app icons.
- Added a service worker that caches the app shell and same-origin assets for offline reopening after the first successful online load.
- Added a mobile bottom navigation layout for narrow screens.
- Kept the existing localStorage data store, so records remain on the same device/browser profile.

## Build
1. Install Node.js (LTS).
2. Run `npm install` in the project folder.
3. Run `npm run build`.
4. Publish the generated `dist` folder to an HTTPS static host.

## Median.co
1. Create a new Median app using the hosted HTTPS web-app URL as its start URL.
2. Use the same URL as the app's home/start page.
3. Enable the normal Android internet permission for the first load and any optional online features.
4. Test once while online, open every main section, then enable airplane mode and reopen the app to verify the cached shell and local records.

## Offline notes
- The first visit must happen online so the service worker can install and cache the app files.
- Student, fee, furniture, stationery, and settings data are stored locally in that app/browser storage. They do not automatically sync to another phone or computer.
- Clearing app/site storage or uninstalling an app that clears its WebView data can remove locally stored records. Export/backup should be added before using this for real school records.
- Offline mode is not a substitute for a tested backup strategy. Use sample data until backup and restore are implemented.
