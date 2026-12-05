# ASI FOREVER

Publish this folder on Render from GitHub.

## 1. Put it on GitHub

1. Unzip this folder.
2. On GitHub, create a new empty repository (no README, no license).
3. Upload every file in this folder, including `render.yaml`. Do not upload `node_modules`.

## 2. Publish on Render

1. Open Render → **New** → **Blueprint**.
2. Connect the GitHub repo. Render reads `render.yaml`.
3. Apply the blueprint and wait for the deploy.
4. Open the URL Render gives you.

If you create a **Web Service** by hand instead of a Blueprint:

- Build command: `npm install && npm run build:render`
- Start command: `node .output/server/index.mjs`
- Environment: `NODE_VERSION` = `22`, `HOST` = `0.0.0.0`, `VITE_AUTH_ENABLED` = `false`

## Lock screen (passcode)

The site opens on a lock screen. The default passcode is **1432**.

To change it, run this once in the project folder, then redeploy:

```
node scripts/set-passcode.mjs 2580
```

(4 to 8 digits.) You can also edit the hint and the welcome name in `src/lib/passcode.ts`.
Changing the passcode locks every phone again, even ones that chose "Keep this phone unlocked".

This is a privacy screen for a personal site, not bank-grade security: the pages are still
part of the site's files. Do not put anything secret in it.
