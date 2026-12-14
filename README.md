# Syed Najum Ul Hassan — Portfolio

Responsive personal portfolio for **https://syednajum.github.io/**. This repository is intended to be the GitHub user site repository `syednajum/syednajum.github.io`.

## Publish to the existing GitHub repository

The repository already exists. Download this ZIP, extract it, and push the contents of the `najum-portfolio-site` folder to the repository root. On Ubuntu, from the directory where the ZIP was downloaded, run:

```bash
unzip najum-portfolio-site.zip
git clone https://github.com/syednajum/syednajum.github.io.git
 cd syednajum.github.io
git checkout -B main
 cp -a ../najum-portfolio-site/. .
git add -A
git commit -m "Publish personal portfolio"
git push -u origin main
```

If you extracted the ZIP somewhere else, adjust the `cp -a` source path to the extracted `najum-portfolio-site` directory. Git will use your normal GitHub authentication (for example, Git Credential Manager or a configured SSH key).

## Enable GitHub Pages

After pushing the files:

1. Open <https://github.com/syednajum/syednajum.github.io/settings/pages>.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and check the **Deploy portfolio to GitHub Pages** workflow.

The included workflow deploys on every push to `main`. The site URL is **https://syednajum.github.io/**.

## Site contents

- `index.html` — portfolio page
- `assets/css/style.css` — responsive visual styling
- `assets/js/main.js` — mobile navigation and footer year
- `assets/Syed_Najum_Ul_Hassan_CV.pdf` — downloadable CV
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow
- `.nojekyll` — disables Jekyll processing

## Featured projects

- [Meme RAG](https://github.com/syednajum/meme_rag) · [Live demo](https://syednajum-meme-rag.hf.space/)
- [Legal Commentary URL Discovery](https://github.com/syednajum/URL-Scraper)
- [Heart Disease Prediction](https://github.com/syednajum/TabNet-CVD)
- [Mental Disorder Classification](https://github.com/syednajum/mental-disorder-classification)

## Local preview

Run `python -m http.server 8000` from this folder and open <http://localhost:8000>.

## Update the CV

Replace `assets/Syed_Najum_Ul_Hassan_CV.pdf` with the latest PDF, keeping the same filename, then commit and push.
