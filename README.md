# A Little New Year Surprise

A six-page, dark-red romantic New Year website for GitHub Pages. The design uses deep burgundy and black, red and ivory roses, subtle Liquid Glass panels, drifting petals, a typewriter letter, interactive 3D roses, a photo carousel, and a quiet closing page.

## Included files

- `index.html` — all six pages and navigation.
- `styles.css` — responsive dark-red visual design and transitions.
- `app.js` — navigation, typewriter, music controls, gallery, and procedural Three.js roses.
- `assets/music/background.mp3` — the audio file supplied for this website.
- `assets/photos/memory-1.webp`, `memory-2.webp`, `memory-3.webp` — decorative gallery images created for this page.

## Music

The supplied MP3 is already placed at `assets/music/background.mp3`. Visitors do not upload any audio. The website attempts playback on the **Open** button touch/mouse press (and has a click fallback for keyboard use). Browsers block audible autoplay before a user gesture, so the click is required. Music loops and can be paused or adjusted from the top-right player.

## 3D roses

The rose page builds three procedural 3D roses in the browser using Three.js. The first and third are deep red; the middle rose is ivory. Visitors can drag to rotate, click a rose to select it, and open/close the petals. Three.js is loaded from jsDelivr, so the 3D scene needs an internet connection.

## Publish to your existing GitHub repository

1. Download and extract the ZIP.
2. Open the existing `Happy-New-Year` repository.
3. Choose **Add file → Upload files**.
4. Upload the contents of this folder (not the folder itself), including the `assets` folder.
5. Let GitHub replace the existing `index.html`, `styles.css`, `app.js`, and `README.md` files. The new ZIP has a correctly named `index.html`; do not rename it to `index (1).html`.
6. Commit the changes to `main`.
7. Keep GitHub Pages set to branch `main` and folder `/(root)`.

Website address:

`https://nayakaa1779.github.io/Happy-New-Year/`

GitHub Pages may take a short time to deploy a new commit. After uploading, refresh the website with `Ctrl + F5`.

## Edit the wording

Edit `letterText` and `roseMessages` near the top of `app.js`. No sender name is shown in the letter or on the roses.
