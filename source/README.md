# LocalRepair - source code

This folder is the React/Vite source of the website. You only need it if you want to change the code.
The ready-to-run XAMPP site is the parent folder (see ../readme.txt).

Rebuild after changes:
    npm install --legacy-peer-deps
    npm run build
Then copy everything inside "dist" into the parent "localrepair" folder (keep its api folder, .htaccess,
db-status.html and localrepair.sql).

"npm run dev" starts a separate Node demo server that uses database.json. It does NOT use MySQL.
