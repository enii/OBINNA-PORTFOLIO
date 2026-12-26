# Obinna Oti — Portfolio

A product design portfolio set in Tomato Grotesk. It opens on a carousel of projects; choosing one opens that project's flip book.

- **Carousel:** the projects drift slowly across the screen as closed books in an endless loop. Hovering a book pauses it. Visitors can drag, swipe, scroll or use the arrows and ← → keys, and clicking any book opens it.
- **Flip book:** the cover swings open, then readers click a page, drag a corner, swipe, or use ← → keys. **Esc** or **All projects** goes back.
- **Desktop:** each Figma frame is split across a two-page spread (16:9, like the frames).
- **Phone / tablet held upright:** one taller page at a time, with larger type.
- Each project has its own link, such as `/#sting-rays`, `/#vivonne-cabin` or `/#super-slides`.
- There's an optional page-turn sound (made in the browser, no audio files) and full screen.
- **Auto-scroll:** a few seconds after the page opens, it drifts slowly down on its own (20px a second), from the books through the animations to the footer. The first scroll, swipe, key press or click hands control to the visitor for good, so it never fights someone who is reading. Moving the mouse only holds it until the mouse has been still for 8 seconds. It stops at the bottom, and never runs while a book is open or for visitors with reduced motion turned on. The speed and timings are the `DRIFT_…` values in section 12e of `assets/js/main.js`.
- **Dark mode:** the round switch at the right of the top bar flips between light and dark. Dark mode turns the background pitch black. The site opens in dark mode; a visitor who switches to light gets light from then on (their choice is remembered). To open in light again, change `'dark'` in `assets/js/boot.js`. The colours are the `--desk…` values at the top of `assets/css/style.css`.
- The mouse pointer is a drafting cross (CAD-style, with a small square at the centre); over anything clickable the square fills in. Both are inline SVGs in `--cursor` and `--cursor-hot` at the top of `assets/css/style.css`.
- Text on the landing page rises into view as it scrolls in: the intro and caption on arrival, the Motion text and footer as you reach them. To add it to another element, give it the class `reveal`. Visitors with reduced motion turned on see the text straight away.

No build step: it's plain HTML, CSS and JavaScript.

## Run it locally

```bash
npx serve .          # or: python3 -m http.server
```

Then open the printed URL.

## Motion (animations under the carousel)

Scrolling down from the carousel reaches the animations (the top bar has no link to them). Each one plays on a loop as soon as it scrolls into view, without sound, and pauses once it has scrolled off screen. There's no control bar: clicking the video pauses it (a play button appears) and clicking again plays it; once paused, it stays paused. The carousel stops drifting while you're down there. Visitors who have reduced motion turned on in their device settings get the play button instead of autoplay.

There are four animations, in this order: Vivonne Cabin, Sting Rays, Super Slides and Tangerine. Tangerine is hidden for now: delete `hidden` from its `<article class="motion__item" hidden>` in `index.html` to show it again. To reorder them, move their `<article class="motion__item">` blocks in `index.html` and renumber the "01 —" lines. While they're on screen, the companies banner sticks to the bottom of the window and they scroll behind it. To replace an animation, overwrite its files in `assets/media/`:

```
sting-rays-animation.mp4            the video (H.264 MP4)
sting-rays-animation.webm           the same video as WebM, a fallback for the few browsers without MP4
sting-rays-animation-poster.jpg     the still shown before it plays
super-slides-animation.mp4          (and .webm, -poster.jpg: the same three for Super Slides)
tangerine-animation.mp4             (and .webm, -poster.jpg: the same three for Tangerine)
vivonne-animation.mp4               (and .webm, -poster.jpg: the same three for Vivonne Cabin)
```

The Tangerine video is two renders joined into one loop: the jointed branch stand bending (your 960 × 540 sample, scaled up; a full-size export will be sharper), crossfading into the trio of lights, which crossfades back into the start of the branch so the loop has no jump. Send new versions of either and I'll rejoin them.

The Vivonne Cabin video, the first animation, is your section-box animation of the cabin on white, shown whole like Tangerine (`reel--whole`) and filling the screen above the client banner with the cabin centred, a little smaller than the frame with more white below than above (`reel--screen`); it starts and ends on the same frame, so it loops without a join, and its poster is that first frame.

The Super Slides video is your 2560 × 1600 render cropped to 16:9 from the top (the empty space under the print bed goes) and scaled to 1920 × 1080. On the page each video shows as a full-width 21:9 strip; `--pos` on a `<video>` moves the crop up or down (Super Slides uses `50% 30%`). Tangerine is a render on white whose opened-up view fills its whole height, so it isn't cropped: `reel--whole` shows it whole in the strip on its own pure white.

