# Español diario

A Latin American Spanish practice app with flashcards, listening, conversations and simplified Mexican news.

- `news.json`: the news stories, replaced weekly
- `conv.json`: the conversations, replaced every 3 days
- `index.html`: the game itself

Every change to `main` is checked by `scripts/validate.mjs` and then published. If the check fails, the live site stays as it was.

One-time setup: Settings > Pages > Source > **GitHub Actions**.
