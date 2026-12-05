# Senior Games

A collection of browser games with an HTML launcher menu.

Open `index.html` in a browser (works straight from the filesystem, no server needed).

## Adding a game

1. Create `games/<id>/index.html` with your game.
2. Add an entry to `games.js`:
   ```js
   { id: "<id>", title: "My Game", description: "Short summary", emoji: "🎲" },
   ```
