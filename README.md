# jungbak.com

A landing page that does nothing: it shows the sky over San José, Costa Rica, right now.

The colour comes from the real height of the sun over Costa Rica, so every visitor sees the same sky wherever they are: pink at dawn, blue by day, orange at dusk, navy with twinkling stars at night. It changes as slowly as the real sky. A small **CV** button (top-right) opens `documents/resume.pdf`.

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

## Hosting

Served by GitHub Pages. `CNAME` points it at jungbak.com.
