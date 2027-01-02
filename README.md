# Game Street

A street of family games. Each shop is a game: Lemonade Stand, Money Quest and Piggy Town, with room for more.

It is a plain website with no build step, served by GitHub Pages from `main`.
To run it locally: `python3 -m http.server`, then open http://localhost:8000.

## Add a game

**On your own device:** press **Add a game** and choose a single `.html` file, or paste a web link.

**For everyone:** add the game on your device, press **Share** under its shop, and follow the steps. By hand, that is:

1. Upload the game to `games/`, as `games/my-game.html` or a folder like `games/my-game/`.
2. Add an entry to `games.json`:

```json
{
  "id": "my-game",
  "name": "My Game",
  "blurb": "One line about it.",
  "players": "1 player",
  "color": "#3d6fd6",
  "emoji": "🎲",
  "play": "games/my-game.html"
}
```

`id` uses small letters, numbers and dashes, and must be unique. Use `"url": "https://..."` in place of `play` for a game on another site, and `"art": "path/to/picture.svg"` in place of `emoji` for a drawing.

Games in `games/` share the browser storage of this site, so each should save under its own key. Only publish games you trust.

## Share

**Share the street** sends the link to all the games. A link to one game looks like `/#play-lemonade`.
