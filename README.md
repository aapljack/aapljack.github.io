# Centerweight

Source for [centerweight.com](https://centerweight.com), a personal site built with [Jekyll](https://jekyllrb.com/) and hosted on GitHub Pages.

## Run locally

Requires Ruby 3.2.2 (see `.ruby-version`) and Bundler.

```sh
bundle install
bin/fetch-elsewhere   # optional: footer "Elsewhere" links (needs curl and jq)
bundle exec jekyll serve
```

The site is served at <http://localhost:4000> and rebuilds on save. Live reload is enabled in `_config.yml`.

### Checks

Pull requests run these automatically. To run them before pushing:

```sh
bundle exec jekyll build
bundle exec htmlproofer ./_site --disable-external --swap-urls '^https\://centerweight\.com:'
shellcheck bin/fetch-elsewhere   # if shellcheck is installed
```

html-proofer fails on broken internal links or images, missing `alt` text and invalid HTML. External links aren't checked, because old posts link to sites that no longer exist.

## Deploy

Anything pushed to `main` is built and published by GitHub Pages. The workflow in `.github/workflows/pages.yml` builds the site with this repo's Gemfile, so production uses the same Jekyll and Sass versions as `bundle exec jekyll serve`. It can also be run by hand from the Actions tab. Pull requests into `main` run the same build plus the checks above, but don't deploy.

The footer's "Elsewhere" links come from Pinboard at build time, since Pinboard's feeds can't be loaded from the browser. The workflow runs daily to pick up new bookmarks. It keeps the last good copy in the Actions cache, so a failed fetch reuses the previous links. With no copy at all, the section is hidden.

The repo's Pages source must be set to **GitHub Actions** (Settings → Pages). The legacy "Deploy from a branch" build ignores the Gemfile and can't compile the stylesheet.

## Project layout

| Path | What it holds |
|---|---|
| `_posts/` | Blog posts (`YYYY-MM-DD-title.md`, `layout: post`). The home page paginates them, 3 per page. |
| `_games/` | One file per console for the consoles page (`consoles.html`). Front matter only: `console`, `image`, `games`, `accessories`. |
| `_layouts/`, `_includes/` | Page templates and the shared footer. |
| `stylesheets/layout.scss` | All site styles. `_sass/` holds `normalize`. |
| `javascript/scripts.js` | Theme toggle and the Last.fm chart. No dependencies. |
| `bin/fetch-elsewhere` | Fetches the footer's Pinboard links into `_data/elsewhere.json` (gitignored). |
| `favicon.ico`, `apple-touch-icon.png` | Favicon fallback and iOS icon, at the site root where browsers and apps look for them. |
| `images/` | Logo, SVG favicon, social card, and images for posts (`images/posts/`) and consoles (`images/consoles/`). |
| `fonts/` | Self-hosted, variable `woff2` fonts (Latin and Latin Extended subsets): Kumbh Sans for body text (SIL OFL, see `fonts/OFL-kumbh-sans.txt`) and Roboto Slab for headings (Apache 2.0, see `fonts/LICENSE.txt`). No third-party font requests. |

## Styles and theming

Colors are defined in two layers at the top of `stylesheets/layout.scss`:

1. **Palette:** raw Sass colors (`$blue`, `$orange`, `$pink`, greys). Don't use these in component styles.
2. **Semantic tokens:** CSS custom properties (`--surface`, `--link`, `--accent`, ...) set for light mode in `:root` and for dark mode in `@mixin dark-tokens`. Components use only these, so dark mode works without component changes.

Some components have their own tokens. For example, the Last.fm chart uses `--rotation-*`, which defaults to the shared tokens and can be overridden per theme.

### Dark mode

The site starts in the visitor's OS theme and follows OS changes while the page is open. The theme button (or the `t` key) flips between light and dark; its icon shows the theme a press switches to (moon or sun). A choice that differs from the OS is saved in `localStorage` as an override. Switching back to the OS theme clears it, so the site follows the OS again.

An inline script in `_layouts/default.html` sets `data-theme` on `<html>` before the stylesheet loads, which avoids a flash of the wrong theme. `javascript/scripts.js` handles changes after that and keeps the button's `aria-pressed` in sync.

### Embedding videos

Wrap an iframe or `<video>` in a `.embed` container. It fills the column width and keeps a 16:9 ratio. Leave the iframe's `width` and `height` attributes off:

```html
<div class="embed">
  <iframe src="https://www.youtube.com/embed/VIDEO_ID" title="What the video is" allowfullscreen></iframe>
</div>
```

For another shape, set the ratio on the container, for example `<div class="embed" style="--embed-ratio: 4 / 3">`.

## Logo

`images/logo.svg` is an SVG sprite with two symbols, `logo-stacked` (small screens) and `logo-horizontal` (`$small-up`). The header loads them with `<use>`. Fills use `var(--primary)` and `var(--accent)`, so the logo follows the theme.

`logo-stacked.svg` and `logo-horizontal.svg` are the source artwork. To update the logo:

1. Rebuild the sprite from the source files, keeping each `<symbol>` id and its `viewBox`. Set each path's `style="fill: var(--primary, …)"` or `var(--accent, …)`.
2. Minify it with the project's SVGO config:

   ```sh
   npx svgo --config svgo.config.mjs images/logo.svg
   ```

   The config turns off `cleanupIds` and `removeHiddenElems`. SVGO's defaults would otherwise delete the symbols, because nothing inside the file references them.
