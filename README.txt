PROSAFE WEBSITE - HOW TO USE
============================
All files sit in this one folder. Upload the whole folder's contents to the website root (public_html) on any PHP hosting.

Layout: seven independent pages with shared navigation: index.html (Home), about.html, services.html, industries.html, gallery.html, insights.html and contact.html. privacy.html is a separate policy page. Each tab loads its own HTML page. The quote form lives in contact.html; service quote links prefill the relevant division and service.

PREVIEW: extract the ZIP, then open index.html. Keep all files together. The quote form requires PHP hosting to send email.
Styles: styles.css   Script: script.js   Form handler: send-request.php

FORMS
- Quote and contact forms email info@prosafeis.com, with uploaded photos/documents attached (max 5 files, 10 MB each; JPG, PNG, WEBP, HEIC, PDF, DOC, DOCX, XLS, XLSX).
- After sending, the visitor gets a button to send a copy on WhatsApp (020 040 0389).
- If the server cannot send email, the visitor is offered WhatsApp and email buttons with their details filled in.
- To change the receiving address, edit $TO_EMAIL at the top of send-request.php. Set $FROM_EMAIL to an address on your domain.

PHOTOS
- The ten service sections and the gallery include illustrative service images, stored as WebP files alongside the HTML pages. The cleaning and QHSE consultancy/auditing illustrations are original AI-generated images and do not depict confirmed client projects. The supplied document-management graphic is also in the gallery.
- Other stock images with visible watermarks have been left unchanged. Obtain appropriate publication rights and replace them with licensed versions before publishing. Replace illustrative images with approved client project photos when available.
- To replace any visual, keep its filename or update the matching image src and gallery data-full attributes in services.html and gallery.html.
- Replace technician.jpg / technician-sm.jpg with your own approved photo if preferred (keep the same file names).

DOMAIN
- Links in sitemap.xml, robots.txt and page meta tags assume https://www.prosafeis.com. Change if the domain differs.
