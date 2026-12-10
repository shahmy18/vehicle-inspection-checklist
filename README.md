# Vehicle Arrival Inspection Checklist

A lightweight, responsive, browser-only starter project for recording a vehicle's condition when it arrives at an automotive workshop.

## Features

- Customer, booking and vehicle information fields.
- Checklist groups for exterior/body, interior, lights/electrical, tyres/safety, visible engine-bay checks and other items.
- Per-item statuses: Not checked, Good, Attention or N/A.
- Notes for individual checklist items, plus overall damage and customer-instruction notes.
- Inspection completion progress indicator.
- Automatic draft saving in the current browser using `localStorage`.
- Print-friendly inspection report.
- Export inspection data as JSON.
- Optional temporary photo previews.
- Responsive layout for desktop, tablet and mobile.
- No external libraries, build tools or server required.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Fill out the inspection and use **Print report** or **Export JSON** to keep a copy.

You can also use VS Code's Live Server extension, but it is not required.

## Publish with GitHub Pages

1. Create a public GitHub repository and upload `index.html`, `styles.css`, `app.js` and `README.md` to the repository's root.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.
5. GitHub Pages will provide a public website URL after deployment.

GitHub's interface can change; consult its Pages documentation if the menu labels differ: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Data and privacy notes

- This starter project has no backend and does not send information to a server.
- Draft details are stored in the browser's `localStorage` on the device where the page is used. Anyone with access to that browser profile may be able to view the saved draft. Do not use shared devices for real customer information.
- The photo picker only shows temporary previews. Photos are not saved, uploaded or embedded in the JSON export or print report.
- The JSON export is a local download. Store it securely because it may contain customer and vehicle information.
- This is a starter template, not a certified inspection, roadworthiness or safety assessment. A qualified staff member should adapt the checklist to the workshop's procedures and applicable local requirements.

## Before using in a real workshop

This project is a front-end prototype only. It does not provide user accounts, role permissions, a shared database, backups, appointment-system integration, audit logs or server-side access controls. Those features require a properly secured backend and privacy review.

## Suggested contribution workflow

If you publish this as open source, include only code and sample data you have permission to share. Invite genuine users and developers to report issues, propose improvements and submit pull requests. Do not create fake contributors, downloads or usage statistics to qualify for any program.
