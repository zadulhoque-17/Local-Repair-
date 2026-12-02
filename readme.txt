=====================================================================
 LOCALREPAIR  -  XAMPP SETUP, MYSQL DATABASE AND DEMONSTRATION GUIDE
 Verified On-Demand Home & Office Repair Marketplace  (Team Protocol Pioneers)
=====================================================================

WHAT IS IN THIS FOLDER
----------------------
 localrepair\
   index.html, assets\    The website (React, already built - no Node.js needed)
   api\db.php             MySQL connection settings and database helpers
   api\index.php          The PHP API (login, register, bookings, jobs, bids, reviews...)
   .htaccess              Apache rules that send /api/... to the PHP API
   localrepair.sql        The MySQL database (tables + sample data) - import this in phpMyAdmin
   db-status.html         Live "database status" page, used for the demonstration
   source\                React source code (only needed if you want to edit the website)
   readme.txt             This file

REQUIREMENTS
------------
 * XAMPP for Windows (any recent version: Apache + MySQL/MariaDB + PHP 7.4 or newer)
   installed on the D drive, i.e.  D:\xampp
 * A web browser (Chrome, Edge or Firefox)


PART 1 - INSTALL THE WEBSITE IN XAMPP  (D:\xampp\htdocs)
=========================================================
 1. Open XAMPP Control Panel (D:\xampp\xampp-control.exe).
    Click START next to  Apache  and next to  MySQL.  Both must turn green.
 2. Copy the whole "localrepair" folder into
        D:\xampp\htdocs\
    so that you have:   D:\xampp\htdocs\localrepair\index.html
                        D:\xampp\htdocs\localrepair\api\index.php   (etc.)
 3. Create the database (see Part 2), then open
        http://localhost/localrepair/
    in the browser.

If Apache will not start because port 80 is busy (Skype, IIS, another web server), click
Config > httpd.conf in XAMPP and change "Listen 80" to "Listen 8080", then use
http://localhost:8080/localrepair/ instead.


PART 2 - IMPORT THE DATABASE INTO MYSQL (phpMyAdmin)
=====================================================
 1. Open  http://localhost/phpmyadmin   (or click Admin next to MySQL in XAMPP).
 2. Click the  Import  tab at the top.
 3. Click "Choose File" and select
        D:\xampp\htdocs\localrepair\localrepair.sql
 4. Leave the other settings as they are and click  Go  at the bottom.
 5. On the left you will now see a database called  localrepair  with 8 tables:
        users           registered customers and admin
        technicians     technician profiles and verification status
        services        service catalogue and price ranges
        bookings        every booking, payment and status
        jobs            jobs posted by customers
        job_bids        bids/quotes technicians sent on those jobs
        reviews         customer and technician reviews
        notifications   in-app notifications
 Importing localrepair.sql again at any time RESETS the database to the original sample data.

 Database connection (only change if needed): open  api\db.php  in Notepad. The defaults match XAMPP:
        host 127.0.0.1   port 3306   user root   password (empty)   database localrepair
 If you set a MySQL root password, put it in DB_PASS.

 Check the connection:  http://localhost/localrepair/api/status
 It must show  "connected": true  and the number of rows in each table.


PART 3 - LOG IN AND USE THE WEBSITE
===================================
 Open  http://localhost/localrepair/   and click "Sign In / Register".
   Customer:     phone 01712345678   (Asif Rahman)         or register a new customer
   Technician:   phone 01911223344   (Tariqul Islam)        or register a new technician
   Admin:        choose the Admin tab, security PIN  2026
 Once signed in you stay signed in (PHP session) until you press Log Out.


