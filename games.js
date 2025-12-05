// Game state
let gameState = {
    score: 0,
    level: 1,
    timer: null,
    timeLeft: 60,
    currentGame: null
};

// Game generators
function generateGameWorksheet(topic) {
    currentAnswers = {};
    checkAnswersBtn.style.display = 'none';
    printBtn.style.display = 'none';
    newWorksheetBtn.style.display = 'none';
    
    const gameNames = {
        'math-race': '🏁 Math Race',
        'word-scramble': '🔀 Word Scramble',
        'memory-match': '🧠 Memory Match',
        'number-guess': '🎯 Number Guess',
        'spelling-bee': '🐝 Spelling Bee',
        'pattern-puzzle': '🧩 Pattern Puzzle'
    };
    
    worksheetTitle.textContent = gameNames[topic] || topic;
    gameState.currentGame = topic;
    
    let html = '';
    switch(topic) {
        case 'math-race':
            html = generateMathRace();
            break;
        case 'word-scramble':
            html = generateWordScramble();
            break;
        case 'memory-match':
            html = generateMemoryMatch();
            break;
        case 'number-guess':
            html = generateNumberGuess();
            break;
        case 'spelling-bee':
            html = generateSpellingBee();
            break;
        case 'pattern-puzzle':
            html = generatePatternPuzzle();
            break;
    }
    
    worksheetContent.innerHTML = html;
}

// Math Race Game
function generateMathRace() {
    gameState.score = 0;
    gameState.timeLeft = 60;
    gameState.questionsAnswered = 0;
    
    let html = `
        <div class="game-container">
            <div class="game-header">
                <h3>Answer as many as you can in 60 seconds!</h3>
                <div class="game-stats">
                    <div class="stat-item">
                        <span class="stat-label">Score</span>
                        <span class="stat-value" id="race-score">0</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Time</span>
                        <span class="stat-value" id="race-timer">60</span>
                    </div>
                </div>
            </div>
            <div class="math-problem" id="math-problem"></div>
            <div class="answer-options" id="answer-options"></div>
        </div>
    `;
    
    setTimeout(() => {
        startMathRace();
    }, 100);
    
    return html;
}

function startMathRace() {
    showNextMathProblem();
    
    gameState.timer = setInterval(() => {
        gameState.timeLeft--;
        const timerEl = document.getElementById('race-timer');
        if (timerEl) {
            timerEl.textContent = gameState.timeLeft;
            if (gameState.timeLeft <= 10) {
                timerEl.classList.add('timer-warning');
            }
        }
        
        if (gameState.timeLeft <= 0) {
            endMathRace();
        }
    }, 1000);
}

