let boardElement = document.querySelector(".board")
let resetBTN = document.querySelector("button.reset-game")
let minesLeftDisplay = document.querySelector(".mines-left")
let timer = document.querySelector(".timer")
let gameDialog = document.querySelector("#game-dialog")
let difficultySelected = document.querySelector(".difficulty-selected")
let difficuliesContainer = document.querySelector(".difficulties")

let dialogueMainButton = document.querySelector("button.menu")
let dialogueResetButton = document.querySelector("button.reset-dialog")
let timerId = null

// TODO: Modify CSS to handle different board sizes
let rows = 10
let cols = 10
let gameOver = false


let minesCount = 10
let flagsLeft = minesCount
minesLeftDisplay.innerText = flagsLeft

const directions = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1]
];

// TODO: move to separate file
let FLAG_SVG = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
        fill="currentColor" class="icon icon-tabler icons-tabler-filled icon-tabler-flag">
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path
            d="M4 5a1 1 0 0 1 .3 -.714a6 6 0 0 1 8.213 -.176l.351 .328a4 4 0 0 0 5.272 0l.249 -.227c.61 -.483 1.527 -.097 1.61 .676l.005 .113v9a1 1 0 0 1 -.3 .714a6 6 0 0 1 -8.213 .176l-.351 -.328a4 4 0 0 0 -5.136 -.114v6.552a1 1 0 0 1 -1.993 .117l-.007 -.117v-16z" />
    </svg>
`

let BOMB_SVG = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"
        class="icon icon-tabler icons-tabler-filled icon-tabler-bomb">
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path
            d="M14.499 3.996a2.2 2.2 0 0 1 1.556 .645l3.302 3.301a2.2 2.2 0 0 1 0 3.113l-.567 .567l.043 .192a8.5 8.5 0 0 1 -3.732 8.83l-.23 .144a8.5 8.5 0 1 1 -2.687 -15.623l.192 .042l.567 -.566a2.2 2.2 0 0 1 1.362 -.636zm-4.499 5.004a4 4 0 0 0 -4 4a1 1 0 0 0 2 0a2 2 0 0 1 2 -2a1 1 0 0 0 0 -2z" />
        <path
            d="M21 2a1 1 0 0 1 .117 1.993l-.117 .007h-1c0 .83 -.302 1.629 -.846 2.25l-.154 .163l-1.293 1.293a1 1 0 0 1 -1.497 -1.32l.083 -.094l1.293 -1.292c.232 -.232 .375 -.537 .407 -.86l.007 -.14a2 2 0 0 1 1.85 -1.995l.15 -.005h1z" />
    </svg>
`

// TODO: Handle game over - Check
// TODO: Handle win condition - Check
// TODO: Add 
// TODO: fix flag layout issue
// TODO: develop minesweeper flood reveal algorithm - Check
// TODO: Handle difficulty levels
// TODO: add timer handler and mines counter - Check
// TODO: add custom difficulty option

function resetGame () {   
    flagsLeft = minesCount
    minesLeftDisplay.innerText = flagsLeft

    gameOver = false
    clearTimeout(timerId)
    timerId = null
    timer.innerText = "00:00"
    boardElement.innerHTML = ""
    board = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => 0))

    revealedFields = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => false))

    populateMines(minesCount)
    calculateFieldValue()
    createBoard(rows, cols) 
    
}

function uptadeGridStyles (size, cellSize, fontSize, marginSize) {
    boardElement.style.setProperty('--grid-size', size)
    boardElement.style.setProperty('--cell-size', cellSize)
    boardElement.style.setProperty('--font-size', fontSize)
    boardElement.style.setProperty('--margin-size', marginSize)
}

resetBTN.addEventListener("click", () => {
    resetGame()
})

dialogueMainButton.addEventListener("click", () => {
    gameDialog.close()
})

dialogueResetButton.addEventListener("click", () => {
    resetGame()
    gameDialog.close()
})