To add another animation, copy an `<article class="motion__item">` block in `index.html` and point it at the new files. Tips:

- **Format:** export MP4 (H.264), 1920px wide, without sound, ideally under about 10 MB.
- **Poster:** use a strong frame as the poster image; the last frame often works well.
- **Fallback:** a WebM copy is optional. I can make one for you.

## About me

The **About me** section sits under the company banner, just above the footer, and **About** in the top bar scrolls to it. Your portrait (`assets/images/obinna-oti-portrait.webp`, 1280 × 1600) sits on the left, or above the text on phones; to change it, overwrite that file with another 4:5 photo. Its text comes from the "Who am I?" page of your 2026 portfolio (the first and last paragraphs), in `<section class="about">` in `index.html`: edit the paragraphs there (the first one is set larger, as a lead). When the section scrolls into view, your name and the text type themselves out with a blinking caret while the portrait fades in (`typeAbout` in `assets/js/main.js`, where `pace` sets the speed); visitors with reduced motion turned on see it all at once. The portrait's edges fade into the page with a radial mask (`.about__photo img` in `style.css`). Your phone number is left off the site; the email in the top bar and footer is the way to get in touch.

## Companies (the logo strip above the footer)

The companies you've worked with drift slowly along a banner under the animations, in black (white in dark mode). The banner rises into view as you scroll down from the books, then sticks to the bottom of the window while the animations scroll behind it, and settles above the footer after the last one. The animations and the banner share `<div class="motion-run">` in `index.html`; that wrapper is what limits how long the banner sticks. It pauses while the pointer is over it, and stands still in a centred row for visitors who have reduced motion turned on.

