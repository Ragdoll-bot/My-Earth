# My Earth

A small Vite site with multiple pages.

## Pages

- `index.html` — home
- `customize.html` — town customization
- `room.html` and `My EARTH.html` — room view

## Work together and keep a backup

1. Create a GitHub repository and upload the entire project folder, including `src`, `package.json`, and `.github`.
2. Give collaborators **Write** access under the repository's Settings → Collaborators.
3. Each change committed to the `main` branch is saved in the repository history and triggers a fresh site deployment.
4. In the repository, open Settings → Pages and set the build/deployment source to **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and publishes the site.

After the first successful deployment, GitHub Pages shows the public site URL under Settings → Pages. The pages are available at `/`, `/customize.html`, `/room.html`, and `/My%20EARTH.html`.

The site's interactive settings currently live in each visitor's browser storage. GitHub backs up the source files and their edit history; it does not sync those browser settings between visitors.
