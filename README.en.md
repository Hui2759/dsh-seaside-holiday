# Seaside Holiday

A sunny seaside shota-boy theme for the DeepSeek Harness Web UI: light and dark beach wallpapers, chibi boy big-head stickers, a draggable built-in pet, and a holiday postcard brought back from the coast.

Author: Hui2759 · Repository: <https://github.com/Hui2759/dsh-seaside-holiday>

![Seaside Holiday in the light theme](docs/screenshots/light.webp)
![Seaside Holiday in the dark theme](docs/screenshots/dark.webp)

## Included

- **Beach wallpapers**: a sunny beach in light mode and a pool-party scene in dark mode, each with its own readability veil.
- **Big-head stickers**: the sidebar's decorative area shows a large Q-version shota-boy bust, plus a matching theme avatar.
- **Built-in pet**: a chibi shota-boy pet floats in the lower-left of the main pane. It sways gently, greets you when clicked, and can be dragged; its position is remembered. The theme settings can hide it or put it back at its default position.
- **Holiday postcard**: a tall portrait is washi-taped to the hero page of a new chat and folds away automatically when a conversation starts.
- **Seaside glass panels**: the sidebar, main pane and composer use translucent sea-mist glass with coral primary actions; message bubbles, code blocks, scrollbars and text selection are recolored in sea blue and sand white.
- **Light/dark aware**: follows the Harness light and dark themes without overriding semantic state colors.
- **Islands-friendly**: tested with `dsh-islands-ui`; a basic fallback exists for the classic shell.

## Install

> Verified locally in the Web GUI of DSH `0.2.2-rc.5` (official Desktop profile, installed through `plugin_manager`). The package declares `engines.dsh` as `>=0.2.2-rc.5 <0.3.0-0`; a standalone Web profile was not separately retested.

Once listed, search for **Seaside Holiday** in the DSH Skin Market and install it. Manual options:

- **Web**: `dsh plugin --profile web add 'github:Hui2759/dsh-seaside-holiday'` (pin the full commit for a fixed version).
- **Official Desktop**: open **Plugins → Add plugin** and enter `github:Hui2759/dsh-seaside-holiday` or the fixed target provided by the market. Do not run the Web-profile `dsh plugin --profile desktop` command.
- **Local directory**: use **Add plugin** with the absolute path of this directory, or let an agent install this directory with `plugin_manager`.

After installing, enable the **Seaside Holiday** plugin and reopen DSH. It does not need Skin Center or a running `dsh-skin-market` plugin.

## Use

The theme applies as soon as the plugin is enabled. Open **Settings → Seaside Holiday** to:

- show or hide the theme pet;
- show or hide the big-head stickers and theme avatar;
- move a dragged pet back to its default position.

Pet: click for another line of dialogue, or hold and drag to move it; the position is stored in local browser storage.

## Artwork and license

- Theme code: MIT, see `LICENSE`.
- Character and background artwork comes from four illustrations supplied by the user and is documented separately in `NOTICE.md`. AI-generated artwork rights for commercial redistribution should be confirmed by the publisher; the MIT grant does not cover the artwork.
- Design inspiration comes from common whale-girl community themes in the DSH Skin Market (large character art, sidebar Q-version art, built-in decorations and pets). No code or artwork from those projects was copied.

## Development

No build step is required. The Host half in `index.js` only registers one same-origin read-only resource route; the browser half in `client.js` is a single module. Styles live in `lib/theme.css` and images in `assets/`.

`build_assets.py` documents how the packaged images were cropped and resized from the original artwork; it expects the original asset directory to exist.
