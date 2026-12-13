// --- 1. DATOS DEL CRUCIGRAMA NAVIDEÑO DE PYTHON ---
const ROWS = 15;
const COLS = 14;

const wordsData = [
    {
        num: 1,
        word: "TURTLE",
        row: 0,
        col: 12,
        dir: "V",
        topic: "Turtle",
        clue: "Librería de Python que usa una tortuga para dibujar figuras en la pantalla."
    },
    {
        num: 2,
        word: "FORWARD",
        row: 2,
        col: 8,
        dir: "V",
        topic: "Turtle",
        clue: "Comando de Turtle que hace que la tortuga avance hacia adelante."
    },
    {
        num: 3,
        word: "SLEEP",
        row: 4,
        col: 2,
        dir: "V",
        topic: "Time",
        clue: "Función del módulo time que pausa el programa durante los segundos indicados."
    },
    {
        num: 4,
        word: "VARIABLE",
        row: 4,
        col: 6,
        dir: "H",
        topic: "Fundamentos",
        clue: "Espacio en memoria con nombre donde guardamos datos como números o textos."
    },
    {
        num: 5,
        word: "WHILE",
        row: 6,
        col: 0,
        dir: "V",
        topic: "Ciclos",
        clue: "Ciclo que repite un bloque de código mientras una condición sea verdadera."
    },
    {
        num: 6,
        word: "PYGAME",
        row: 6,
        col: 5,
        dir: "H",
        topic: "Pygame",
        clue: "Librería popular de Python creada para desarrollar videojuegos en 2D."
    },
    {
        num: 6,
        word: "PYTHON",
        row: 6,
        col: 5,
        dir: "V",
        topic: "Fundamentos",
        clue: "Lenguaje de programación con nombre de serpiente protagonista de este juego."
    },
    {
        num: 7,
        word: "IMPORT",
        row: 8,
        col: 0,
        dir: "H",
        topic: "Fundamentos",
        clue: "Palabra clave utilizada para traer módulos como random, time o turtle al código."
    },
    {
        num: 8,
        word: "PRINT",
        row: 10,
        col: 3,
        dir: "V",
        topic: "Fundamentos",
        clue: "Función básica de Python que muestra mensajes o resultados en la consola."
    },
    {
        num: 9,
        word: "FOR",
        row: 10,
        col: 7,
        dir: "V",
        topic: "Ciclos",
        clue: "Ciclo usado para recorrer secuencias o repetir acciones un número exacto de veces."
    },
    {
        num: 10,
        word: "RANDOM",
        row: 11,
        col: 3,
        dir: "H",
        topic: "Random",
        clue: "Módulo de Python que sirve para generar números o elecciones al azar."
    },
    {
        num: 11,
        word: "TIME",
        row: 14,
        col: 3,
        dir: "H",
        topic: "Time",
        clue: "Módulo de Python que permite medir el tiempo y controlar pausas."
    }
];

const gridEl = document.getElementById("crossword-grid");
const acrossListEl = document.getElementById("across-clues");
const downListEl = document.getElementById("down-clues");
const activeClueBanner = document.getElementById("active-clue-banner");
const checkBtn = document.getElementById("check-btn");
const hintBtn = document.getElementById("hint-btn");
const resetBtn = document.getElementById("reset-btn");
const winModal = document.getElementById("win-modal");
const playAgainBtn = document.getElementById("play-again-btn");

let cellMap = {};
let currentWord = null;
let currentCell = null;