function showNextMathProblem() {
    const num1 = Math.floor(Math.random() * 12) + 1;
    const num2 = Math.floor(Math.random() * 12) + 1;
    const operations = ['+', '-', '×'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    let answer;
    switch(operation) {
        case '+': answer = num1 + num2; break;
        case '-': answer = Math.abs(num1 - num2); break;
        case '×': answer = num1 * num2; break;
    }
    
    const problemEl = document.getElementById('math-problem');
    if (problemEl) {
        problemEl.textContent = `${num1} ${operation} ${num2} = ?`;
    }
    
    // Generate options
    const options = [answer];
    while (options.length < 4) {
        const wrong = answer + Math.floor(Math.random() * 20) - 10;
        if (wrong > 0 && !options.includes(wrong)) {
            options.push(wrong);
        }
    }
    
    // Shuffle options
    options.sort(() => Math.random() - 0.5);
    
    const optionsEl = document.getElementById('answer-options');
    if (optionsEl) {
        optionsEl.innerHTML = options.map(opt => 
            `<button class="option-btn" onclick="checkMathAnswer(${opt}, ${answer})">${opt}</button>`
        ).join('');
    }
}

function checkMathAnswer(selected, correct) {
    if (selected === correct) {
        gameState.score++;
        gameState.questionsAnswered++;
        document.getElementById('race-score').textContent = gameState.score;
        showNextMathProblem();
    } else {
        gameState.questionsAnswered++;
        showNextMathProblem();
    }
}

function endMathRace() {
    clearInterval(gameState.timer);
    const percentage = gameState.questionsAnswered > 0 
        ? Math.round((gameState.score / gameState.questionsAnswered) * 100) 
        : 0;
    
    let resultClass = 'try-again';
    let emoji = '💪';
    let message = 'Keep practicing!';
    
    if (percentage >= 90) {
        resultClass = 'excellent';
        emoji = '🎉';
        message = 'Amazing! You\'re a math superstar!';
    } else if (percentage >= 70) {
        resultClass = 'good';
        emoji = '⭐';
        message = 'Great job! You\'re doing awesome!';
    }
    
    worksheetContent.innerHTML = `
        <div class="game-result ${resultClass}">
            <div class="result-emoji">${emoji}</div>
            <div class="result-message">${message}</div>
            <div class="result-score">
                You answered ${gameState.score} out of ${gameState.questionsAnswered} correctly!<br>
                Accuracy: ${percentage}%
            </div>
            <div class="game-actions">
                <button class="game-btn primary" onclick="generateWorksheet('math-race')">Play Again</button>
                <button class="game-btn secondary" onclick="backBtn.click()">Back to Games</button>
            </div>
        </div>
    `;
}

// Word Scramble Game
function generateWordScramble() {
    const words = [
        { word: 'elephant', hint: 'A large animal with a trunk' },
        { word: 'butterfly', hint: 'A colorful flying insect' },
        { word: 'mountain', hint: 'A very tall landform' },
        { word: 'rainbow', hint: 'Colorful arc in the sky' },
        { word: 'treasure', hint: 'Valuable hidden items' },
        { word: 'adventure', hint: 'An exciting journey' },
        { word: 'chocolate', hint: 'A sweet brown treat' },
        { word: 'dinosaur', hint: 'Ancient giant reptile' }
    ];
    
    const selected = words[Math.floor(Math.random() * words.length)];
    const scrambled = selected.word.split('').sort(() => Math.random() - 0.5).join('');
    
    gameState.currentAnswer = selected.word;
    gameState.attempts = 0;
    
    return `
        <div class="game-container">
            <div class="game-header">
                <h3>Unscramble the word!</h3>
                <div class="game-stats">
                    <div class="stat-item">
                        <span class="stat-label">Attempts</span>
                        <span class="stat-value" id="scramble-attempts">0</span>
                    </div>
                </div>
            </div>
            <div class="hint-text">💡 Hint: ${selected.hint}</div>
            <div class="scrambled-word">${scrambled.toUpperCase()}</div>
            <input type="text" class="word-input" id="scramble-input" placeholder="Type your answer">
            <div class="game-actions">
                <button class="game-btn primary" onclick="checkScramble()">Check Answer</button>
                <button class="game-btn secondary" onclick="generateWorksheet('word-scramble')">New Word</button>
            </div>
            <div id="scramble-feedback" class="guess-feedback"></div>
        </div>
    `;
}

function checkScramble() {
    const input = document.getElementById('scramble-input');
    const feedback = document.getElementById('scramble-feedback');
    const attemptsEl = document.getElementById('scramble-attempts');
    
    gameState.attempts++;
    attemptsEl.textContent = gameState.attempts;
    
    if (input.value.toLowerCase() === gameState.currentAnswer) {
        feedback.textContent = '🎉 Correct! Great job!';
        feedback.style.color = '#43e97b';
        setTimeout(() => {
            generateWorksheet('word-scramble');
        }, 2000);
    } else {
        feedback.textContent = '❌ Not quite! Try again!';
        feedback.style.color = '#f5576c';
        input.value = '';
    }
}

// Memory Match Game
function generateMemoryMatch() {
    const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
    const cards = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    
    gameState.flipped = [];
    gameState.matched = [];
    gameState.moves = 0;
    
    return `
        <div class="game-container">
            <div class="game-header">
                <h3>Find all the matching pairs!</h3>
                <div class="game-stats">
                    <div class="stat-item">
                        <span class="stat-label">Moves</span>
                        <span class="stat-value" id="memory-moves">0</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Pairs</span>
                        <span class="stat-value" id="memory-pairs">0/8</span>
                    </div>
                </div>
            </div>
            <div class="memory-grid">
                ${cards.map((emoji, i) => `
                    <div class="memory-card" data-index="${i}" data-emoji="${emoji}" onclick="flipCard(${i})">
                        <span class="card-back">?</span>
                        <span class="card-front">${emoji}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function flipCard(index) {
    if (gameState.flipped.length >= 2) return;
    
    const card = document.querySelector(`[data-index="${index}"]`);
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
    
    card.classList.add('flipped');
    gameState.flipped.push({ index, emoji: card.dataset.emoji, element: card });
    
    if (gameState.flipped.length === 2) {
        gameState.moves++;
        document.getElementById('memory-moves').textContent = gameState.moves;
        
        setTimeout(() => {
            checkMemoryMatch();
        }, 500);
    }
}

function checkMemoryMatch() {
    const [card1, card2] = gameState.flipped;
    
    if (card1.emoji === card2.emoji) {
        card1.element.classList.add('matched');
        card2.element.classList.add('matched');
        gameState.matched.push(card1.emoji);
        
        document.getElementById('memory-pairs').textContent = `${gameState.matched.length}/8`;
        
        if (gameState.matched.length === 8) {
            setTimeout(() => {
                endMemoryGame();
            }, 500);
        }
    } else {
        card1.element.classList.remove('flipped');
        card2.element.classList.remove('flipped');
    }
    
    gameState.flipped = [];
}

function endMemoryGame() {
    let message = 'Great job!';
    let emoji = '⭐';
    
    if (gameState.moves <= 12) {
        message = 'Perfect! Amazing memory!';
        emoji = '🎉';
    } else if (gameState.moves <= 20) {
        message = 'Excellent work!';
        emoji = '⭐';
    }
    
    worksheetContent.innerHTML = `
        <div class="game-result excellent">
            <div class="result-emoji">${emoji}</div>
            <div class="result-message">${message}</div>
            <div class="result-score">You completed it in ${gameState.moves} moves!</div>
            <div class="game-actions">
                <button class="game-btn primary" onclick="generateWorksheet('memory-match')">Play Again</button>
                <button class="game-btn secondary" onclick="backBtn.click()">Back to Games</button>
            </div>
        </div>
    `;
}

// Number Guess Game
function generateNumberGuess() {
    gameState.targetNumber = Math.floor(Math.random() * 100) + 1;
    gameState.guesses = [];
    
    return `
        <div class="game-container">
            <div class="game-header">
                <h3>I'm thinking of a number between 1 and 100!</h3>
                <div class="game-stats">
                    <div class="stat-item">
                        <span class="stat-label">Guesses</span>
                        <span class="stat-value" id="guess-count">0</span>
                    </div>
                </div>
            </div>
            <div class="guess-input-container">
                <input type="number" class="guess-input" id="guess-input" min="1" max="100" placeholder="?">
                <button class="guess-btn" onclick="makeGuess()">Guess!</button>
            </div>
            <div class="guess-feedback" id="guess-feedback"></div>
            <div class="guess-history" id="guess-history"></div>
        </div>
    `;
}

function makeGuess() {
    const input = document.getElementById('guess-input');
    const guess = parseInt(input.value);
    
    if (!guess || guess < 1 || guess > 100) {
        document.getElementById('guess-feedback').textContent = 'Please enter a number between 1 and 100!';
        return;
    }
    
    gameState.guesses.push(guess);
    document.getElementById('guess-count').textContent = gameState.guesses.length;
    
    const feedback = document.getElementById('guess-feedback');
    const history = document.getElementById('guess-history');
    
    if (guess === gameState.targetNumber) {
        feedback.textContent = `🎉 Correct! You found it in ${gameState.guesses.length} guesses!`;
        feedback.style.color = '#43e97b';
        
        setTimeout(() => {
            endNumberGuess();
        }, 2000);
    } else if (guess < gameState.targetNumber) {
        feedback.textContent = '📈 Too low! Try a higher number!';
        feedback.style.color = '#4facfe';
    } else {
        feedback.textContent = '📉 Too high! Try a lower number!';
        feedback.style.color = '#f5576c';
    }
    
    history.innerHTML = gameState.guesses.map(g => 
        `<span class="guess-item">${g}</span>`
    ).join('');
    
    input.value = '';
}

function endNumberGuess() {
    let message = 'Great job!';
    let resultClass = 'good';
    
    if (gameState.guesses.length <= 5) {
        message = 'Amazing! You\'re a number genius!';
        resultClass = 'excellent';
    } else if (gameState.guesses.length <= 10) {
        message = 'Excellent guessing!';
        resultClass = 'good';
    }
    
    worksheetContent.innerHTML = `
        <div class="game-result ${resultClass}">
            <div class="result-emoji">🎯</div>
            <div class="result-message">${message}</div>
            <div class="result-score">
                The number was ${gameState.targetNumber}<br>
                You found it in ${gameState.guesses.length} guesses!
            </div>
            <div class="game-actions">
                <button class="game-btn primary" onclick="generateWorksheet('number-guess')">Play Again</button>
                <button class="game-btn secondary" onclick="backBtn.click()">Back to Games</button>
            </div>
        </div>
    `;
}

// Spelling Bee Game
function generateSpellingBee() {
    const words = [
        { word: 'beautiful', hint: 'very pretty' },
        { word: 'necessary', hint: 'needed' },
        { word: 'separate', hint: 'divide' },
        { word: 'definitely', hint: 'for sure' },
        { word: 'environment', hint: 'nature around us' },
        { word: 'rhythm', hint: 'musical beat' },
        { word: 'conscience', hint: 'inner voice' },
        { word: 'accommodate', hint: 'make room for' }
    ];
    
    const selected = words[Math.floor(Math.random() * words.length)];
    gameState.currentAnswer = selected.word;
    gameState.attempts = 0;
    
    return `
        <div class="game-container">
            <div class="game-header">
                <h3>Listen and spell the word!</h3>
                <div class="game-stats">
                    <div class="stat-item">
                        <span class="stat-label">Attempts</span>
                        <span class="stat-value" id="spelling-attempts">0</span>
                    </div>
                </div>
            </div>
            <div class="spelling-word-display">
                <button class="play-sound-btn" onclick="playWord()">🔊 Play Word</button>
            </div>
            <div class="hint-text">💡 Hint: ${selected.hint}</div>
            <input type="text" class="spelling-input" id="spelling-input" placeholder="Type the word">
            <div class="game-actions">
                <button class="game-btn primary" onclick="checkSpelling()">Check Spelling</button>
                <button class="game-btn secondary" onclick="generateWorksheet('spelling-bee')">New Word</button>
            </div>
            <div id="spelling-feedback" class="guess-feedback"></div>
        </div>
    `;
}

function playWord() {
    const word = gameState.currentAnswer;
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.rate = 0.7;
    speechSynthesis.speak(utterance);
}

function checkSpelling() {
    const input = document.getElementById('spelling-input');
    const feedback = document.getElementById('spelling-feedback');
    const attemptsEl = document.getElementById('spelling-attempts');
    
    gameState.attempts++;
    attemptsEl.textContent = gameState.attempts;
    
    if (input.value.toLowerCase() === gameState.currentAnswer) {
        feedback.textContent = '🎉 Perfect spelling!';
        feedback.style.color = '#43e97b';
        setTimeout(() => {
            generateWorksheet('spelling-bee');
        }, 2000);
    } else {
        feedback.textContent = '❌ Not quite! Listen again and try!';
        feedback.style.color = '#f5576c';
        input.value = '';
    }
}

// Pattern Puzzle Game
function generatePatternPuzzle() {
    const patterns = [
        { sequence: [2, 4, 6, 8], answer: 10, rule: 'add 2' },
        { sequence: [5, 10, 15, 20], answer: 25, rule: 'add 5' },
        { sequence: [1, 3, 5, 7], answer: 9, rule: 'add 2' },
        { sequence: [10, 20, 30, 40], answer: 50, rule: 'add 10' },
        { sequence: [3, 6, 9, 12], answer: 15, rule: 'add 3' }
    ];
    
    const selected = patterns[Math.floor(Math.random() * patterns.length)];
    gameState.currentAnswer = selected.answer;
    
    // Generate wrong options
    const options = [selected.answer];
    while (options.length < 4) {
        const wrong = selected.answer + Math.floor(Math.random() * 20) - 10;
        if (wrong > 0 && !options.includes(wrong)) {
            options.push(wrong);
        }
    }
    options.sort(() => Math.random() - 0.5);
    
    return `
        <div class="game-container">
            <div class="game-header">
                <h3>What number comes next?</h3>
            </div>
            <div class="pattern-display">
                ${selected.sequence.map(num => 
                    `<div class="pattern-item">${num}</div>`
                ).join('')}
                <div class="pattern-item empty">?</div>
            </div>
            <div class="pattern-options">
                ${options.map(opt => 
                    `<button class="pattern-option-btn" onclick="checkPattern(${opt})">${opt}</button>`
                ).join('')}
            </div>
            <div id="pattern-feedback" class="guess-feedback"></div>
        </div>
    `;
}

function checkPattern(selected) {
    const feedback = document.getElementById('pattern-feedback');
    
    if (selected === gameState.currentAnswer) {
        feedback.textContent = '🎉 Correct! You found the pattern!';
        feedback.style.color = '#43e97b';
        setTimeout(() => {
            generateWorksheet('pattern-puzzle');
        }, 2000);
    } else {
        feedback.textContent = '❌ Not quite! Look at the pattern again!';
        feedback.style.color = '#f5576c';
    }
}

// Make functions globally available
window.generateGameWorksheet = generateGameWorksheet;
window.checkMathAnswer = checkMathAnswer;
window.checkScramble = checkScramble;
window.flipCard = flipCard;
window.makeGuess = makeGuess;
window.playWord = playWord;
window.checkSpelling = checkSpelling;
window.checkPattern = checkPattern;
