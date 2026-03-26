# Tic Tac Toe

A real-time multiplayer tic-tac-toe game played in the browser.

## How to Play

1. Open the app and click **Find Game** — you'll be matched with the next available player.
2. Players take turns placing X and O on the board. X always goes first.
3. First to get three in a row (across, down, or diagonal) wins. If all cells fill with no winner, it's a draw.
4. Click **Play Again** after a game ends to find a new opponent.

## Tech Stack

- **Node.js** — server runtime
- **Express** — serves static files
- **Socket.io** — real-time WebSocket communication
- **HTML / CSS / JS** — frontend, no frameworks

## Run Locally

```bash
git clone <your-repo-url>
cd tic-tac-toe
npm install
node server.js
```

Open [http://localhost:3000](http://localhost:3000) in two browser tabs to play.

## How It Works

The server maintains game state — the board, turns, and matchmaking queue. When a player clicks a cell, the client emits a `make-move` event over a WebSocket. The server validates the move, updates the game, and broadcasts the result to both players in the room. This keeps both clients in sync without either one owning the game logic.