// --- 2. CONSTRUCCIÓN DEL TABLERO Y PISTAS ---
function initCrossword() {
    gridEl.innerHTML = "";
    acrossListEl.innerHTML = "";
    downListEl.innerHTML = "";
    cellMap = {};
    winModal.classList.add("hidden");

    wordsData.forEach(item => {
        const dr = item.dir === "V" ? 1 : 0;
        const dc = item.dir === "H" ? 1 : 0;

        for (let i = 0; i < item.word.length; i++) {
            const r = item.row + dr * i;
            const c = item.col + dc * i;
            const key = `${r}-${c}`;

            if (!cellMap[key]) {
                cellMap[key] = {
                    row: r,
                    col: c,
                    letter: item.word[i],
                    number: i === 0 ? item.num : null,
                    words: []
                };
            } else if (i === 0 && !cellMap[key].number) {
                cellMap[key].number = item.num;
            }
            cellMap[key].words.push(item);
        }
    });

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const key = `${r}-${c}`;
            const data = cellMap[key];

            if (!data) {
                const empty = document.createElement("div");
                empty.className = "cell-empty";
                gridEl.appendChild(empty);
            } else {
                const box = document.createElement("div");
                box.className = "cell-box";

                if (data.number) {
                    const numSpan = document.createElement("span");
                    numSpan.className = "cell-number";
                    numSpan.textContent = data.number;
                    box.appendChild(numSpan);
                }

                const input = document.createElement("input");
                input.type = "text";
                input.maxLength = 1;
                input.className = "cell-input";
                input.dataset.row = r;
                input.dataset.col = c;
                input.setAttribute("aria-label", `Fila ${r + 1}, Columna ${c + 1}`);

                input.addEventListener("click", () => handleCellClick(data));
                input.addEventListener("keydown", (e) => handleKeyDown(e, data));
                input.addEventListener("input", (e) => handleInput(e, data));

                box.appendChild(input);
                gridEl.appendChild(box);

                data.box = box;
                data.input = input;
            }
        }
    }

    wordsData.forEach(item => {
        const li = document.createElement("li");
        li.className = "clue-item";
        li.id = `clue-${item.num}-${item.dir}`;
        li.innerHTML = `<span class="clue-badge">${item.num}</span> <strong>[${item.topic}]</strong> ${item.clue}`;
        li.addEventListener("click", () => selectWord(item));

        if (item.dir === "H") {
            acrossListEl.appendChild(li);
        } else {
            downListEl.appendChild(li);
        }
    });

    selectWord(wordsData[0]);
}

function selectWord(wordObj, focusCell = null) {
    currentWord = wordObj;

    Object.values(cellMap).forEach(cell => {
        cell.box.classList.remove("highlight-word", "active-cell");
    });
    document.querySelectorAll(".clue-item").forEach(el => el.classList.remove("active-clue"));

    const clueEl = document.getElementById(`clue-${wordObj.num}-${wordObj.dir}`);
    if (clueEl) {
        clueEl.classList.add("active-clue");
        clueEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    activeClueBanner.innerHTML = `<span>${wordObj.num} ${wordObj.dir === "H" ? "Horizontal" : "Vertical"} (${wordObj.topic}): ${wordObj.clue}</span>`;

    const dr = wordObj.dir === "V" ? 1 : 0;
    const dc = wordObj.dir === "H" ? 1 : 0;

    for (let i = 0; i < wordObj.word.length; i++) {
        const r = wordObj.row + dr * i;
        const c = wordObj.col + dc * i;
        const cell = cellMap[`${r}-${c}`];
        if (cell) cell.box.classList.add("highlight-word");
    }

    const targetCell = focusCell || cellMap[`${wordObj.row}-${wordObj.col}`];
    if (targetCell) {
        currentCell = targetCell;
        targetCell.box.classList.add("active-cell");
        targetCell.input.focus();
    }
}
// --- 3. NAVEGACIÓN, VALIDACIÓN Y BOTONES ---
function handleCellClick(cellData) {
    if (currentCell === cellData && cellData.words.length > 1) {
        const nextWord = cellData.words.find(w => w !== currentWord) || cellData.words[0];
        selectWord(nextWord, cellData);
    } else {
        const chosenWord = cellData.words.includes(currentWord) ? currentWord : cellData.words[0];
        selectWord(chosenWord, cellData);
    }
}

function handleInput(e, cellData) {
    const val = e.target.value.replace(/[^a-zA-ZñÑ]/g, "").toUpperCase();
    e.target.value = val.slice(-1);
    cellData.box.classList.remove("correct", "incorrect");

    updateSolvedClues();

    if (e.target.value && currentWord) {
        moveNext(cellData, 1);
    }
}

function handleKeyDown(e, cellData) {
    if (e.key === "Backspace") {
        cellData.box.classList.remove("correct", "incorrect");
        if (cellData.input.value === "") {
            e.preventDefault();
            moveNext(cellData, -1);
        } else {
            cellData.input.value = "";
            updateSolvedClues();
        }
    } else if (e.key === "ArrowRight") {
        e.preventDefault();
        moveByOffset(cellData.row, cellData.col, 0, 1);
    } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        moveByOffset(cellData.row, cellData.col, 0, -1);
    } else if (e.key === "ArrowDown") {
        e.preventDefault();
        moveByOffset(cellData.row, cellData.col, 1, 0);
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moveByOffset(cellData.row, cellData.col, -1, 0);
    }
}

