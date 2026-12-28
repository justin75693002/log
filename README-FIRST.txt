CATALOGUE — FIRST VERSION
=========================

WHAT'S IN THE FOLDER
- index.html / styles.css / app.js: the public-facing website.
- catalogue-data.json: the public entries displayed by the website.
- admin.html / admin.js / admin.css: your local catalogue manager.
- .nojekyll: tells GitHub Pages to serve the files as-is.

IMPORTANT PRIVACY NOTE
The website and anything in its GitHub repository should be treated as public.
The manager saves your working list in this browser's local storage. When you
click "Export public site data", it exports ONLY entries with "Show this entry
on the public website" checked. Only upload that exported JSON to the public
repository. Do not upload private notes or private data.

HOW TO USE THE MANAGER
1. Open admin.html in a desktop browser (Chrome, Edge, Firefox or Safari).
2. Add/edit entries. The manager saves changes in that browser on that device.
3. Use "Export public site data" when you want to update the public website.
4. Replace catalogue-data.json in your GitHub repository with the exported file.

The manager is intentionally local and is not part of the public site's links.
Keep a backup of your manager's data: use Export to save public entries, and
use Import data to restore a JSON file. Private entries stay only in this
browser's local storage unless you manually export/backup them elsewhere.

ARTWORK
Upload JPG, PNG or WebP covers up to 2 MB each. Images are embedded in the JSON
export, so very large collections of full-resolution images can make the data
file large. For now, use reasonably sized cover images.

PUBLISH ON GITHUB PAGES
1. Create a new PUBLIC repository on GitHub named "catalogue" (or another name).
2. Extract this ZIP on your computer.
3. Open the repository, choose "Add file" > "Upload files".
4. Upload the CONTENTS of this folder (not the enclosing folder itself).
5. Commit the upload to the main branch.
6. Go to Settings > Pages.
7. Under Build and deployment, choose "Deploy from a branch".
8. Choose branch "main" and folder "/ (root)", then Save.
9. Wait a few minutes and use the Visit site link shown on that page.

Your site address will look like:
https://YOUR-USERNAME.github.io/catalogue/

The site name can change later. If you rename the repository, the project-site
URL changes too.

GITHUB PAGES
GitHub Pages is free for public repositories on GitHub Free. The public site is
visible to anyone with its URL, and repository contents are public too.
Official guide: https://docs.github.com/en/pages/quickstart

FIRST BUILD NOTE
This is a working first draft, not the final design. It uses sample records so
you can test the layout. Edit or delete them in the manager. We can refine the
layout, fields, filters, and artwork handling as you try it.
