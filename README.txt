(b)log — minimal site rebuild

FILES
- index.html: minimal landing page
- all.html: full archive grid
- style.css: layout and appearance
- app.js: reads entries.json and sorts newest first
- entries.json: your entries

TO PUBLISH
Upload the CONTENTS of this folder to the root of your existing GitHub repository,
overwriting index.html if prompted. Keep the repository's existing Pages settings.

TO ADD A POSTER
1. Add the cover image to a folder named images in the repository.
2. Add an entry to entries.json:
   {
     "title": "Title (not displayed)",
     "date": "2026-12-28",
     "image": "images/cover-file.jpg"
   }
3. The newest date appears first. The title is only used for accessibility and is
   not shown on the page.

The poster opens its image by default. You can add a "link" field if you want it
to open a different URL.

The homepage intentionally has no visible title, labels, navigation, description,
or statistics. The browser tab title is blank too.