function moveNext(cellData, step) {
    if (!currentWord) return;
    const dr = currentWord.dir === "V" ? 1 : 0;
    const dc = currentWord.dir === "H" ? 1 : 0;
    const nextR = cellData.row + dr * step;
    const nextC = cellData.col + dc * step;
    const nextCell = cellMap[`${nextR}-${nextC}`];

    if (nextCell && nextCell.words.includes(currentWord)) {
        selectWord(currentWord, nextCell);
    }
}

function moveByOffset(r, c, dr, dc) {
    const target = cellMap[`${r + dr}-${c + dc}`];
    if (target) {
        const preferredDir = dc !== 0 ? "H" : "V";
        const wordMatch = target.words.find(w => w.dir === preferredDir) || target.words[0];
        selectWord(wordMatch, target);
    }
}

function updateSolvedClues() {
    let allWordsSolved = true;

    wordsData.forEach(item => {
        const dr = item.dir === "V" ? 1 : 0;
        const dc = item.dir === "H" ? 1 : 0;
        let formed = "";

        for (let i = 0; i < item.word.length; i++) {
            const cell = cellMap[`${item.row + dr * i}-${item.col + dc * i}`];
            formed += cell.input.value.toUpperCase();
        }

        const clueEl = document.getElementById(`clue-${item.num}-${item.dir}`);
        if (formed === item.word) {
            clueEl.classList.add("solved-clue");
        } else {
            clueEl.classList.remove("solved-clue");
            allWordsSolved = false;
        }
    });

    if (allWordsSolved) {
        Object.values(cellMap).forEach(cell => cell.box.classList.add("correct"));
        setTimeout(() => winModal.classList.remove("hidden"), 450);
    }
}

checkBtn.addEventListener("click", () => {
    Object.values(cellMap).forEach(cell => {
        const val = cell.input.value.toUpperCase();
        cell.box.classList.remove("correct", "incorrect");
        if (val !== "") {
            if (val === cell.letter) {
                cell.box.classList.add("correct");
            } else {
                cell.box.classList.add("incorrect");
            }
        }
    });
});

hintBtn.addEventListener("click", () => {
    if (!currentCell) return;
    currentCell.input.value = currentCell.letter;
    currentCell.box.classList.remove("incorrect");
    currentCell.box.classList.add("correct");
    updateSolvedClues();
    moveNext(currentCell, 1);
});

resetBtn.addEventListener("click", initCrossword);
playAgainBtn.addEventListener("click", initCrossword);

// --- 4. EFECTO DE NIEVE CAYENDO ---
const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");

let width, height;
let snowflakes = [];

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createSnowflakes() {
    const count = 100;
    snowflakes = [];
    for (let i = 0; i < count; i++) {
        snowflakes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 3.5 + 1.5,
            speedY: Math.random() * 1.4 + 0.5,
            speedX: Math.random() * 0.7 - 0.35,
            opacity: Math.random() * 0.7 + 0.3
        });
    }
}

function drawSnowflakes() {
    ctx.clearRect(0, 0, width, height);
    snowflakes.forEach(flake => {
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        ctx.fill();

        flake.y += flake.speedY;
        flake.x += flake.speedX;

        if (flake.y > height) {
            flake.y = -5;
            flake.x = Math.random() * width;
        }
        if (flake.x > width) flake.x = 0;
        if (flake.x < 0) flake.x = width;
    });
    requestAnimationFrame(drawSnowflakes);
}

createSnowflakes();
drawSnowflakes();
initCrossword();
