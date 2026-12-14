# Syed Najum Ul Hassan — Portfolio

Responsive personal portfolio for **https://syednajum.github.io/**. This repository is intended to be the GitHub user site repository `syednajum/syednajum.github.io`.

## Publish to the existing GitHub repository

The repository already exists. This ZIP contains the website folder and all assets, including the profile portrait. On Ubuntu, download the ZIP to `~/Downloads`, then run:

```bash
cd ~/Downloads
unzip -o najum-portfolio-site.zip

# Clone into a fresh temporary working directory (avoids nested clones).
mkdir -p ~/dev/learn
WORKDIR=$(mktemp -d "$HOME/dev/learn/portfolio-publish.XXXXXX")
git clone https://github.com/syednajum/syednajum.github.io.git "$WORKDIR"
cd "$WORKDIR"

# Copy the complete site into the repository root.
cp -a ~/Downloads/najum-portfolio-site/. .

git add -A
git commit -m "Refresh portfolio design and add profile portrait"
git push -u origin main
```

If Git reports that there is nothing to commit, verify that the extracted folder is `~/Downloads/najum-portfolio-site` and that the copy command completed successfully. Git uses your normal GitHub authentication (for example, Git Credential Manager or a configured SSH key).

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
- `assets/najum-portrait.webp` — optimized profile portrait used in the hero composition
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


## Visual theme
The site uses a charcoal/slate-blue palette with restrained blue accents, a dark contact section, and an editorial portrait composition using the supplied profile photo.