difficuliesContainer.addEventListener("click", e => {
    let target = e.target

    if (target.tagName === "BUTTON") {
        // Handle button Styles
        let previousSelected = document.querySelector(".difficulty-selected")
        previousSelected.classList.remove("difficulty-selected")
        target.classList.add("difficulty-selected")

        difficultySelected = target
        let difficulty = target.dataset.difficulty
        console.log(difficulty);

        if (difficulty === "easy") {
            rows = 10
            cols = 10
            minesCount = 10
            resetGame()
            uptadeGridStyles(10, "2.4em", "1.2em", "0.2em")

        }

        if (difficulty === "medium") {
            rows = 16
            cols = 16
            minesCount = 35
            resetGame() 
            uptadeGridStyles(16, "1.6em", "1.15em", "0.1em")
        }
        
        if (difficulty === "hard") {
            rows = 24
            cols = 24
            minesCount = 99
            resetGame() 
            uptadeGridStyles(24, "1em", "1.2em", "0.05em")

        }

        // if (difficulty === "custom") {
        //     rows = 1
        //     cols = 1
        //     minesCount = 0
        //     resetGame() 
        // }
    }
})

gameDialog.addEventListener("contextmenu", e => {
    e.preventDefault()
})


let board = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0))

let revealedFields = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0))

function isValid (row, column) {
    return row >= 0 && row < rows && column >= 0 && column < cols
}

function showGameDialog () {
    let totalTime = document.querySelector(".total-time")
    let difficulty = document.querySelector(".difficulty-level")

    difficulty.innerText = difficultySelected.innerText
    totalTime.innerText = timer.innerText

    gameDialog.showModal()
}

function handleGameOver () {
    gameOver = true
    
    clearTimeout(timerId)

    for (let row = 0; row < board.length; row++) {
        for (let column = 0; column < board[row].length; column++) {
            if (board[row][column] === -1) revealCell(row, column)
        }
    }

}

function checkWinCondition () {

    // if all bombs are flagged
    // if all non-bomb cells are revealed 
    let hasWon = true

    for (let row = 0; row < board.length; row++) {
        for (let column = 0; column < board[row].length; column++) {
            if (board[row][column] === -1 && revealedFields[row][column]) {
                hasWon = false
            } else if (board[row][column] !== -1 && !revealedFields[row][column]) {
                hasWon = false
            } else if (board[row][column] === -1 && !document.querySelector(`button.row-${row}.column-${column}`).classList.contains("flagged")) {
                hasWon = false
            }
        }
    }

    return hasWon
}

function revealCell (row, column) {
    if (!isValid(row, column) || revealedFields[row][column]) return

    const field = document.querySelector(`button.row-${row}.column-${column}`)

    if (board[row][column] === -1) {
        field.innerHTML = BOMB_SVG
        field.classList.add("bomb")
    } else {
        field.innerText = board[row][column] > 0 ? board[row][column] : ""
    }

    field.classList.add("revealed")
}

