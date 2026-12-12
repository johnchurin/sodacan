// Game registry. Each game lives in <id>/index.html next to this file.
// Add an entry here to make it appear in the menu.
//   id:          folder name next to this file
//   title:       display name
//   description: one-line summary
//   emoji:       optional icon shown on the card
//   url:         optional; link here instead of <id>/
//                (for games hosted elsewhere)
window.GAMES = [
  { id: "chicktionary", title: "Chicktionary", description: "Find every word hidden in a seed word's letters.", emoji: "🐣" },
  { id: "compound-words", title: "Compound Words", description: "Guess the hidden word that completes each compound word.", emoji: "🧩" },
  { id: "rhyming-words", title: "Rhyming Words", description: "Guess all the words that rhyme with the seed word.", emoji: "🎶" },
  { id: "nymwords", title: "NymWords", description: "Guess the word from its definitions, synonyms and antonyms.", emoji: "📖" },
  { id: "homonyms", title: "Homonyms", description: "Guess the words that sound the same as the one shown.", emoji: "👂" },
  { id: "holyballs", title: "Holyballs", description: "Push toys off of a table with a ball", emoji: "🎱", url: "https://holyballs.games" },
  { id: "snake", title: "Snake", description: "Eat, grow, don't bite yourself.", emoji: "🐍" },
];
