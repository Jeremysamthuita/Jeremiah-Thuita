# Google Drive portfolio storage

The portfolio is a static site. Browser `localStorage` only affects the current browser, so shared changes require the Apps Script endpoint described here.

## Deploy the storage service

1. In [Google Apps Script](https://script.google.com/), create a project and copy the contents of `drive-storage.gs` into its script editor.
2. Select and run `setupPortfolioStorage`. Approve the requested Google Drive access. In the execution log, copy the **Owner write token** and keep it private.
3. Deploy the project as a web app:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Copy the deployed web app URL ending in `/exec`.
5. In `index.html`, set `DRIVE_STORAGE_URL` to that URL and publish the site update.

The endpoint allows public reads because the portfolio itself is public. Writes require the random owner token; the token is not part of the published site.

When updating `drive-storage.gs`, authorize external requests if prompted, then update the existing Apps Script deployment **before publishing the matching `index.html`**: open **Deploy → Manage deployments**, edit the web app deployment, select **New version**, then deploy. The `/exec` URL stays the same. The current script includes a shared 10-minute GitHub API cache so visitors do not each consume the GitHub rate limit; the portfolio temporarily falls back to GitHub's direct API until this version is deployed.

## Publish and edit

1. Open the deployed portfolio and sign in to the Owner Portal.
2. Open **Security & Backup**, paste the owner write token, and choose **Unlock shared saving**. The token stays in that browser tab's session storage.
3. Choose **Publish this device's data** once to initialize Drive with the current browser's saved portfolio. On successful publishing, later admin changes sync automatically.
4. Other devices and visitors load the shared Drive version when opening the portfolio. To make changes on another device, sign in to the Owner Portal there and enter the same owner token for that tab.

Keep the script project and owner token private. The Drive JSON file is private to the Google account; public visitors read portfolio data through the web app.
