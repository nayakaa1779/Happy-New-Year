# A Little New Year Surprise

A six-screen, dark-romantic New Year website for GitHub Pages. The look is intentionally restrained: deep burgundy and black, red and white roses, soft glow, translucent glass panels, drifting petals, typewriter text, a 3D rose interaction, a photo carousel, and a quiet closing page.

## 1. Add the background music once

1. Choose an MP3 audio file that you are allowed to share with visitors.
2. Rename it to **`background.mp3`**.
3. Put it in **`assets/music/`** so the final path is:

   `assets/music/background.mp3`

Visitors do not upload or choose music. The website attempts to start the soundtrack after the visitor presses **Open**. This first click is needed because browsers normally block sound autoplay before a user interacts with a page. The music player remains available at the top of every screen.

The MP3 is not included in this project because the site owner supplies the chosen audio file.

## 2. Add photos once

Place up to three photos in `assets/photos/` with these exact names:

- `memory-1.jpg`
- `memory-2.jpg`
- `memory-3.jpg`

Visitors will all see the same photos after the images are uploaded to GitHub. If you do not add photos yet, the page shows elegant placeholders instead.

## 3. Upload to the existing GitHub repository

1. Extract the ZIP file.
2. Open your `Happy-New-Year` repository.
3. Choose **Add file → Upload files**.
4. Upload the contents of this folder, including `index.html`, `styles.css`, `app.js`, and the `assets` folder.
5. Allow GitHub to replace the existing files, then choose **Commit changes**.
6. Keep GitHub Pages set to branch `main` and folder `/(root)`.

Your site URL should be:

`https://nayakaa1779.github.io/Happy-New-Year/`

GitHub Pages may take a short time to publish a new commit. Refresh the site after the Pages deployment finishes.

## 4. Edit the wording

Open `app.js` and edit `LETTER_TEXT` and the `ROSES` messages. The visitor name is inserted in the greeting on the letter screen. No sender name or year-number branding is shown in the design.

## Notes

- The 3D rose scene uses Three.js from jsDelivr, so visitors need an internet connection when they open that page.
- Music playback is initiated by the **Open** button. A browser cannot be forced to play sound before the visitor interacts with the page.
- The 3D roses can be rotated by dragging, zoomed with the mouse wheel, selected by tapping, and opened/closed with the petal button.
