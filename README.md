# Sodacan

Source for https://sodacan.io.

```
public/                 the deployed site
  index.html            landing page
  style.css             shared styles for the landing pages
  programming/          Programming for Seniors
  games/                Games for Seniors menu  (sodacan.io/games/)
    games.js            game registry
    snake/              Snake (plain HTML/JS)
    chicktionary/       built copy of Chicktionary (generated — don't edit)
chicktionary/           Chicktionary source (Angular)
```

All links between pages are relative, so the site works from any host.
Preview locally with `python3 -m http.server -d public` and open http://localhost:8000.

## Adding a game

1. Create `public/games/<id>/index.html`.
2. Register it in `public/games/games.js`:
   ```js
   { id: "<id>", title: "My Game", description: "Short summary", emoji: "🎲" },
   ```
   Add `url: "https://..."` instead to link to a game hosted elsewhere.

## Chicktionary

```bash
cd chicktionary
npm install
npx ng serve            # dev server at http://localhost:4200
npx ng test             # unit tests
npm run build:menu      # rebuild into public/games/chicktionary
```

## Deploying

```bash
firebase deploy --only hosting   # Firebase project sodacan-72b7a
```
