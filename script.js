function Gameboard(current) {

    let board = current;
    if (!current) board = [
        ['', '', ''],
        ['', '', ''],
        ['', '', '']
    ];

    const getCurrentState = () => board;

    function mark(x, y, sign) {
        board[x][y] = sign;
    }

    function getStatusCode() {
        let cols = [];
        let rows = [];
        let mainDiagonal = [];
        let secondaryDiagonal = [];

        for (let i = 0; i < 3; i++) {
            rows.push(board[i]);
            const col = [];
            for (let j = 0; j < 3; j++) {
                col.push(board[j][i]);
                if (i === j) mainDiagonal.push(board[i][j]);
                if (2 - i === j) secondaryDiagonal.push(board[i][j]);
            }
            cols.push(col);
        }

        function matchThree(symbol) {
            for (let i = 0; i < 3; i++) {
                if (rows[i].filter(cell => cell === symbol).length === 3
                    || cols[i].filter(cell => cell === symbol).length === 3
                    || mainDiagonal.filter(cell => cell === symbol).length === 3
                    || secondaryDiagonal.filter(cell => cell === symbol).length === 3) {
                    return true;
                }
            }
            return false;
        }

        if (matchThree('X'))
            return 1;
        else if (matchThree('O'))
            return 2;
        else return 0;
    }

    function clear() {
        board = [
            ['', '', ''],
            ['', '', ''],
            ['', '', '']
        ];
    }

    function isBoardFull() {
        for (let i = 0; i < 3; i++) {
            if (board[i].filter(cell => cell === '').length > 0) {
                return false;
            }
        }
        return true;
    }

    return { getCurrentState, mark, getStatusCode, clear, isBoardFull };
}

function Player(name, symbol) {

    let score = 0;

    const getName = () => name;

    const getSymbol = () => symbol;

    const getScore = () => score;
    const resetScore = () => score = 0;
    const addScore = () => score++;

    let canPlay = false;

    const getPlayerTurn = () => canPlay;
    const makePlayerTurn = () => canPlay = true;
    const makeCantPlay = () => canPlay = false;

    function playRound(x, y, board) {
        if (!canPlay || board.getCurrentState()[x][y]) return 0;
        board.mark(x, y, symbol);
        canPlay = false;
        return 1;
    }

    return { getName, getSymbol, playRound, getScore, resetScore, addScore, getPlayerTurn, makePlayerTurn, makeCantPlay }
}

function Game(board, player1, player2) {
    
    let gameEnded = false;
    
    function newGame() {
        board.clear();
        player1.resetScore();
        player2.resetScore();
        player1.makePlayerTurn();
        player2.makeCantPlay();

        startGame();
    }

    function startGame() {
        gameEnded = false;
        
        document.querySelectorAll('.tile').forEach(tile => {
            board.clear();
            player1.makePlayerTurn();
            player2.makeCantPlay();
            tile.textContent = '';
            tile.onclick = function() {
                if (gameEnded) return;
                const x = this.dataset.x;
                const y = this.dataset.y;
                if (player1.getPlayerTurn()) {
                    if (player1.playRound(x, y, board)) {
                        this.textContent = player1.getSymbol();
                        player2.makePlayerTurn();
                    }
                } else if (player2.getPlayerTurn()) {
                    if(player2.playRound(x, y, board)) {
                        this.textContent = player2.getSymbol();
                        player1.makePlayerTurn();
                    }
                }
                if (board.isBoardFull() || board.getStatusCode() !== 0) {
                    if (board.getStatusCode() === 1) {
                        document.querySelector('#result').textContent = `${player1.getName()} Wins!`;
                        player1.addScore();
                    }
                    else if (board.getStatusCode() === 2) {
                        document.querySelector('#result').textContent = `${player2.getName()} Wins!`;
                        player2.addScore();
                    } else {
                        document.querySelector('#result').textContent = 'Draw!';
                    }
                    document.querySelector('#player1').textContent = `${player1.getName()}: ${player1.getScore()}`;
                    document.querySelector('#player2').textContent = `${player2.getName()}: ${player2.getScore()}`;
                    gameEnded = true;
                }
            }
        }
    )}

    return { newGame, startGame }
}

document.querySelector('form').onsubmit = function (e) {
    e.preventDefault();

    const player1 = new Player(`${e.target['player1-name'].value}`, 'X');
    const player2 = new Player(`${e.target['player2-name'].value}`, 'O');
    
    document.querySelector('#player1').textContent = `${player1.getName()}: 0`;
    document.querySelector('#player2').textContent = `${player2.getName()}: 0`;

    const game = new Game(new Gameboard(), player1, player2);
    game.newGame();

    document.querySelector('#round').onclick = function() {
        game.startGame();
        document.querySelector('#result').textContent = '';
    }
}