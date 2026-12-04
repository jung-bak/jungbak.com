# jungbak.com

A landing page that does nothing: it shows the sky over San José, Costa Rica, right now.

The colour comes from the real height of the sun over Costa Rica, so every visitor sees the same sky wherever they are: pink at dawn, blue by day, orange at dusk, navy with twinkling stars at night. It changes as slowly as the real sky. A small **CV** button (top-right) opens the resume.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page: the sky canvas, the CV button and the place label |
| `script.js` | Works out the sun's height over San José and paints the sky and stars |
| `styles.css` | Layout and the corner button and label |
| `documents/resume.pdf` | The resume the CV button opens |
| `favicon.ico` | Browser tab icon |
| `CNAME` | Points GitHub Pages at jungbak.com |

## Previewing other times

- `?t=05:40` shows a time today in Costa Rica
- `?t=2026-06-21T18:10` shows a date and time in Costa Rica
- `?demo` plays a whole day in one minute

## Running locally

It's a static site with no build step:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Making changes

- **Changed `styles.css` or `script.js`?** Bump the `?v=` number on their links in `index.html` (for example `?v=2` to `?v=3`). GitHub Pages lets browsers cache files for up to 10 minutes, so without this, recent visitors can get the new page with the old CSS or JS.
- **Updating the resume?** Replace `documents/resume.pdf` and keep the same file name.
- **Changing the colours?** They're in the `STOPS` table in `script.js`: the sky's top, middle and horizon colours at different sun heights, separately for morning and evening.

## Hosting

Served by GitHub Pages from the `main` branch. Pushing to `main` deploys in about a minute.