PART 4 - HOW TO DEMONSTRATE THAT NEW ENTRIES ARE SAVED IN THE DATABASE
=======================================================================
 How it works: when the website opens it loads everything from MySQL. Every new registration,
 booking, job, bid, payment, review and profile change is sent to the PHP API and stored in the
 MySQL tables automatically - there is no "save" button to press.

 Set up the demo screen (two browser windows side by side):
   Window A:  http://localhost/localrepair/                (the website)
   Window B:  http://localhost/localrepair/db-status.html  (live row counts, refreshes every 3 seconds)
   Window C:  http://localhost/phpmyadmin  >  localrepair   (the real database tables)

 Demonstration steps (say what you do, then show the table):
   1. REGISTER A CUSTOMER
        Window A: Sign In / Register > Register Now > fill name, phone, address > Complete Registration.
        Window B: the "users" count goes up by 1 (marked NEW).
        phpMyAdmin: localrepair > users > Browse  -> the new customer is the newest row.
   2. MAKE A BOOKING
        Window A: Book Verified Tech > pick a technician > Step 2 (date, address) > Step 3 > Confirm Appointment.
        Window B: "bookings" goes up by 1.   phpMyAdmin: bookings > Browse -> new booking, status "pending".
   3. UPDATE A BOOKING / PAY
        Window A: My Bookings > pay or change status.
        phpMyAdmin: refresh bookings > status, payment_status, payment_method, transaction_id changed.
   4. POST A JOB AND SEND A BID
        Window A (customer): post a job.  -> table "jobs" gets a row.
        Window A (technician): open the job and submit a quote. -> table "job_bids" gets a row.
   5. LEAVE A REVIEW
        Window A: rate a completed booking.   -> table "reviews" gets a row.
   6. REGISTER A TECHNICIAN, THEN APPROVE HIM AS ADMIN
        Register a technician -> table "technicians" gets a row with verification_status = pending.
        Log in as Admin (PIN 2026) and approve -> verification_status becomes "verified" in phpMyAdmin.
   7. PROVE IT IS THE DATABASE (not the browser):
        Open the website in a different browser (or a private window), log in -
        the same new data appears, because it is loaded from MySQL.
   8. EDIT IN phpMyAdmin AND SEE IT ON THE SITE:
        In phpMyAdmin open table bookings > Edit a row, change "status" > Go.
        Refresh the website - the new status is shown.

 If MySQL is stopped the website shows its sample data from the browser only and nothing new is
 saved to the database. Start MySQL in XAMPP and reload the page.


PART 5 - EXPORT THE DATABASE FROM phpMyAdmin (backup / submission)
===================================================================
 1. Open http://localhost/phpmyadmin and click the database  localrepair  on the left.
 2. Click the  Export  tab.
 3. Export method: Quick      Format: SQL      then click  Go.
    (For more control choose "Custom" > tick "Add DROP TABLE / VIEW / PROCEDURE / FUNCTION" so the file
     can be re-imported over an existing database > Go.)
 4. Your browser downloads  localrepair.sql  - this file contains all tables and ALL the data
    saved so far (including entries you added during the demonstration).
 5. To restore it on another computer: install XAMPP, start MySQL, open phpMyAdmin > Import >
    choose that file > Go.

 Command-line alternative (Command Prompt):
        D:\xampp\mysql\bin\mysqldump -u root --databases localrepair > D:\localrepair_backup.sql


TROUBLESHOOTING
===============
 * Page shows but nothing is saved / "MySQL is not reachable" in the browser console (F12):
   MySQL is not running or the database was not imported. Do Part 2, then check /api/status.
 * http://localhost/localrepair/api/status shows "Not Found" (404):
   Apache needs mod_rewrite and .htaccess enabled (default in XAMPP). In D:\xampp\apache\conf\httpd.conf make sure
   the line  LoadModule rewrite_module modules/mod_rewrite.so  has no # in front, and in the <Directory "D:/xampp/htdocs">
   block it says  AllowOverride All.  Restart Apache.
 * "Cannot connect to the MySQL database" message: check api\db.php (user/password/database) and that MySQL is green.
 * Old data keeps showing after re-importing: press Ctrl+F5 in the browser.
 * The site shows a blank page: make sure you copied the complete folder, including the "assets" folder.


WHAT WAS CHANGED FOR XAMPP / MYSQL
==================================
 * Folder renamed to "localrepair"; database file renamed to localrepair.sql.
 * The website is built with relative paths so it runs from  htdocs\localrepair  (or any folder).
 * api\ now holds one PHP API (index.php + db.php). All data is stored in MySQL only; the old
   database.json file is no longer used by the XAMPP version.
 * The website loads its data from MySQL on start and saves every change to MySQL automatically.
 * Login sessions use PHP sessions (the user stays signed in until Log Out).
 * Added db-status.html (live demonstration page) and api/status (connection check).
 * Website look, pages and features are unchanged.
