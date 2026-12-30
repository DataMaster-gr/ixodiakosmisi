<?php
/**
 * Template for the booking form settings. Placeholders only: never put real values in this file (the repo is public).
 *
 * On the server, copy it next to contact.php as  ixodiakosmisi-config.php  and fill in the real values there.
 * (PHP on this hosting can only read the site's own folder. .htaccess blocks the file and git ignores it.)
 */
return [
    // Mailbox that sends the e-mails
    'smtp_host'   => 'mail.example.com',
    'smtp_port'   => 465,              // 465 = SSL, 587 = STARTTLS
    'smtp_secure' => 'ssl',            // 'ssl' (465) or 'tls' (587, STARTTLS)
    'smtp_user'   => 'noreply@example.com',
    'smtp_pass'   => 'CHANGE-ME',

    // Sender, and where the bookings arrive
    'from_email'  => 'noreply@example.com',
    'from_name'   => 'Φόρμα κράτησης',
    'to_email'    => 'inbox@example.com',

    // Any 64 random letters and numbers. Signs the form's start time and hides visitors' IPs in the rate limit.
    'secret'      => 'CHANGE-ME-64-RANDOM-LETTERS-AND-NUMBERS',
];
