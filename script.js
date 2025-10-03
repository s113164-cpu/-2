const boardElement = document.getElementById('game-board');
const timerElement = document.getElementById('timer');
const rows = 10;
const cols = 10;
const mines = 23;

let board = [];
let revealedSinceFlag = 0;
let firstClick = true;
let timeLeft = 90;
let timerInterval;

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimer();
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            alert('Game Over! Time is up.');
            revealAll();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

function updateTimer() {
    timerElement.textContent = `Time: ${timeLeft}`;
}

function createBoard() {
    for (let i = 0; i < rows; i++) {
        board[i] = [];
        for (let j = 0; j < cols; j++) {
            board[i][j] = {
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                adjacentMines: 0
            };
        }
    }
}

function placeMines(startRow, startCol) {
    let minesPlaced = 0;
    while (minesPlaced < mines) {
        const row = Math.floor(Math.random() * rows);
        const col = Math.floor(Math.random() * cols);
        if (!board[row][col].isMine && (Math.abs(row - startRow) > 2 || Math.abs(col - startCol) > 2)) {
            board[row][col].isMine = true;
            minesPlaced++;
        }
    }
}

function calculateAdjacentMines() {
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            if (!board[i][j].isMine) {
                let count = 0;
                for (let x = -1; x <= 1; x++) {
                    for (let y = -1; y <= 1; y++) {
                        if (i + x >= 0 && i + x < rows && j + y >= 0 && j + y < cols && board[i + x][j + y].isMine) {
                            count++;
                        }
                    }
                }
                board[i][j].adjacentMines = count;
            }
        }
    }
}

function renderBoard() {
    boardElement.innerHTML = '';
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            if (board[i][j].isFlagged) {
                cell.textContent = '🍁';
            } else if (board[i][j].isRevealed) {
                cell.classList.add('revealed');
                if (board[i][j].isMine) {
                    cell.classList.add('mine');
                    cell.textContent = '🌸';
                } else if (board[i][j].adjacentMines > 0) {
                    cell.textContent = board[i][j].adjacentMines;
                }
            }
            cell.addEventListener('click', () => revealCell(i, j));
            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                toggleFlag(i, j);
            });
            boardElement.appendChild(cell);
        }
    }
}

function revealCell(row, col, isInitialReveal = false) {
    if (firstClick) {
        firstClick = false;
        placeMines(row, col);
        calculateAdjacentMines();
        startTimer();
        for (let i = row - 1; i <= row + 2; i++) {
            for (let j = col - 1; j <= col + 2; j++) {
                if (i >= 0 && i < rows && j >= 0 && j < cols) {
                    revealCell(i, j, true);
                }
            }
        }
        return;
    }

    if (board[row][col].isRevealed || board[row][col].isFlagged) return;
    board[row][col].isRevealed = true;
    
    if (!board[row][col].isMine && !isInitialReveal) {
        timeLeft = Math.min(90, timeLeft + 5);
        updateTimer();
    }

    if (board[row][col].isMine) {
        alert('Game Over!');
        revealAll();
    } else if (board[row][col].adjacentMines === 0) {
        for (let x = -1; x <= 1; x++) {
            for (let y = -1; y <= 1; y++) {
                if (row + x >= 0 && row + x < rows && col + y >= 0 && col + y < cols) {
                    revealCell(row + x, col + y, isInitialReveal);
                }
            }
        }
    }

    renderBoard();
    checkWin();

    revealedSinceFlag++;
    if (revealedSinceFlag % 5 === 0) {
        checkFlags();
        revealRandomSafeCell();
    }
}

function revealAll() {
    stopTimer();
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            board[i][j].isRevealed = true;
        }
    }
    renderBoard();
}

function toggleFlag(row, col) {
    if (board[row][col].isRevealed) return;
    board[row][col].isFlagged = !board[row][col].isFlagged;
    renderBoard();
}

function checkWin() {
    let revealedCount = 0;
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            if (board[i][j].isRevealed) {
                revealedCount++;
            }
        }
    }
    if (revealedCount === rows * cols - mines) {
        alert('You Win!');
        revealAll();
    }
}

function checkFlags() {
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            if (board[i][j].isFlagged && !board[i][j].isMine) {
                alert('Game Over! You flagged a cell that was not a mine.');
                revealAll();
                return;
            }
        }
    }
}

function revealRandomSafeCell() {
    let safeCells = [];
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            if (!board[i][j].isMine && !board[i][j].isRevealed) {
                safeCells.push({row: i, col: j});
            }
        }
    }

    if (safeCells.length > 0) {
        const randomCell = safeCells[Math.floor(Math.random() * safeCells.length)];
        revealCell(randomCell.row, randomCell.col);
    }
}

createBoard();
renderBoard();
updateTimer();