(b)log — site + private editor

PUBLIC SITE
Upload only these files to the root of your GitHub Pages repository:
index.html
all.html
entry.html
style.css
app.js
entries.json

PRIVATE EDITOR
Keep admin.html, admin.css, and admin.js on your Mac. Do NOT upload them to the public GitHub repository.
To use the editor, open admin.html in a desktop browser. If the browser blocks loading entries.json when opening the file directly, start a local server from this folder:
  python3 -m http.server 8000
Then open:
  http://localhost:8000/admin.html

The editor saves its working copy in this browser's local storage. Use Import entries.json to load the public data, and Export entries.json to download the updated public data when finished.
Upload the exported entries.json to GitHub along with any image files you choose to store in the repository.

ENTRY DATA
Each entry supports title, image, startDate, finishDate, dateLabel, and blocks.
Blocks can be text, image, or color. Width and height accept CSS sizes such as 320px, 40%, or auto.
