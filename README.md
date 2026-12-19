# A Little New Year Surprise — From Nayaka

A responsive, pink Liquid Glass New Year page for GitHub Pages. It includes an interactive procedural 3D rose (drag to rotate, mouse wheel to zoom, and open/close petals), a typewriter letter, three rose messages, photo previews, and a user-supplied audio player.

## Run it locally

Because the 3D view uses a JavaScript module from a CDN, open the folder through a local web server rather than double-clicking `index.html`.

For example, with Python installed, open a terminal in this folder and run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a GitHub repository (for example `HappyNewYear`).
2. Upload `index.html`, `styles.css`, `app.js`, and the `assets` folder to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish the site. The public URL will look like `https://YOUR-USERNAME.github.io/HappyNewYear/`.

## Add your own music

There are two ways:

- **Quick preview:** open the page and choose an audio file with the **Choose audio file** button. This selection is local to that browser/device and is not uploaded to GitHub.
- **Make the song available to everyone:** copy an audio file you are allowed to share into `assets/music/` (example: `assets/music/new-year.mp3`). Then open `app.js` and add this near the top:

```js
const DEFAULT_AUDIO = 'assets/music/new-year.mp3';
```

Then, just after `const audio = $('#audioPlayer');`, add:

```js
if (typeof DEFAULT_AUDIO !== 'undefined') audio.src = DEFAULT_AUDIO;
```

Use a track you have permission to publish. The page cannot include or fetch a commercial track automatically.

## Add photos for everyone

Copy your images into `assets/photos/`. To make them appear by default, edit the three memory cards in `index.html`, replacing the placeholder content with an image such as:

```html
<img src="assets/photos/memory-01.jpg" alt="A favourite memory">
```

Keep the `<span class="memory-number">MEMORY 01</span>` element in that card. The photo picker built into the page is only a local preview; it does not upload photos to the GitHub repository.

## Change the words

- Edit `LETTER_TEXT` and the `ROSES` list near the top of `app.js`.
- The recipient enters their own name after pressing **Open your surprise**.
- To change the color theme, edit the CSS variables at the top of `styles.css`.

## Notes

- The 3D flower is generated from geometry in `app.js`; no separate model file is required.
- Three.js is loaded from jsDelivr CDN, so the visitor needs an internet connection for the 3D rose to render.
- Music playback requires a visitor interaction because browsers restrict automatic audio playback.
