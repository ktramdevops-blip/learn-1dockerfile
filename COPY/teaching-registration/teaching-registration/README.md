# Teaching Registration Website

A landing page where students register for a free demo class, plus an admin login to view the registrations.

## Folder structure

```
teaching-registration/
├── server.js              Backend (Express): API, login, saving data
├── package.json           Project settings and dependencies
├── .env.example           Copy to .env and set your admin username/password
├── .gitignore
├── data/
│   └── registrations.json Student registrations (created automatically)
└── public/                Everything the browser loads
    ├── index.html         Landing page + registration form
    ├── login.html         Admin login
    ├── admin.html         Registrations table (after login)
    ├── css/
    │   └── style.css
    └── js/
        ├── register.js    Registration form logic
        ├── login.js       Login logic
        └── admin.js       Admin table, search, delete
```

## How to run in VS Code

1. Install Node.js (LTS) from https://nodejs.org
2. Open this folder in VS Code (File > Open Folder).
3. Open the terminal (Ctrl + `) and run:
   ```
   npm install
   ```
4. Copy `.env.example` to `.env` and change `ADMIN_USER` and `ADMIN_PASS`.
5. Start the site:
   ```
   npm start
   ```
6. Open http://localhost:3000
   - Students register on the landing page.
   - Admin login: http://localhost:3000/login.html

## What the form collects

Student name, course, qualification, mobile number (10-digit Indian number), demo date and demo time slot.

## Customize

- Courses, qualifications and time slots: edit the lists near the top of `server.js` (`COURSES`, `QUALIFICATIONS`, `TIME_SLOTS`).
- Colours: edit the `:root` variables at the top of `public/css/style.css`.
- Contact details: `public/index.html` footer.

## Putting it online

Deploy to any Node.js host (Render, Railway, a VPS). Set `ADMIN_USER`, `ADMIN_PASS` and `PORT` as environment variables there, and use HTTPS. Note: the data is stored in a JSON file, so choose a host with a persistent disk, or move to a database for larger use.
