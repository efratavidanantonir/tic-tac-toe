const TicTacToeGame = require('./game');

const queue = [];                 // sockets waiting for a game
const activeGames = new Map();    // roomId -> { game, players: { X: socketId, O: socketId } }
const playerRooms = new Map();    // socketId -> roomId

function addToQueue(socket, io) {
  if (queue.length > 0) {
    const opponent = queue.shift();

    const roomId = `room-${opponent.id}-${socket.id}`;
    const game = new TicTacToeGame();

    // Randomly assign X and O
    const [symbolA, symbolB] = Math.random() < 0.5 ? ['X', 'O'] : ['O', 'X'];

    activeGames.set(roomId, {
      game,
      players: { [symbolA]: opponent.id, [symbolB]: socket.id },
    });

    playerRooms.set(opponent.id, roomId);
    playerRooms.set(socket.id, roomId);

    opponent.join(roomId);
    socket.join(roomId);

    opponent.emit('game-start', { symbol: symbolA, roomId });
    socket.emit('game-start', { symbol: symbolB, roomId });

    console.log(`Game started: ${roomId} (${symbolA}: ${opponent.id}, ${symbolB}: ${socket.id})`);
  } else {
    queue.push(socket);
    socket.emit('waiting', { message: 'Waiting for an opponent...' });
    console.log(`Player queued: ${socket.id}`);
  }
}

function removeFromQueue(socket) {
  const index = queue.findIndex(s => s.id === socket.id);
  if (index !== -1) {
    queue.splice(index, 1);
    console.log(`Player removed from queue: ${socket.id}`);
  }
}

function handleDisconnect(socket, io) {
  // Remove from queue if waiting
  removeFromQueue(socket);

  // Notify opponent and clean up if in an active game
  const roomId = playerRooms.get(socket.id);
  if (roomId) {
    socket.to(roomId).emit('opponent-left', { message: 'Your opponent has left the game.' });

    activeGames.delete(roomId);

    for (const [playerId, room] of playerRooms.entries()) {
      if (room === roomId) playerRooms.delete(playerId);
    }

    console.log(`Game cleaned up: ${roomId}`);
  }
}

module.exports = { addToQueue, removeFromQueue, handleDisconnect, activeGames, playerRooms };
