const menu = document.getElementById("menu");
const game = document.getElementById("game");
const cells = document.querySelectorAll(".cell");
const popup = document.getElementById("popup");
const turnMark = document.getElementById("turnMark");
const popupMessage = document.getElementById("popupMessage");
const popupTitle = document.getElementById("popupTitle");
const resultText = document.getElementById("resultText");
const winnerMark = document.getElementById("winnerMark");
const quit = document.getElementById("quit");
const next = document.getElementById("next");
const pickX = document.getElementById("pickX");
const pickO = document.getElementById("pickO");

let board = ["", "", "", "", "", "", "", "", ""];
let playerMark = "X";
let currentPlayer = "X";
let mode = "cpu";
let gameOver = false;
let restartOpen = false;
let cpuTimer;
let xScore = 0;
let oScore = 0;
let ties = 0;

// All possible winning lines on the board.
const winningLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

pickX.addEventListener("click", function() {
    chooseMark("X");
});

pickO.addEventListener("click", function() {
    chooseMark("O");
});

function chooseMark(mark) {
    playerMark = mark;
    pickX.classList.toggle("selected", mark === "X");
    pickO.classList.toggle("selected", mark === "O");
    pickX.setAttribute("aria-pressed", mark === "X");
    pickO.setAttribute("aria-pressed", mark === "O");
}

document.getElementById("cpuGame").addEventListener("click", function() {
    startGame("cpu");
});

document.getElementById("playerGame").addEventListener("click", function() {
    startGame("player");
});

function startGame(selectedMode) {
    mode = selectedMode;
    xScore = 0;
    oScore = 0;
    ties = 0;

    if (mode === "cpu") {
        document.getElementById("xLabel").textContent = playerMark === "X" ? "X (You)" : "X (CPU)";
        document.getElementById("oLabel").textContent = playerMark === "O" ? "O (You)" : "O (CPU)";
    } else {
        document.getElementById("xLabel").textContent = playerMark === "X" ? "X (P1)" : "X (P2)";
        document.getElementById("oLabel").textContent = playerMark === "O" ? "O (P1)" : "O (P2)";
    }

    menu.hidden = true;
    game.hidden = false;
    updateScores();
    resetBoard();
}

function resetBoard() {
    clearTimeout(cpuTimer);
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    gameOver = false;
    restartOpen = false;
    popup.hidden = true;

    for (let i = 0; i < cells.length; i++) {
        cells[i].textContent = "";
        cells[i].className = "cell";
        cells[i].setAttribute("aria-label", "Cell " + (i + 1) + ", empty");
    }

    updateTurn();
}

// A player can only click an empty square on their turn.
for (let i = 0; i < cells.length; i++) {
    cells[i].addEventListener("click", function() {
        if (gameOver || restartOpen || board[i] !== "") {
            return;
        }

        if (mode === "cpu" && currentPlayer !== playerMark) {
            return;
        }

        makeMove(i);
    });
}

function makeMove(index) {
    if (board[index] !== "" || gameOver) {
        return;
    }

    board[index] = currentPlayer;
    const mark = document.createElement("span");
    mark.className = "mark " + currentPlayer.toLowerCase();
    cells[index].appendChild(mark);
    cells[index].setAttribute("aria-label", "Cell " + (index + 1) + ", " + currentPlayer);

    const line = checkWinner();

    if (line !== null) {
        finishRound(currentPlayer, line);
        return;
    }

    if (!board.includes("")) {
        finishRound("tie", null);
        return;
    }

    if (currentPlayer === "X") {
        currentPlayer = "O";
    } else {
        currentPlayer = "X";
    }

    updateTurn();
}

function checkWinner() {
    for (let i = 0; i < winningLines.length; i++) {
        const a = winningLines[i][0];
        const b = winningLines[i][1];
        const c = winningLines[i][2];

        if (board[a] !== "" && board[a] === board[b] && board[b] === board[c]) {
            return winningLines[i];
        }
    }

    return null;
}

function updateTurn() {
    turnMark.className = "mark " + currentPlayer.toLowerCase();
    const cpuTurn = mode === "cpu" && currentPlayer !== playerMark;

    for (let i = 0; i < cells.length; i++) {
        cells[i].disabled = board[i] !== "" || gameOver || restartOpen || cpuTurn;
        cells[i].dataset.preview = currentPlayer;
    }

    clearTimeout(cpuTimer);
    if (cpuTurn && !gameOver && !restartOpen) {
        cpuTimer = setTimeout(cpuMove, 500);
    }
}

// The computer picks a random square from the empty squares.
function cpuMove() {
    if (gameOver || restartOpen || mode !== "cpu" || currentPlayer === playerMark) {
        return;
    }

    const empty = [];

    for (let i = 0; i < board.length; i++) {
        if (board[i] === "") {
            empty.push(i);
        }
    }

    if (empty.length > 0) {
        const randomIndex = Math.floor(Math.random() * empty.length);
        makeMove(empty[randomIndex]);
    }
}

function finishRound(winner, line) {
    gameOver = true;
    clearTimeout(cpuTimer);
    updateTurn();
    popupTitle.className = "";
    winnerMark.hidden = true;

    if (winner === "tie") {
        ties++;
        popupMessage.textContent = "";
        resultText.textContent = "Round tied";
    } else {
        if (winner === "X") {
            xScore++;
        } else {
            oScore++;
        }

        for (let i = 0; i < line.length; i++) {
            cells[line[i]].classList.add("win-" + winner.toLowerCase());
        }

        if (mode === "cpu") {
            popupMessage.textContent = winner === playerMark ? "You won!" : "Oh no, you lost…";
        } else {
            popupMessage.textContent = winner === playerMark ? "Player 1 wins!" : "Player 2 wins!";
        }

        winnerMark.hidden = false;
        winnerMark.className = "mark " + winner.toLowerCase();
        popupTitle.className = winner.toLowerCase();
        resultText.textContent = "Takes the round";
    }

    updateScores();
    quit.textContent = "Quit";
    next.textContent = "Next round";
    popup.hidden = false;
    next.focus();
}

function updateScores() {
    document.getElementById("xScore").textContent = xScore;
    document.getElementById("oScore").textContent = oScore;
    document.getElementById("tieScore").textContent = ties;
}

document.getElementById("restart").addEventListener("click", function() {
    if (gameOver) {
        return;
    }

    restartOpen = true;
    updateTurn();
    popupMessage.textContent = "";
    popupTitle.className = "";
    winnerMark.hidden = true;
    resultText.textContent = "Restart game?";
    quit.textContent = "No, cancel";
    next.textContent = "Yes, restart";
    popup.hidden = false;
    next.focus();
});

quit.addEventListener("click", function() {
    if (restartOpen) {
        restartOpen = false;
        popup.hidden = true;
        updateTurn();
        document.getElementById("restart").focus();
    } else {
        clearTimeout(cpuTimer);
        popup.hidden = true;
        game.hidden = true;
        menu.hidden = false;
        pickX.focus();
    }
});

next.addEventListener("click", function() {
    if (restartOpen) {
        xScore = 0;
        oScore = 0;
        ties = 0;
        updateScores();
    }

    resetBoard();
    document.getElementById("restart").focus();
});
