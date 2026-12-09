# Md Asif Hasan - Portfolio

Static portfolio built with plain HTML, CSS and JavaScript.

## Structure
`index.html`, `about.html`, `projects.html`, `contact.html`, `404.html`, `css/style.css`, `js/main.js`, `assets/images/`, `assets/cv/`

## Deploy to GitHub Pages
1. Create a GitHub repository (for example `portfolio`) and push this folder:
   `git init && git add . && git commit -m "Initial commit" && git branch -M main`
   `git remote add origin https://github.com/asifs-lab/portfolio.git && git push -u origin main`
2. On GitHub open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute the site is live at `https://asifs-lab.github.io/portfolio/`.

## Customize
- Search every file for `TODO`: Formspree ID (`contact.html`), project links and tags (`projects.html`, `index.html`), `og:image` URL.
- Contact form: create a form at formspree.io and replace `YOUR_FORM_ID` in `contact.html`.
- Colors: edit the variables at the top of `css/style.css`.
- Replace your photos (`assets/images/hero-cutout.webp` (transparent background) for Home, `about.jpg` for About (4:5, e.g. 1000x1250)) and CV at `assets/cv/Md-Asif-Hasan-CV.pdf` (keep the names or update the links).
- Project images: put them in `assets/images/` and replace the `.thumb` div in a card with `<img src="assets/images/NAME.jpg" alt="..." loading="lazy">`.
- Categories: set `data-cat="web|app|other"` on each project card.
