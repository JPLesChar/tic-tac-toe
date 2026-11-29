const cells = Array.from(document.querySelectorAll("[data-cell]"));
const statusMessage = document.querySelector("#status");
const restartButton = document.querySelector("#restart");
const shareButton = document.querySelector("#share");
const computerModeButton = document.querySelector("#computer-mode");
const friendModeButton = document.querySelector("#friend-mode");
const difficultyPicker = document.querySelector("#difficulty-picker");
const difficultySelect = document.querySelector("#difficulty");
const hint = document.querySelector("#hint");

const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const HUMAN = "X";
const COMPUTER = "O";
let board = Array(9).fill("");
let currentPlayer = HUMAN;
let gameOver = false;
let isComputerMode = true;
let computerThinking = false;

function findWinningLine(player, position = board) {
  return winningLines.find((line) => line.every((square) => position[square] === player));
}

function finishGame(message, winningCells = []) {
  gameOver = true;
  computerThinking = false;
  statusMessage.textContent = message;
  winningCells.forEach((index) => cells[index].classList.add("winner"));
  cells.forEach((cell) => { cell.disabled = true; });
}

function updateStatus() {
  if (isComputerMode) {
    statusMessage.textContent = currentPlayer === HUMAN ? "Your turn (X)" : "Computer's turn (O)";
  } else {
    statusMessage.textContent = `${currentPlayer}'s turn`;
  }
}

function renderMove(index, player) {
  const cell = cells[index];
  board[index] = player;
  cell.textContent = player;
  cell.classList.add(player === HUMAN ? "mark-x" : "mark-o");
  cell.setAttribute("aria-label", `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, ${player}`);
  cell.disabled = true;
}

function checkGameEnd(player) {
  const winningLine = findWinningLine(player);
  if (winningLine) {
    finishGame(isComputerMode
      ? (player === HUMAN ? "You win! 🎉" : "Computer wins! 🤖")
      : `${player} wins! 🎉`, winningLine);
    return true;
  }
  if (board.every(Boolean)) {
    finishGame("It's a draw! 🤝");
    return true;
  }
  return false;
}

function availableMoves(position = board) {
  return position.flatMap((mark, index) => mark ? [] : [index]);
}

function chooseComputerMove() {
  const moves = availableMoves();
  if (difficultySelect.value === "easy") {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  // Medium difficulty takes a win if available and blocks the player's immediate win.
  for (const player of [COMPUTER, HUMAN]) {
    const winningMove = moves.find((index) => {
      board[index] = player;
      const wins = Boolean(findWinningLine(player));
      board[index] = "";
      return wins;
    });
    if (winningMove !== undefined) return winningMove;
  }

  if (difficultySelect.value === "medium") {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  // Hard difficulty uses minimax, so it never loses.
  function minimax(position, isMaximizing, depth) {
    if (findWinningLine(COMPUTER, position)) return 10 - depth;
    if (findWinningLine(HUMAN, position)) return depth - 10;
    const remaining = availableMoves(position);
    if (!remaining.length) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      remaining.forEach((index) => {
        position[index] = COMPUTER;
        bestScore = Math.max(bestScore, minimax(position, false, depth + 1));
        position[index] = "";
      });
      return bestScore;
    }

    let bestScore = Infinity;
    remaining.forEach((index) => {
      position[index] = HUMAN;
      bestScore = Math.min(bestScore, minimax(position, true, depth + 1));
      position[index] = "";
    });
    return bestScore;
  }

  let bestScore = -Infinity;
  let bestMoves = [];
  moves.forEach((index) => {
    board[index] = COMPUTER;
    const score = minimax(board, false, 1);
    board[index] = "";
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [index];
    } else if (score === bestScore) {
      bestMoves.push(index);
    }
  });
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

function computerTurn() {
  if (gameOver || !isComputerMode) return;
  computerThinking = true;
  cells.forEach((cell) => { cell.disabled = true; });
  statusMessage.textContent = "Computer is thinking…";

  window.setTimeout(() => {
    if (gameOver || !isComputerMode) return;
    const move = chooseComputerMove();
    if (move === undefined) {
      finishGame("It's a draw! 🤝");
      return;
    }
    renderMove(move, COMPUTER);
    computerThinking = false;
    if (!checkGameEnd(COMPUTER)) {
      currentPlayer = HUMAN;
      cells.forEach((cell, index) => { cell.disabled = Boolean(board[index]); });
      updateStatus();
    }
  }, 350);
}

function playTurn(event) {
  const index = Number(event.currentTarget.dataset.cell);
  if (gameOver || computerThinking || board[index] || (isComputerMode && currentPlayer !== HUMAN)) return;

  renderMove(index, currentPlayer);
  if (checkGameEnd(currentPlayer)) return;

  if (isComputerMode) {
    currentPlayer = COMPUTER;
    computerTurn();
  } else {
    currentPlayer = currentPlayer === HUMAN ? COMPUTER : HUMAN;
    updateStatus();
  }
}

function setMode(computerMode) {
  isComputerMode = computerMode;
  computerModeButton.classList.toggle("active", computerMode);
  friendModeButton.classList.toggle("active", !computerMode);
  computerModeButton.setAttribute("aria-pressed", String(computerMode));
  friendModeButton.setAttribute("aria-pressed", String(!computerMode));
  difficultyPicker.hidden = !computerMode;
  hint.textContent = computerMode
    ? `You are X. The computer is O (${difficultySelect.options[difficultySelect.selectedIndex].text.toLowerCase()} level).`
    : "Playing together? Hand the phone to the next player after each turn.";
  startNewGame();
}

function startNewGame() {
  board = Array(9).fill("");
  currentPlayer = HUMAN;
  gameOver = false;
  computerThinking = false;
  cells.forEach((cell, index) => {
    cell.textContent = "";
    cell.disabled = false;
    cell.classList.remove("mark-x", "mark-o", "winner");
    cell.setAttribute("aria-label", `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, empty`);
  });
  updateStatus();
}

function shareGame() {
  const message = `Play Tic Tac Toe with me: ${window.location.href}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

cells.forEach((cell) => cell.addEventListener("click", playTurn));
restartButton.addEventListener("click", startNewGame);
shareButton.addEventListener("click", shareGame);
computerModeButton.addEventListener("click", () => setMode(true));
friendModeButton.addEventListener("click", () => setMode(false));
difficultySelect.addEventListener("change", () => {
  hint.textContent = `You are X. The computer is O (${difficultySelect.options[difficultySelect.selectedIndex].text.toLowerCase()} level).`;
  startNewGame();
});
startNewGame();

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js")
        .then(() => {
            console.log("Service Worker registered");
        })
        .catch((error) => {
            console.error("Service Worker registration failed:", error);
        });
}
