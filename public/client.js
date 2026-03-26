const socket = io();

let mySymbol = null;
let myRoom = null;
let myTurn = false;

const statusEl = document.getElementById('status');
const findGameBtn = document.getElementById('find-game-btn');
const btnLabel = document.getElementById('btn-label');
const playAgainBtn = document.getElementById('play-again-btn');
const cells = document.querySelectorAll('.cell');

function setStatus(text, turnClass = '') {
  statusEl.textContent = text;
  statusEl.className = turnClass;
}

function setSearching(searching) {
  findGameBtn.disabled = searching;
  btnLabel.textContent = searching ? 'Searching...' : 'Find Game';
}

function resetBoard() {
  cells.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
    cell.disabled = true;
  });
}

function setBoardEnabled(enabled) {
  cells.forEach(cell => {
    if (!cell.textContent) cell.disabled = !enabled;
  });
}

// Find Game button
findGameBtn.addEventListener('click', () => {
  setSearching(true);
  playAgainBtn.hidden = true;
  resetBoard();
  setStatus('Searching for opponent...');
  socket.emit('find-game');
});

// Play Again button — reset and search again
playAgainBtn.addEventListener('click', () => {
  playAgainBtn.hidden = true;
  mySymbol = null;
  myRoom = null;
  myTurn = false;
  resetBoard();
  setSearching(true);
  setStatus('Searching for opponent...');
  socket.emit('find-game');
});

// Cell click — only if it's the player's turn and cell is empty
cells.forEach(cell => {
  cell.addEventListener('click', () => {
    if (!myTurn || cell.textContent) return;
    socket.emit('make-move', { index: Number(cell.dataset.index), roomId: myRoom });
  });
});

// Socket events

socket.on('waiting', () => {
  setStatus('Waiting for another player...');
});

socket.on('game-start', ({ symbol, roomId }) => {
  mySymbol = symbol;
  myRoom = roomId;
  myTurn = symbol === 'X';
  setSearching(false);
  resetBoard();
  const turnClass = myTurn ? 'turn-X' : 'turn-O';
  setStatus(myTurn ? `Your turn! You are ${symbol}` : `Opponent's turn. You are ${symbol}`, turnClass);
  setBoardEnabled(myTurn);
});

socket.on('move-made', ({ index, symbol }) => {
  const cell = cells[index];
  cell.textContent = symbol;
  cell.classList.add(symbol);
  cell.disabled = true;

  myTurn = symbol !== mySymbol;
  setBoardEnabled(myTurn);

  const nextSymbol = myTurn ? mySymbol : (mySymbol === 'X' ? 'O' : 'X');
  const turnClass = myTurn ? `turn-${mySymbol}` : `turn-${nextSymbol}`;
  setStatus(myTurn ? 'Your turn!' : "Opponent's turn...", turnClass);
});

socket.on('game-over', ({ winner, isDraw, winningLine }) => {
  myTurn = false;
  setBoardEnabled(false);
  setSearching(false);

  if (isDraw) {
    setStatus("It's a draw!");
  } else if (winner === mySymbol) {
    setStatus('You win!');
  } else {
    setStatus('You lose!');
  }

  if (winningLine) {
    winningLine.forEach(i => cells[i].classList.add('winner'));
  }

  playAgainBtn.hidden = false;
});

socket.on('opponent-left', () => {
  myTurn = false;
  setBoardEnabled(false);
  setSearching(false);
  setStatus('Opponent disconnected.');
  playAgainBtn.hidden = false;
});
