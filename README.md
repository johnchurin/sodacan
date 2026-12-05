# Senior Games

A collection of browser games with an HTML launcher menu.

Serve the folder over HTTP and open it in a browser, e.g. `npx serve` or
`python3 -m http.server`, then visit http://localhost:8000 (or whichever port it prints).
Opening `index.html` directly from disk works for Snake, but not for Chicktionary.

## Adding a game

1. Create `games/<id>/index.html` with your game.
2. Add an entry to `games.js`:
   ```js
   { id: "<id>", title: "My Game", description: "Short summary", emoji: "🎲" },
   ```

## Chicktionary

The source is an Angular app in `games/chicktionary/angular`. The menu launches
the built copy in `games/chicktionary/app/`, which is committed so it works
without a build step. After changing the source, rebuild it:

```bash
cd games/chicktionary/angular
npm install
npm run build:menu      # rebuilds into ../app with relative paths
npx ng serve            # dev server at http://localhost:4200
```

## Deploying

The whole site is hosted on Firebase (project `games-9f40a`), served at
https://chicktionary.sodacan.io and https://games-9f40a.web.app.

```bash
firebase deploy --only hosting   # run from this folder; rebuild Chicktionary first if it changed
```

Don't run `firebase deploy` from `games/chicktionary/angular` — its old config
targets the same site and would replace the menu with Chicktionary alone.
