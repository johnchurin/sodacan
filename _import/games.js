// Game registry. Each game lives in games/<id>/index.html.
// Add an entry here to make it appear in the menu.
//   id:          folder name under games/
//   title:       display name
//   description: one-line summary
//   emoji:       optional icon shown on the card
//   url:         optional; link here instead of games/<id>/index.html
//                (for games hosted elsewhere)
window.GAMES = [
  { id: "snake", title: "Snake", description: "Eat, grow, don't bite yourself.", emoji: "🐍" },
  { id: "chicktionary", title: "Chicktionary", description: "Find every word hidden in a seed word's letters.", emoji: "🐣", url: "games/chicktionary/app/index.html" },
  { id: "holyballs", title: "Holyballs", description: "Push toys off of a table with a ball", emoji: "🎱", url: "https://holyballs.games" },
];
