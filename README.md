# PulsePlay

PulsePlay is a lightweight music discovery web app that:

- Shows latest trending songs by selected location (country/region).
- Lets users vote for songs to build a local **People’s Choice** list.
- Displays useful track information (artist, album, release date, genre, and Apple Music link).

## Run locally

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173` in your browser.

## Data source

Trending songs are fetched from the public Apple Music RSS charts API:

`https://rss.applemarketingtools.com/api/v2/{country}/music/most-played/25/songs.json`

## Notes

- People’s Choice votes are saved in browser `localStorage`.
- No backend is required.
