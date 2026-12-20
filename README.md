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

## Deploy

Anything pushed to `main` is built and published by GitHub Pages. The workflow in `.github/workflows/pages.yml` builds the site with this repo's Gemfile, so production uses the same Jekyll and Sass versions as `bundle exec jekyll serve`. It can also be run by hand from the Actions tab.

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
| `images/` | Logo, favicon, and images for posts (`images/posts/`) and consoles (`images/consoles/`). |
| `fonts/` | Self-hosted Roboto Slab for headings (Apache 2.0, see `fonts/LICENSE.txt`). Body text is Kumbh Sans from Google Fonts. |

## Styles and theming

Colors are defined in two layers at the top of `stylesheets/layout.scss`:

1. **Palette:** raw Sass colors (`$blue`, `$orange`, `$pink`, greys). Don't use these in component styles.
2. **Semantic tokens:** CSS custom properties (`--surface`, `--link`, `--accent`, ...) set for light mode in `:root` and for dark mode in `@mixin dark-tokens`. Components use only these, so dark mode works without component changes.

Some components have their own tokens. For example, the Last.fm chart uses `--rotation-*`, which defaults to the shared tokens and can be overridden per theme.

### Dark mode

The theme button (or the `t` key) cycles through three modes: light, dark and system. System, the default, follows the OS setting, including changes while the page is open. Light and dark are saved in `localStorage` and override the OS. The button's icon shows the current mode: sun, moon or monitor.

An inline script in `_layouts/default.html` sets `data-theme` (the theme shown) and `data-theme-mode` (the visitor's choice) on `<html>` before the stylesheet loads, which avoids a flash of the wrong theme. `javascript/scripts.js` keeps them and the button's label in sync after that.

## Logo

`images/logo.svg` is an SVG sprite with two symbols, `logo-stacked` (small screens) and `logo-horizontal` (`$medium-up`). The header loads them with `<use>`. Fills use `var(--primary)` and `var(--accent)`, so the logo follows the theme.

`logo-stacked.svg` and `logo-horizontal.svg` are the source artwork. To update the logo:

1. Rebuild the sprite from the source files, keeping each `<symbol>` id and its `viewBox`. Set each path's `style="fill: var(--primary, …)"` or `var(--accent, …)`.
2. Minify it with the project's SVGO config:

   ```sh
   npx svgo --config svgo.config.mjs images/logo.svg
   ```

   The config turns off `cleanupIds` and `removeHiddenElems`. SVGO's defaults would otherwise delete the symbols, because nothing inside the file references them.