The top bar has no link to it; visitors reach it by scrolling down. (In the top bar, **Products** and **Architecture** return to the books and bring the first book of that kind to the centre, **About** goes to the About me section, **Archives** opens the Archives page (below), and **Feedback** shows as grey text until there's a section with `id="testimonials"` for it to link to; it becomes a link by itself once there is.)

The list is in `index.html`, inside `<section class="logos">`: one `<li class="logos__item">` per company. Add, remove or reorder them there; the strip repeats them to fill any screen and loops without a seam.

For now each company is its name set in type. To show the real logo instead:

1. Put the logo file in `assets/logos/`. SVG is best, but PNG works. Any colour is fine: the site turns every logo black (white in dark mode).
2. Replace the name with the image, for example:

```html
<li class="logos__item"><img src="assets/logos/paystack.svg" alt="Paystack"></li>
```

Logos show about 34px tall on desktop; very wide ones are capped at 180px wide.

## Archives (3D models and files to download)

**Archives** in the top bar opens the **Archives page** (`archives.html`): a sheet of dotted paper grows out of the link and fills the window, and the Archives page arrives on the same paper. (Visitors with reduced motion turned on go straight there.) The home page has no Archives section of its own; everything is on this page. It works like an open book: **Back** at the top left returns to the home page, and along the bottom are the file's number, name and details (note, type, size, the date it was added), arrows to the other files once there's more than one, and **Download**.

The files sit in a **carousel**, like the books on the home page: the one in the middle is the one you look at and download, and the ones either side (or, with two, the next one on the right) are smaller and fainter, at the edges of the screen, turning slowly by themselves. The arrows, a click on a model at the side, or nine seconds left alone slide the next one into the middle; every model keeps its own turn. On a phone the ones at the sides wait just off screen. Models load as they come near the middle. Until there's a file, it says "Nothing here yet".

A file with a 3D model shows in the middle as a **hidden-line drawing** you can turn around: drag to turn it (one finger on a phone), scroll or pinch to zoom, or click it and use the arrow keys and + / −. It turns slowly by itself until someone takes hold of it (a flick runs on a little), and carries on a few seconds after they let go; the round buttons stop or start the turning (and the carousel moving on) and go back to the first view. The outline and the sharp edges are drawn in ink and the faces are filled with the paper's colour, with a little transparency: the lines behind them (the parts hidden behind a face, like the legs where they run up into the seat) show through faintly, like Rhino's technical view with the surfaces ghosted. Smooth edges and seams aren't drawn. How see-through the faces are and how faint the lines behind them are is set in `assets/js/archive.js` (`uFillAlpha`, 0.86, and the lines' `uAlpha`, 0.3). The lines are found on screen as it turns (wherever the depth or the surface's direction jumps), so they stay one weight however close you zoom; the drawing plots itself in from the bottom up when it opens. It follows the light and dark switch: dark lines on white paper, or pale lines on dark paper. A file without a model shows as a big folder with its type on the front (PDF, ZIP…), which downloads it when clicked.

The 3D drawing uses three.js (free and open source, in `assets/js/vendor/three/`, with its licence); it loads only on the Archives page. **Snap Pods** and **Stool 4** have models: `archives/models/snap-pods.glb` and `stool-4.glb`, made from the display meshes saved in your `snap_pods.3dm` and `STOOL_4.3dm` (their visible solids, with any SubD refined into a close mesh of its smooth surface; construction curves and anything hidden in Rhino, like reference pictures, are left out). Snap Pods is stood upright, its stem down (Rhino's Y axis made vertical); Stool 4 stands as modelled. A model is a `.glb` file (glTF binary), named in the file's `"model"` line in `archives/archives.js`, with an optional `"alt"` line saying what it looks like, for screen readers. To give another file a model, export it from Rhino with **File › Export Selected › glTF Binary (.glb)**, with Draco compression off, and send it to me with the file; or upload the `.glb` itself in the Studio, which shows it in 3D by itself.

To add a file, open the Studio (see below), connect, and use the **Archives** card: drop a file (up to 50 MB; zip anything larger), give it a name and, if you like, a one-line note, then click **Upload**. The Studio saves the file to `archives/files/` and its entry to `archives/archives.js` in one go, and the site updates in a minute or two. A `.glb` you upload is its own 3D model and shows in 3D. **Remove** (click it twice) takes a file off the site and deletes it, with its 3D model.

Like a Studio publish, each upload or removal goes straight to the live site and uses one Netlify deploy (see **Deploy**). Anyone with the address can download what's listed, so don't upload anything private: drawing sets often carry client names and addresses in their title blocks.

## Adding new projects (the Studio)

New projects are added in the **Studio**, a private page on the site at `…/studio.html` (it isn't linked anywhere and search engines are told to skip it). No code needed.

### One-time setup

1. Put the site online (see **Deploy** below) so the Studio has an address, for example `https://enii.github.io/OBINNA-PORTFOLIO/studio.html`.
2. Create a GitHub access token for the Studio:
   1. Open [GitHub → New fine-grained token](https://github.com/settings/personal-access-tokens/new).
   2. Name it "Portfolio Studio" and pick an expiry date.
   3. Under **Repository access**, choose **Only select repositories** and pick `OBINNA-PORTFOLIO`.
   4. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**.
   5. Generate the token.
3. Open the Studio, paste the token, check the repository, and click **Connect**. Leave the branch empty: the Studio uses the repository's default branch, the one the site is published from. The token stays in the browser tab and is only ever sent to GitHub; it's forgotten when the tab closes. On your own computer, tick **Remember on this device** to skip this step next time.

### Each new project

1. **Export from Figma.** Design each spread as a 16:9 frame, like the existing ones, and export every frame as PNG or JPG at 2×. Optionally export a cover image too, such as a render or a drawing.
2. **Open the Studio and click New project.** Add a title and a discipline (e.g. `Product design · Footwear`).
3. **Choose a cover style:**
   - **Dark:** for renders on black.
   - **Light:** for drawings on white.
   - **Photo:** the image fills the cover.

   Then drop in the cover image. It's optional; without one, the cover is set in type.
4. **Drop in the frames.** They're ordered by file name (Frame 1, Frame 2…). Drag thumbnails or use the arrows to reorder. Each frame becomes one two-page spread. The dashed line on each thumbnail shows where the page fold falls.
5. **Click Preview book** to see the flip book exactly as it will appear on the site.
6. **Click Publish.** The Studio resizes and compresses the images, then saves everything to GitHub in one go. The site updates in a minute or two.

### Managing projects

- **Edit:** change the details, add, remove or reorder frames, swap the cover, then publish again. Images the project no longer uses are removed.
- **Order:** use the ↑ ↓ arrows in the project list, then click **Save**. Studio projects appear after the hand-built books.
- **Drafts:** mark a project **Draft** to hide it from visitors. Drafts are still visible at `…/?drafts`.
- **Delete:** click **Delete project** in the editor, then click again to confirm.

### Behind the scenes

- **Project list:** Studio projects are stored in `projects/projects.js`, a short JSON list you can also edit by hand on GitHub. The file explains each field.
- **Images:** each project's images live in `projects/<project-name>/`.
- **Pages:** the site builds each book automatically: a cover, one spread per frame, and a back cover.

## Editing the hand-built books

Vivonne Cabin, Smith Residence, Elizabeth Street, Blackwood Cafe, Sting Rays, Super Slides, Tangerine, Splash Stool and Snap Pods are listed in `projects/books.js`, one entry per book. Every spread inside them is one of your Figma frames (see below). `main.js` builds each book from its entry, the same way it builds the Studio's projects: a cover, one spread per frame, and a back cover.

```js
{
  "slug": "sting-rays",                       // the link: …/#sting-rays
  "title": "Sting Rays",                      // the carousel caption
  "discipline": "Product design · Eyewear",   // the part before · also signs the back cover
  "coverStyle": "dark",                       // dark, light or image
  "cover": "assets/images/sting-rays-render-hero.webp",
  "coverTitle": "Sting\nrays",                // \n starts a new line on the cover
  "frames": [
    { "src": "assets/images/sting-rays-1-moodboard.webp", "alt": "Sting Rays, moodboard: …" },
    …
  ]
}
```

- **Carousel order** follows the order of the entries; the numbers (01, 02…) follow by themselves. The architecture books come first, so the site opens on them, then the products: a book counts as architecture when its `discipline` starts with "Architecture", and that's what the top bar's **Products** and **Architecture** links use to find each group.
- **Covers:** `coverClass` and `pageClass` add the special cover treatments in `style.css` (`cover__img--centred` for Super Slides, `cover__img--photo` and `page--tangerine` for Tangerine).
- **Loading:** only the covers load with the page. A book's spreads load when it's opened.
- **Page turns:** every page peels like paper, covers included. To make the covers swing open rigidly like a hardback board instead, change `data-density="soft"` to `"hard"` in `renderBook` in `assets/js/main.js`.
- **Running heads and page numbers** ("Obinna Oti · 2020—2025") are added automatically. The years are `YEARS` at the top of `assets/js/main.js`; the footer's © year updates by itself.
- **Back cover buttons:** the "Next project" button finds the next book by itself.
- **Sizing:** everything on a page is sized in `cqw` (percent of the page width), so it scales like print. If text would overflow on a small screen, `main.js` shrinks that page's type a little.

Current books:

| Book | Pages |
|---|---|
| 01 Vivonne Cabin | cover · site and proposal · option 01 (gable): 3D view, floor plan and elevations (A02), section (A03), details (A04), schedules, compliance blow-out · option 02 (split skillion): title page, 3D view, floor plan and elevations (A06), section (A07), roof and tie-down (A08), compliance blow-out · back cover |
| 02 Smith Residence | cover · title page · site plan (A01) · project overview · floor plan (A03) · kitchen blow-out (A04) · elevations (A05) · section and detail (A06) · back cover |
| 03 Elizabeth Street | cover · the flat-roofed scheme: driveway view (B00) · site plan (B01) · ground floor layout (B02) · first floor layout (B03) · elevations (B04) · axonometric view (B05) · back cover |
| 04 Blackwood Cafe | cover · one spread with "Coming soon" (its pages aren't in yet) · back cover |
| 05 Sting Rays | cover · moodboard · concept sketching · CAD · visualisation · visualisation detail · back cover |
| 06 Super Slides | cover · moodboard · concept sketching · CAD · colourways · render · back cover |
| 07 Tangerine | cover · moodboard · brief and sketching · CAD · colourways · the stand · back cover |
| 08 Splash Stool | cover · one spread with "Coming soon" (its pages aren't in yet) · back cover |
| 09 Snap Pods | cover · one spread with "Coming soon" (its pages aren't in yet) · back cover |

### Spreads made from your Figma frames

Every spread inside the books is one of your Figma frames: the frame (1920 × 1080) is rendered from your PDF at 2×, 3840 × 2160, and split down the middle, so the spread looks exactly like the design, text included. Sting Rays, Super Slides and Tangerine follow their updated portfolio PDFs page for page (1920 × 1080, rendered at 144 dpi), and Vivonne Cabin follows its pages in your 2026 portfolio PDF (those pages are already 1920 × 1080, so they are rendered at 144 dpi with no crop):

```
sting-rays-1-moodboard.webp        super-slides-1-moodboard.webp
sting-rays-2-sketching.webp        super-slides-2-sketching.webp
sting-rays-3-cad.webp              super-slides-3-cad.webp
sting-rays-4-visualisation.webp    super-slides-4-colourways.webp
sting-rays-5-detail.webp           super-slides-5-render.webp
vivonne-01-site.webp              (Frame 38V, sheet A01)
vivonne-02-option1.webp           (Frame 34)
vivonne-03-plans.webp             (Frame 33, sheet A02)
vivonne-04-section.webp           (Frame 32, sheet A03)
vivonne-05-details.webp           (Frame 35, sheet A04)
vivonne-06-schedules.webp         (p. 10)
vivonne-07-compliance.webp        (Frame 36)
vivonne-08-option2-title.webp     (the "Vivonne Cabin 02" title page)
vivonne-09-option2.webp           (2026 portfolio, p. 12)
vivonne-10-option2-plans.webp     (Frame 44, sheet A06)
vivonne-11-option2-section.webp   (Frame 41, sheet A07)
vivonne-12-option2-roof.webp      (Frame 51, sheet A08)
vivonne-13-option2-compliance.webp (Frame 54)
tangerine-1-moodboard.webp
tangerine-2-sketching.webp
tangerine-3-cad.webp
tangerine-4-colourways.webp
tangerine-5-stand.webp
smith-residence-1-title.webp        (draft portfolio, p. 3)
smith-residence-2-site-plan.webp    (p. 4)
smith-residence-3-overview.webp     (p. 5)
smith-residence-4-floor-plan.webp   (p. 6)
smith-residence-5-kitchen.webp      (p. 7)
smith-residence-6-elevations.webp   (p. 8)
smith-residence-7-section.webp      (p. 9)
elizabeth-street-6-driveway-view.webp   (B00: the flat-roofed scheme, sheets set in the title block of the earlier A00–A04 set: your render and drawings in the drawing area, the card's words set again in the set's own Tomato Grotesk)
elizabeth-street-7-site-plan.webp       (B01)
elizabeth-street-8-ground-floor-b.webp  (B02)
elizabeth-street-9-first-floor-b.webp   (B03)
elizabeth-street-10-elevations.webp     (B04: the east and west rows, each front above its rear, aligned on the building, at one scale, with one column of level labels)
elizabeth-street-11-axonometric.webp    (B05: the whole site drawn from above, both rows and the existing dwelling)
```

To update a spread, send the new PDF (or export the frame from Figma as PNG at 2×), convert it to WebP and overwrite the file. To add one, add a `{ "src": …, "alt": … }` line to the book's `frames` in `projects/books.js`. A book with an empty `frames` list (Blackwood Cafe, Splash Stool and Snap Pods, for now) opens to one blank spread with "Coming soon" on it. A book whose pages are in but whose project is still in progress gets `"comingSoon": true` (none, for now): its drawings fade back to a grey watermark with "Coming soon" over each spread; delete that line to show the drawings in full. The words are part of the image, so a description of each frame and its text is written into the image's `alt` text for screen readers. On a phone, where one page shows at a time, that text is small.

### Cover images

The covers use one render or drawing each. The Sting Rays render is still cropped from a screenshot; for the sharpest result, export it from Figma and overwrite it using the same file name:

```
sting-rays-render-hero.webp    (Sting Rays cover)
vivonne-cabin-hero.webp        (Vivonne Cabin cover: the render of the gable cabin at sunset, framed square around the whole cabin, 1226 × 1226; the render was a little too short for a tall cover, so its sky and grass are extended slightly at the top and bottom; full bleed with the title in white: coverStyle "image")
super-slides-hero.webp         (Super Slides cover: the bone slide, 1600 × 2000)
tangerine-hero.webp            (Tangerine cover: your cover frame, the three lights falling diagonally off the edges, 1400 × 1633)
splash-stool-hero.webp         (Splash Stool cover: the render of the blue lattice seat and its glass legs on black, 1663 × 2000, full bleed with the title in white over the black: coverStyle "image")
snap-pods-hero.webp            (Snap Pods cover: the render of the two red translucent earbuds on black, 1546 × 1622, full bleed with the title in white: coverStyle "image")
elizabeth-hero.webp            (Elizabeth Street cover: the aerial render of a flat-roofed dwelling, a board-marked concrete upper storey over timber cladding, with planted openings and a garage, cropped square around the building, 1400 × 1400, full bleed with the title in white: coverStyle "image")
blackwood-cafe-hero.webp       (Blackwood Cafe cover: the photo of the brick building behind its tree, cropped square, 1042 × 1042, full bleed with the title in white: coverStyle "image")
smith-residence-hero.webp      (Smith Residence cover: the render, cropped square around the entry porch, 887 × 887, full bleed with the title in white: coverStyle "image")
```

The Tangerine cover shows your cover frame full bleed, with the title across the foot of the cover. Its backdrop is a soft off-white, #f9f7f7, so the Tangerine covers take on that colour (`page--tangerine` in `style.css`) and the picture has no visible edge; if you replace the render with one on a different background, change that colour to match.

### Text on the covers

The covers show their title and, in the bottom-right corner, **ISSUE 01** in a light weight (the `<p class="cover__issue">` line in `renderBook` in `assets/js/main.js`; change the number there for a new issue). The back covers show only their title and buttons: `book-text-off` on the `<html>` tag at the top of `index.html` hides the small top line and the "01 — Product design…" line. Remove it to bring those back.

### PDF downloads

Every book with pages can be downloaded as a PDF: the **download** button in the reader's top bar (next to the sound button), or **Download PDF** on the back cover. A ring fills round the button while it's being made, which takes a second or two (longer on a phone). Nothing is stored: the visitor's browser makes the PDF there and then from the book's own images (`assets/js/bookpdf.js`), so a book's PDF is always up to date with its pages, including projects added with the Studio, and there are no PDF files to replace when a book changes.

- **What's in it:** the front cover, each Figma frame as one landscape page (960 × 540 pt, a 16:9 slide, at the frames' full resolution), and the back cover. The covers are drawn to match the site's; the back cover has one button, **obinnaoti.com**, which opens the site from the PDF.
- **File name:** "Obinna Oti - Vivonne Cabin.pdf", and so on. Its title and author are set too.
- **Size:** about 0.8 MB a page (Vivonne Cabin is about 11 MB). To make the files smaller, lower `QUALITY` at the top of `bookpdf.js` (0.9 now; 0.8 makes them about a quarter smaller).
- Books with no pages yet ("Coming soon"), and books marked `"comingSoon": true`, have no download.

### Copy

Body copy is short placeholder text written for each project. The intro line is from your Frame 3. The contact email (top right and in the footer) is otimarvelous@gmail.com. Edit all of these in `index.html`.

## STUNNED game lobby (`/stunned/`)

A character select and lobby screen for STUNNED, a Stinger game, at `/stunned/` (not linked from the portfolio yet). It opens straight into the lobby, with the ZS / STINGER logo under the game title at the top left. The picked operator (Inferno to start) turns slowly on a turntable on a black stage. Clicking another unlocked card in the operator roster (bottom left) pours the new one in (a wobbly blob grows from where you clicked, its rim glowing in the new operator's colour, with the new turntable inside it over the old one), the name streaks in blurred from the left, and the stats, abilities, portrait and the outfit and emote thumbnails switch. Manta also has a Colourway picker (Magenta or Blue) under their tagline, which pours in the other colourway the same way and swaps the portrait and drip thumbnails; each operator's colourway is remembered. On the Assets tab the camera moves in on what you're dressing: the face for eyewear and emotes, the body for the outfit, the feet for kicks (it stays back for the weapon wrap and banner, and on the other tabs). The shots are `SHOT` in `lobby.js`: the point in the video frame to aim at, the zoom, and how far down the screen that point sits. With reduced motion turned on in the system, operators switch at once and the camera cuts instead of moving. The turntables (Inferno, Manta's magenta base set and Frost; Manta's blue colourway still has an idle loop) are kept in step: switching from one to another carries the angle over, so if Manta is facing away when Frost is picked, Frost appears facing away and keeps turning from there (the turn keeps time while the idle loop is on stage, too). The lobby's accent colour follows the operator and colourway on screen (magenta for Inferno and Manta, indigo for Manta's blue colourway, ice blue for Frost) and fades when it changes. The eyewear and kicks in Assets are 3D models (the STUN Shades, the STUN Runner sneakers and the STUN Slide): each card shows a render of the model, and its 3D button, or clicking a locked one, opens a full-screen Inspect view where the item can be turned and zoomed, the other styles of that slot tried, and the item equipped (Esc goes back). Around them are the Stacks (weapon loadouts), Assets (the drip locker), Skins (the operator file), Battle pass and Store tabs (Q / E), the operator roster, and the mode picker with Ready up (Space), which runs a mock matchmaking, loading screen and match summary. Sounds are made in the browser (M mutes). Equipped drip, claimed tiers and purchases are remembered in the visitor's browser.

```
stunned/index.html                  the page and its styles
stunned/lobby.js                    the data (loadouts, drip, battle pass, store) and everything interactive
stunned/media/inferno-turn.*        Inferno (.mp4, .webm and the -poster.jpg still): the 4K Cycles FitFight Turntable Inferno Flames, one full turn in 8 s, cropped to the stage's framing (`crop=2984:1678:439:228` on the 4K frame, so the feet meet the floor ring) and kept at 2560 × 1440 for sharper detail; near-black lifted to true black
stunned/media/manta-turn.*          Manta's magenta base set: the 4K Cycles FitFight Turntable BaseSet Turtleneck (v2, plain shorts), made the same way
stunned/media/manta-blue-idle.*     Manta's blue colourway, made the same way from the FitFight TurtleneckBlue TintLens idle (v24)
stunned/media/frost-turn.*          Frost: the 4K Cycles FitFight Turntable HockeyDenim (v2, with the all-black balaclava), made the same way
stunned/img/                        roster portraits (op-*.webp) and outfit and emote thumbnails (Manta's are manta-*.webp, the blue colourway's manta-blue-*.webp, Frost's frost-*.webp), cut from the loops; item-*.webp are renders of the 3D items
stunned/models/                     the 3D items: glasses, sneakers and slides (each a glTF .json with its geometry embedded), and the sneakers' white and blue-flame textures
stunned/viewer.js                   the Inspect view, with three.js built in; loaded only when an item is first opened
stunned/src/                        viewer.mjs (the source of viewer.js), and prep-models.mjs and prep-step.mjs (how the .glb and STEP models were converted)
stunned/fonts/                      Sterion (the STINGER wordmark and ZS monogram only), Tomato Grotesk, Barlow Condensed
```

The magenta is `--volt` (text and lines), `--volt2`, `--fill` (buttons) and `--hot` (button hover) at the top of the styles in `index.html`; `lobby.js` swaps them for the operator on screen from its `TINT` list, which each operator and colourway names with `tint`. Each operator's text, stats and video are in `OPS` at the top of `lobby.js`, and their colourways in its `cw` list; an operator with a `vid` can be picked, and one with a `lock` is locked. The files are loaded as `lobby.js?v=` and `media/...?v=`: raise `V` in `lobby.js` and the number on the script tag in `index.html` after replacing a video, so browsers don't keep showing the old one. To replace a character, overwrite its three files in `stunned/media/` (1920 × 1080 on black, character centred, feet about 90% of the way down, so the floor ring lines up). The clip should end on the frame just before its first one so it loops without a jump. Browsers can't all play HEVC `.mov` files, so convert first: `ffmpeg -stream_loop 2 -i loop.mp4 -vf "colorlevels=rimin=0.02:gimin=0.02:bimin=0.02,scale=1920:1080,format=yuv420p" -c:v libx264 -crf 19 -movflags +faststart -an manta-blue-idle.mp4` (drop `-stream_loop 2` for a clip that is already several seconds long; for a full-range `.mov`, add `scale=in_range=full:out_range=tv` first).

The turntables (`turn:1` in `OPS`; a colourway with its own `vid` is not one unless it says so too) must all start facing front, turn the same way and take the same time (240 frames at 30 fps), so that the angle carries over when switching. Encode them with a keyframe every 15 frames so the browser can start one mid-turn without a stall: `ffmpeg -i turntable.mp4 -vf "crop=2984:1678:439:228,colorlevels=rimin=0.02:gimin=0.02:bimin=0.02,scale=2560:1440:flags=lanczos,setsar=1,format=yuv420p" -c:v libx264 -preset slow -crf 20 -tune film -g 15 -keyint_min 15 -movflags +faststart -an frost-turn.mp4`, and the same with `-c:v libvpx-vp9 -crf 31 -b:v 0 -g 15` for the .webm. Starting a video mid-turn needs a server that answers range requests (Netlify does; `python3 -m http.server` doesn't, so locally every switch starts from the front).

### The 3D items

Each item is in `DRIP` in `lobby.js`: `m` names its model in `stunned/models/`, `mat` recolours a material by name (the Ember shades and Ice runners) and `tex` swaps a material's texture (the Blue Flame runners). The site's security policy only runs scripts from the site itself, which rules out the Draco decoder the original `.glb` files need, so they were decoded once with `src/prep-models.mjs` (gltf-transform): unused vertex colours and UVs dropped, geometry quantized, textures kept as separate files, and the geometry embedded in the .json (the artifact host doesn't serve .gltf or .bin files; `viewer.js` packs it back into binary in memory, since the policy also blocks fetching data: URLs). To convert a new model, from a folder with `@gltf-transform/core`, `@gltf-transform/extensions`, `@gltf-transform/functions`, `draco3dgltf` and `meshoptimizer` installed:

```
node prep-models.mjs STUN_Item.glb ../models/item.json nocolor
```

The slide came as a STEP file from Rhino, so `src/prep-step.mjs` tessellates it with OpenCASCADE (`occt-import-js`, installed alongside the above), turns it Y-up and gives it one material, `Slide`, in onyx (`#2a2a33`):

```
node prep-step.mjs slide.stp ../models/slides.json Slide '#2a2a33'
```

`viewer.js` is `src/viewer.mjs` bundled with three.js 0.171 (from a folder with `three@0.171` and `esbuild` installed: `npx esbuild viewer.mjs --bundle --format=esm --minify --target=es2020 --outfile=../viewer.js`). The `POSE` list at its top sets how each model is turned when it opens. The card pictures (`img/item-*.webp`, 640 × 400 on a transparent background) were rendered with the same viewer in a headless browser, so they match the 3D view.

## Fonts

All text on the site, including the Studio, is set upright in Tomato Grotesk, from the files in `assets/fonts/`:

- **ExtraBold:** names, titles, labels and buttons (`TomatoGrotesk-ExtraBold.otf`)
- **ExtraLight:** running text, captions and small labels (`TomatoGrotesk-ExtraLightUpright.otf`)
- **SemiBold:** medium emphasis (`TomatoGrotesk-SemiBoldUpright.otf`)
- **Thin:** the large project numbers (`TomatoGrotesk-ThinUpright.otf`)

The site loads the `.woff2` copy of each (about half the size), with the `.otf` as a fallback. After changing an `.otf`, make a new `.woff2` from it, for example with fontTools: `python3 -c "from fontTools.ttLib import TTFont; f = TTFont('X.otf'); f.flavor = 'woff2'; f.save('X.woff2')"` (needs `pip install fonttools brotli`).

Only ExtraBold was supplied upright. The other weights came as Slanted files, so the `*Upright.otf` files were made from them with `tools/unslant.py`. The script straightens the 11.8° slant and was checked against the real upright ExtraBold, which it reproduces almost exactly. The original Slanted files stay in the folder as the source.

**For a true Regular weight,** or official upright files, add them to `assets/fonts/` (for example `TomatoGrotesk-Regular.otf`). Then point the `@font-face` rules at the top of `assets/css/style.css` at them. Nothing else needs to change.

This repository is public, so anyone can download the font files from it. Make sure your Tomato Grotesk licence covers web use, and that it allows modified versions of the font (the upright files). If it doesn't, send the official upright files and I'll swap them in.

## Deploy

### Netlify

The site is live at **https://obinnaoti.com** (its own domain, set up in Netlify under **Domain management**; https://obinnaoti.netlify.app is its original Netlify address). It is plain files, so Netlify serves the repository as it is: no build command, publish directory `.` (both set in `netlify.toml`). Connect the GitHub repository in Netlify and every push, including every Studio publish, redeploys the site in about a minute.

**Publishing, and Netlify credits.** On the free plan Netlify gives 300 credits a month, and each deploy of the live site uses about 15, so roughly 20 updates a month. Netlify only builds `main`, so day-to-day changes go to the `draft` branch, which costs nothing, and the shareable preview shows them; when a batch is ready, `draft` is merged into `main` and goes live as one deploy. Everything that lands on `main` deploys, including Studio publishes and anyone else's pushes, so those count too. Opening a pull request also builds a deploy preview, which uses credits. Netlify shows the balance under **Usage & billing**; the credits renew on the 11th of each month.

`netlify.toml` also sets the security headers: a Content Security Policy that only runs the site's own scripts, and no caching or framing for the Studio. If you add a script, font or image from another website, add its address to the policy there.

The address is written in three places in `index.html`; if it changes (for example to a custom domain), update all three: `og:url`, the canonical link, and `og:image` (as `https://…/assets/images/og-image.jpg`). LinkedIn and Facebook only show the preview image with a full address.

### GitHub Pages

1. On GitHub, open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, pick the repository's default branch and `/ (root)`, then **Save**.
3. After a minute or two the site is live at `https://enii.github.io/OBINNA-PORTFOLIO/`.

The empty `.nojekyll` file tells GitHub to serve the files exactly as they are. GitHub Pages can't send the security headers in `netlify.toml`, and its `404.html` and `robots.txt` only work at the root of a domain, so Netlify (or a custom domain) is the better home.

## Credits

Page turning uses [StPageFlip](https://github.com/Nodlik/StPageFlip) v2.0.7 (MIT), vendored in `assets/js/vendor/`.
