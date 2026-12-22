# SINCHANA'S ATELIER

## Run it on your computer
Opening index.html by double-clicking will NOT work; the site needs a small local server.
1. Unzip the folder.
2. Windows: install Python from python.org (tick "Add to PATH"), then double-click start.bat.
   Mac/Linux: run ./start.sh in a terminal.
3. Open http://localhost:8000

(VS Code users can instead use the "Live Server" extension.)

## What to edit
| What | Where |
|---|---|
| About, education, certificates | data/profile.js |
| Skills | data/skills.js |
| Projects | data/projects.js |
| Artwork | data/gallery.js and assets/artwork/ |
| Social links and email | data/contacts.js |
| Resume | assets/resume/resume.pdf |

## Folders
- css/          look of menus and buttons
- js/core/      loading, controls, sound, pop-up pages
- js/character/ movement and animations
- js/world/     ground, water, plants, particles, boat
- js/locations/ the seven places
- assets/       character, models, artwork, resume
- vendor/       the Three.js library

## Put it online
Upload the whole folder to GitHub Pages or Netlify. No build step is needed.