boardElement.addEventListener("mousedown", e => {
    let target = e.target
    
    if (gameOver) { 
        return
    }
    
    if (target.classList.contains("flagged") || target.classList.contains("revealed")) return

    if (target.tagName === "BUTTON" && e.button === 0) {
        // aca estamos accediendo a solo un caracter
        let row = parseInt(target.classList[0].match(/\d/g).join(""))

        let field = parseInt(target.classList[1].match(/\d/g).join(""))
        let seconds = 0
        let minutes = 0
        // aca esta el problema
        console.log(row, field)

    // timer function
        if (!timerId) {
            timerId = setInterval(() => {
                seconds++
    
                if (seconds === 60) {
                    minutes++
                    seconds = 0
                }
    
                timer.innerText = `${minutes < 10 ? "0" + minutes : minutes}:${seconds < 10 ? "0" + seconds : seconds}`
            }, 1000);
        }

        let queue = []
        queue.push([row, field])

        while (queue.length > 0) {
            const [rowQ, colQ] = queue.shift()
            let actualField = board[rowQ][colQ]

            let targetedField = document.querySelector(`button.row-${rowQ}.column-${colQ}`)
            if (revealedFields[rowQ][colQ] || targetedField.classList.contains("flagged")) continue

            targetedField.classList.add("revealed", `mines-${actualField}`)
            // target.disabled = true // Add styles for disabled buttons
            

            if (actualField === -1) {
                targetedField.innerHTML = BOMB_SVG
                handleGameOver()
            } else {
                targetedField.innerText = actualField > 0 ? actualField : ""
            }
            revealedFields[rowQ][colQ] = true


            if (board[rowQ][colQ] > 0 || board[rowQ][colQ] === -1) continue

            for (const [dr, dc] of directions) {
                const newRow = rowQ + dr
                const newColumn = colQ + dc
                if (isValid(newRow, newColumn) && !revealedFields[newRow][newColumn] && board[newRow][newColumn] !== -1) {
                    queue.push([newRow, newColumn])
                }
            }
        }

        if (checkWinCondition() && !gameOver && flagsLeft === 0) {
            gameOver = true
            clearTimeout(timerId)
            showGameDialog()
        }
        
        // revealCell(row, field)
    }
})

boardElement.addEventListener("contextmenu", e => {
    e.preventDefault()
})

boardElement.addEventListener("mousedown", e => {
    let target = e.target

    // timer function
    let seconds = 0
    let minutes = 0
    
    if (!timerId) {
        timerId = setInterval(() => {
            seconds++

            if (seconds === 60) {
                minutes++
                seconds = 0
            }

            timer.innerText = `${minutes < 10 ? "0" + minutes : minutes}:${seconds < 10 ? "0" + seconds : seconds}`
        }, 1000);
    }

    if ((target.value === "") 
        && e.button === 2
        && !target.classList.contains("revealed")){


        if (target.classList.contains("flagged")) {
            target.innerHTML = ""
            target.classList.remove("flagged")
            flagsLeft++
        } else {
            if (flagsLeft === 0) return
            target.classList.add("flagged")
            target.innerHTML = FLAG_SVG
            flagsLeft--
        }

        if (checkWinCondition() && !gameOver && flagsLeft === 0) {
            gameOver = true
            clearTimeout(timerId)
            showGameDialog()
        }
        minesLeftDisplay.innerText = flagsLeft
    }
})

function populateMines (numMines = 10) {
    let minesCounter = 0

    while (minesCounter < numMines) {
        let randomRow = Math.floor(Math.random() * board.length)
        let randomField = Math.floor(Math.random() * board[0].length)

        if (board[randomRow][randomField] !== -1) {
            board[randomRow][randomField] = -1
            minesCounter++
        }
    }
    
}

populateMines(minesCount)

function calculateFieldValue () {
    for (let row = 0; row < board.length; row++) {
        for (let field = 0; field < board[row].length; field++) {
            
            if (board[row][field] === -1) continue

            let minesNear = 0

            for (let i = -1; i <= 1; i++) {
                if (!board[row + i]) continue

                for (let j = -1; j <= 1; j++) {
                    
                    if (board[row + i][field + j]
                        && board[row + i][field + j] === -1 ) {
                        minesNear++
                    }
                }
            }
            board[row][field] = [minesNear]
        }
    }
}

calculateFieldValue()

function createBoard (rows = 10, fields = 10) {

    for (let i = 0; i < rows; i++) {
        let row = document.createElement("div")

        for (let j = 0; j < fields; j++) {
            let field = document.createElement("button")
            field.classList.add(`row-${i}`, `column-${j}`)
            field.innerText = ""
            row.appendChild(field)
        }
        boardElement.appendChild(row)
    }
}

createBoard()

