// State management
let currentSubject = 'math';
let currentTopic = '';
let currentDifficulty = 'medium';
let currentAnswers = {};
let currentStudent = null;
let currentWorksheetId = null;
let worksheetStartTime = null;
const API_URL = 'http://localhost:3005/api';

// Difficulty levels for each topic
const topicDifficulties = {
    'multiplication': [
        { level: 'easy', name: '1-Digit × 1-Digit', icon: '⭐', desc: 'Basic times tables (1-10)' },
        { level: 'medium', name: '2-Digit × 1-Digit', icon: '⭐⭐', desc: 'Two-digit multiplication' },
        { level: 'hard', name: '2-Digit × 2-Digit', icon: '⭐⭐⭐', desc: 'Advanced multiplication' },
        { level: 'expert', name: '3-Digit × 2-Digit', icon: '🏆', desc: 'Expert level!' }
    ],
    'division': [
        { level: 'easy', name: 'Simple Division', icon: '⭐', desc: 'Basic division (÷ 1-10)' },
        { level: 'medium', name: '2-Digit ÷ 1-Digit', icon: '⭐⭐', desc: 'Two-digit division' },
        { level: 'hard', name: '3-Digit ÷ 1-Digit', icon: '⭐⭐⭐', desc: 'Three-digit division' },
        { level: 'expert', name: '3-Digit ÷ 2-Digit', icon: '🏆', desc: 'Expert division!' }
    ],
    'fractions': [
        { level: 'easy', name: 'Basic Fractions', icon: '⭐', desc: 'Simple halves & quarters' },
        { level: 'medium', name: 'Adding Fractions', icon: '⭐⭐', desc: 'Same denominators' },
        { level: 'hard', name: 'Mixed Operations', icon: '⭐⭐⭐', desc: 'Add, subtract, multiply' },
        { level: 'expert', name: 'Complex Fractions', icon: '🏆', desc: 'Different denominators' }
    ],
    'decimals': [
        { level: 'easy', name: 'Tenths', icon: '⭐', desc: 'One decimal place' },
        { level: 'medium', name: 'Hundredths', icon: '⭐⭐', desc: 'Two decimal places' },
        { level: 'hard', name: 'Mixed Decimals', icon: '⭐⭐⭐', desc: 'Various operations' },
        { level: 'expert', name: 'Decimal Division', icon: '🏆', desc: 'Advanced decimals' }
    ],
    'word-problems': [
        { level: 'easy', name: 'One-Step Problems', icon: '⭐', desc: 'Single operation' },
        { level: 'medium', name: 'Two-Step Problems', icon: '⭐⭐', desc: 'Multiple operations' },
        { level: 'hard', name: 'Multi-Step Problems', icon: '⭐⭐⭐', desc: 'Complex scenarios' },
        { level: 'expert', name: 'Challenge Problems', icon: '🏆', desc: 'Critical thinking!' }
    ],
    'geometry': [
        { level: 'easy', name: 'Basic Shapes', icon: '⭐', desc: 'Identify shapes' },
        { level: 'medium', name: 'Perimeter', icon: '⭐⭐', desc: 'Calculate perimeter' },
        { level: 'hard', name: 'Area', icon: '⭐⭐⭐', desc: 'Calculate area' },
        { level: 'expert', name: 'Volume', icon: '🏆', desc: '3D shapes!' }
    ],
    'comprehension': [
        { level: 'easy', name: 'Short Passages', icon: '⭐', desc: '50-100 words' },
        { level: 'medium', name: 'Medium Passages', icon: '⭐⭐', desc: '100-200 words' },
        { level: 'hard', name: 'Long Passages', icon: '⭐⭐⭐', desc: '200+ words' },
        { level: 'expert', name: 'Complex Texts', icon: '🏆', desc: 'Advanced reading!' }
    ],
    'vocabulary': [
        { level: 'easy', name: 'Grade 3 Words', icon: '⭐', desc: 'Common words' },
        { level: 'medium', name: 'Grade 4 Words', icon: '⭐⭐', desc: 'Intermediate words' },
        { level: 'hard', name: 'Grade 5 Words', icon: '⭐⭐⭐', desc: 'Advanced words' },
        { level: 'expert', name: 'Challenge Words', icon: '🏆', desc: 'College prep!' }
    ],
    'grammar': [
        { level: 'easy', name: 'Basic Grammar', icon: '⭐', desc: 'Nouns & verbs' },
        { level: 'medium', name: 'Sentence Structure', icon: '⭐⭐', desc: 'Complex sentences' },
        { level: 'hard', name: 'Punctuation', icon: '⭐⭐⭐', desc: 'Advanced punctuation' },
        { level: 'expert', name: 'Advanced Grammar', icon: '🏆', desc: 'Master level!' }
    ],
    'spelling': [
        { level: 'easy', name: 'Grade 3 Spelling', icon: '⭐', desc: '3-5 letter words' },
        { level: 'medium', name: 'Grade 4 Spelling', icon: '⭐⭐', desc: '6-8 letter words' },
        { level: 'hard', name: 'Grade 5 Spelling', icon: '⭐⭐⭐', desc: '9+ letter words' },
        { level: 'expert', name: 'Challenge Words', icon: '🏆', desc: 'Spelling bee words!' }
    ]
};

// DOM elements
const subjectButtons = document.querySelectorAll('.subject-btn');
const sections = document.querySelectorAll('.section');
const topicCards = document.querySelectorAll('.topic-card');
const difficultyView = document.getElementById('difficulty-view');
const difficultyTitle = document.getElementById('difficulty-title');
const difficultyOptions = document.getElementById('difficulty-options');
const difficultyBackBtn = document.getElementById('difficulty-back-btn');
const worksheetView = document.getElementById('worksheet-view');
const worksheetTitle = document.getElementById('worksheet-title');
const worksheetContent = document.getElementById('worksheet-content');
const backBtn = document.getElementById('back-btn');
const printBtn = document.getElementById('print-btn');
const checkAnswersBtn = document.getElementById('check-answers');
const newWorksheetBtn = document.getElementById('new-worksheet');

// Subject switching
subjectButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        subjectButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        currentSubject = btn.dataset.subject;
        sections.forEach(s => s.classList.remove('active'));
        document.getElementById(`${currentSubject}-section`).classList.add('active');
    });
});

// Topic selection
topicCards.forEach(card => {
    card.addEventListener('click', () => {
        currentTopic = card.dataset.topic;
        
        // Check if topic has difficulty levels
        if (topicDifficulties[currentTopic] && currentSubject !== 'games') {
            showDifficultySelection();
        } else {
            showWorksheet();
        }
    });
});

// Navigation
difficultyBackBtn.addEventListener('click', () => {
    difficultyView.classList.add('hidden');
    document.getElementById(`${currentSubject}-section`).classList.remove('hidden');
});

backBtn.addEventListener('click', () => {
    worksheetView.classList.add('hidden');
    
    // Go back to difficulty selection if topic has levels
    if (topicDifficulties[currentTopic] && currentSubject !== 'games') {
        showDifficultySelection();
    } else {
        document.getElementById(`${currentSubject}-section`).classList.remove('hidden');
    }
});

printBtn.addEventListener('click', () => {
    window.print();
});

checkAnswersBtn.addEventListener('click', checkAnswers);
newWorksheetBtn.addEventListener('click', () => {
    generateWorksheet(currentTopic, currentDifficulty);
});

// Show difficulty selection
function showDifficultySelection() {
    sections.forEach(s => s.classList.add('hidden'));
    worksheetView.classList.add('hidden');
    difficultyView.classList.remove('hidden');
    
    const topicNames = {
        'multiplication': '✖️ Multiplication',
        'division': '➗ Division',
        'fractions': '🍕 Fractions',
        'word-problems': '💭 Word Problems',
        'geometry': '📐 Geometry',
        'decimals': '🔢 Decimals',
        'comprehension': '📖 Reading Comprehension',
        'vocabulary': '📝 Vocabulary',
        'grammar': '✏️ Grammar',
        'spelling': '🔤 Spelling'
    };
    
    difficultyTitle.textContent = topicNames[currentTopic] || currentTopic;
    
    const difficulties = topicDifficulties[currentTopic];
    difficultyOptions.innerHTML = difficulties.map(diff => `
        <div class="topic-card" onclick="selectDifficulty('${diff.level}')">
            <div class="topic-icon">${diff.icon}</div>
            <h3>${diff.name}</h3>
            <p>${diff.desc}</p>
        </div>
    `).join('');
}

// Select difficulty and show worksheet
function selectDifficulty(level) {
    currentDifficulty = level;
    showWorksheet();
}

// Show worksheet
function showWorksheet() {
    sections.forEach(s => s.classList.add('hidden'));
    difficultyView.classList.add('hidden');
    worksheetView.classList.remove('hidden');
    generateWorksheet(currentTopic, currentDifficulty);
}

// Make selectDifficulty globally available
window.selectDifficulty = selectDifficulty;

// Generate worksheet based on topic
function generateWorksheet(topic, difficulty = 'medium') {
    currentAnswers = {};
    checkAnswersBtn.style.display = 'inline-block';
    printBtn.style.display = 'inline-block';
    newWorksheetBtn.style.display = 'inline-block';
    
    const topicNames = {
        'multiplication': '✖️ Multiplication Practice',
        'division': '➗ Division Practice',
        'fractions': '🍕 Fractions Fun',
        'word-problems': '💭 Word Problems',
        'geometry': '📐 Geometry',
        'decimals': '🔢 Decimals',
        'comprehension': '📖 Reading Comprehension',
        'vocabulary': '📝 Vocabulary Builder',
        'grammar': '✏️ Grammar Practice',
        'writing': '📄 Creative Writing',
        'poetry': '🎭 Poetry Fun',
        'spelling': '🔤 Spelling Challenge'
    };
    
    // Add difficulty level to title if applicable
    let title = topicNames[topic] || topic;
    if (topicDifficulties[topic]) {
        const diffInfo = topicDifficulties[topic].find(d => d.level === difficulty);
        if (diffInfo) {
            title += ` - ${diffInfo.name}`;
        }
    }
    worksheetTitle.textContent = title;
    
    // Check if it's a game
    if (currentSubject === 'games') {
        generateGameWorksheet(topic);
        return;
    }
    
    // Generate based on topic
    if (currentSubject === 'math') {
        generateMathWorksheet(topic, difficulty);
    } else {
        generateReadingWorksheet(topic, difficulty);
    }
    
    // Save worksheet to database
    const questions = Object.keys(currentAnswers).map(key => ({
        id: key,
        answer: currentAnswers[key]
    }));
    saveWorksheet(currentSubject, topic, questions, currentAnswers);
}

// Math worksheet generators
function generateMathWorksheet(topic, difficulty) {
    let html = '';
    
    switch(topic) {
        case 'multiplication':
            html = generateMultiplication(difficulty);
            break;
        case 'division':
            html = generateDivision(difficulty);
            break;
        case 'fractions':
            html = generateFractions(difficulty);
            break;
        case 'word-problems':
            html = generateWordProblems(difficulty);
            break;
        case 'geometry':
            html = generateGeometry(difficulty);
            break;
        case 'decimals':
            html = generateDecimals(difficulty);
            break;
    }
    
    worksheetContent.innerHTML = html;
}

function generateMultiplication(difficulty = 'medium') {
    let html = '<div class="instructions">Solve these multiplication problems! 🌟</div>';
    
    for (let i = 1; i <= 10; i++) {
        let num1, num2;
        
        switch(difficulty) {
            case 'easy':
                // 1-digit × 1-digit (1-10)
                num1 = Math.floor(Math.random() * 10) + 1;
                num2 = Math.floor(Math.random() * 10) + 1;
                break;
            case 'medium':
                // 2-digit × 1-digit
                num1 = Math.floor(Math.random() * 90) + 10;
                num2 = Math.floor(Math.random() * 9) + 1;
                break;
            case 'hard':
                // 2-digit × 2-digit
                num1 = Math.floor(Math.random() * 90) + 10;
                num2 = Math.floor(Math.random() * 90) + 10;
                break;
            case 'expert':
                // 3-digit × 2-digit
                num1 = Math.floor(Math.random() * 900) + 100;
                num2 = Math.floor(Math.random() * 90) + 10;
                break;
        }
        
        const answer = num1 * num2;
        currentAnswers[`q${i}`] = answer;
        
        html += `
            <div class="question">
                <div class="question-number">Question ${i}</div>
                <div class="question-text">${num1} × ${num2} = ?</div>
                <input type="number" class="answer-input" data-question="q${i}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i}"></div>
            </div>
        `;
    }
    
    return html;
}

function generateDivision(difficulty = 'medium') {
    let html = '<div class="instructions">Solve these division problems! 🎯</div>';
    
    for (let i = 1; i <= 10; i++) {
        let divisor, quotient, dividend;
        
        switch(difficulty) {
            case 'easy':
                // Simple division (÷ 1-10)
                divisor = Math.floor(Math.random() * 9) + 2;
                quotient = Math.floor(Math.random() * 10) + 1;
                dividend = divisor * quotient;
                break;
            case 'medium':
                // 2-digit ÷ 1-digit
                divisor = Math.floor(Math.random() * 9) + 2;
                quotient = Math.floor(Math.random() * 10) + 10;
                dividend = divisor * quotient;
                break;
            case 'hard':
                // 3-digit ÷ 1-digit
                divisor = Math.floor(Math.random() * 9) + 2;
                quotient = Math.floor(Math.random() * 90) + 10;
                dividend = divisor * quotient;
                break;
            case 'expert':
                // 3-digit ÷ 2-digit
                divisor = Math.floor(Math.random() * 90) + 10;
                quotient = Math.floor(Math.random() * 9) + 1;
                dividend = divisor * quotient;
                break;
        }
        
        currentAnswers[`q${i}`] = quotient;
        
        html += `
            <div class="question">
                <div class="question-number">Question ${i}</div>
                <div class="question-text">${dividend} ÷ ${divisor} = ?</div>
                <input type="number" class="answer-input" data-question="q${i}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i}"></div>
            </div>
        `;
    }
    
    return html;
}

function generateFractions(difficulty = 'medium') {
    let html = '<div class="instructions">Work with these fractions! 🍰</div>';
    
    let problems = [];
    
    switch(difficulty) {
        case 'easy':
            problems = [
                { q: 'What is 1/2 of 8?', a: '4' },
                { q: 'What is 1/4 of 12?', a: '3' },
                { q: 'Which is larger: 1/2 or 1/4?', a: '1/2' },
                { q: 'What is 1/3 of 9?', a: '3' },
                { q: 'What is 1/2 of 10?', a: '5' },
                { q: 'Which is smaller: 1/3 or 1/2?', a: '1/3' },
                { q: 'What is 1/4 of 8?', a: '2' },
                { q: 'What is 1/2 of 6?', a: '3' }
            ];
            break;
        case 'medium':
            problems = [
                { q: 'What is 1/2 + 1/4?', a: '3/4' },
                { q: 'What is 2/3 + 1/3?', a: '1' },
                { q: 'What is 3/4 - 1/4?', a: '1/2' },
                { q: 'What is 2/5 + 2/5?', a: '4/5' },
                { q: 'What is 5/6 - 1/6?', a: '2/3' },
                { q: 'What is 1/3 + 1/3?', a: '2/3' },
                { q: 'What is 3/5 - 1/5?', a: '2/5' },
                { q: 'What is 4/7 + 2/7?', a: '6/7' }
            ];
            break;
        case 'hard':
            problems = [
                { q: 'What is 1/2 + 1/3?', a: '5/6' },
                { q: 'What is 2/3 - 1/4?', a: '5/12' },
                { q: 'What is 1/2 × 2/3?', a: '1/3' },
                { q: 'What is 3/4 + 1/8?', a: '7/8' },
                { q: 'What is 5/6 - 1/3?', a: '1/2' },
                { q: 'What is 1/4 × 2/5?', a: '1/10' },
                { q: 'What is 2/3 + 1/6?', a: '5/6' },
                { q: 'What is 3/5 - 1/10?', a: '1/2' }
            ];
            break;
        case 'expert':
            problems = [
                { q: 'What is 2/3 + 3/4?', a: '17/12' },
                { q: 'What is 5/6 - 2/9?', a: '11/18' },
                { q: 'What is 3/4 × 2/5?', a: '3/10' },
                { q: 'What is 1/2 ÷ 1/4?', a: '2' },
                { q: 'What is 5/8 + 3/16?', a: '13/16' },
                { q: 'What is 7/10 - 1/5?', a: '1/2' },
                { q: 'What is 2/3 × 3/8?', a: '1/4' },
                { q: 'What is 3/4 ÷ 1/2?', a: '3/2' }
            ];
            break;
    }
    
    problems.forEach((prob, i) => {
        currentAnswers[`q${i + 1}`] = prob.a;
        html += `
            <div class="question">
                <div class="question-number">Question ${i + 1}</div>
                <div class="question-text">${prob.q}</div>
                <input type="text" class="answer-input" data-question="q${i + 1}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i + 1}"></div>
            </div>
        `;
    });
    
    return html;
}

function generateWordProblems(difficulty = 'medium') {
    let html = '<div class="instructions">Solve these real-world problems! 🌍</div>';
    
    let problems = [];
    
    switch(difficulty) {
        case 'easy':
            problems = [
                { q: 'Maria has 12 apples. She gives 5 to her friend. How many apples does she have left?', a: '7' },
                { q: 'There are 8 birds on a tree. 3 more birds join them. How many birds are there now?', a: '11' },
                { q: 'A box has 15 crayons. If you take out 6, how many are left?', a: '9' },
                { q: 'Tom has 4 bags with 5 marbles in each bag. How many marbles does he have?', a: '20' },
                { q: 'A pizza is cut into 8 slices. If you eat 3 slices, how many are left?', a: '5' }
            ];
            break;
        case 'medium':
            problems = [
                { q: 'Sarah has 24 cookies. She wants to share them equally among 6 friends. How many cookies does each friend get?', a: '4' },
                { q: 'A book has 156 pages. Tom reads 12 pages each day. How many days will it take him to finish the book?', a: '13' },
                { q: 'Emma bought 3 packs of pencils. Each pack has 8 pencils. How many pencils does she have in total?', a: '24' },
                { q: 'A garden has 7 rows of flowers with 9 flowers in each row. How many flowers are there?', a: '63' },
                { q: 'Jake has $50. He buys a toy for $18 and a book for $12. How much money does he have left?', a: '20' }
            ];
            break;
        case 'hard':
            problems = [
                { q: 'A store has 145 apples. They sell 68 in the morning and 47 in the afternoon. How many apples are left?', a: '30' },
                { q: 'Lisa saves $15 each week. After 8 weeks, she spends $45 on a game. How much money does she have left?', a: '75' },
                { q: 'A school has 24 classrooms. Each classroom has 28 students. If 156 students are absent, how many students are present?', a: '516' },
                { q: 'Mike runs 3 miles each day for 5 days. Then he runs 5 miles each day for 3 days. How many total miles did he run?', a: '30' },
                { q: 'A bakery makes 240 cupcakes. They pack them in boxes of 12. If they sell 15 boxes, how many cupcakes are left?', a: '60' }
            ];
            break;
        case 'expert':
            problems = [
                { q: 'A train travels 65 mph for 3 hours, then 80 mph for 2 hours. What is the total distance traveled?', a: '355' },
                { q: 'A rectangular garden is 24 feet long and 18 feet wide. If fencing costs $8 per foot, how much will it cost to fence the entire garden?', a: '672' },
                { q: 'Sarah has $500. She spends 1/4 on clothes and 1/5 on books. How much money does she have left?', a: '275' },
                { q: 'A factory produces 1,250 toys per day. If they work 6 days a week for 4 weeks, how many toys do they produce?', a: '30000' },
                { q: 'Tom bought 3 shirts for $24 each and 2 pairs of pants for $35 each. If he paid with $200, how much change did he receive?', a: '58' }
            ];
            break;
    }
    
    problems.forEach((prob, i) => {
        currentAnswers[`q${i + 1}`] = prob.a;
        html += `
            <div class="question">
                <div class="question-number">Question ${i + 1}</div>
                <div class="question-text">${prob.q}</div>
                <input type="text" class="answer-input" data-question="q${i + 1}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i + 1}"></div>
            </div>
        `;
    });
    
    return html;
}

function generateGeometry(difficulty = 'medium') {
    let html = '<div class="instructions">Explore shapes and angles! 📐</div>';
    
    let problems = [];
    
    switch(difficulty) {
        case 'easy':
            problems = [
                { q: 'How many sides does a triangle have?', a: '3' },
                { q: 'How many sides does a square have?', a: '4' },
                { q: 'How many sides does a pentagon have?', a: '5' },
                { q: 'How many sides does a hexagon have?', a: '6' },
                { q: 'How many corners does a rectangle have?', a: '4' },
                { q: 'How many right angles are in a square?', a: '4' },
                { q: 'What shape is a ball?', a: 'sphere' }
            ];
            break;
        case 'medium':
            problems = [
                { q: 'A square has sides of 5 cm. What is its perimeter?', a: '20' },
                { q: 'A rectangle is 8 cm long and 4 cm wide. What is its perimeter?', a: '24' },
                { q: 'What is the sum of angles in a triangle?', a: '180' },
                { q: 'A triangle has sides 3, 4, and 5. What is its perimeter?', a: '12' },
                { q: 'What is half of a right angle (in degrees)?', a: '45' },
                { q: 'A square has sides of 6 cm. What is its perimeter?', a: '24' },
                { q: 'How many degrees are in a straight line?', a: '180' }
            ];
            break;
        case 'hard':
            problems = [
                { q: 'A rectangle is 8 cm long and 4 cm wide. What is its area?', a: '32' },
                { q: 'A square has an area of 36 square cm. What is the length of one side?', a: '6' },
                { q: 'A triangle has a base of 10 cm and height of 6 cm. What is its area?', a: '30' },
                { q: 'What is the area of a rectangle that is 12 cm by 7 cm?', a: '84' },
                { q: 'A square has a perimeter of 28 cm. What is its area?', a: '49' },
                { q: 'What is the circumference of a circle with radius 5 cm? (Use π ≈ 3.14)', a: '31.4' },
                { q: 'A rectangle has an area of 48 sq cm and width of 6 cm. What is its length?', a: '8' }
            ];
            break;
        case 'expert':
            problems = [
                { q: 'What is the volume of a cube with sides of 4 cm?', a: '64' },
                { q: 'A rectangular prism is 5 cm × 3 cm × 4 cm. What is its volume?', a: '60' },
                { q: 'What is the area of a circle with radius 7 cm? (Use π ≈ 3.14)', a: '153.86' },
                { q: 'A cylinder has a radius of 3 cm and height of 10 cm. What is its volume? (Use π ≈ 3.14)', a: '282.6' },
                { q: 'What is the surface area of a cube with sides of 5 cm?', a: '150' },
                { q: 'A triangle has sides 5, 12, and 13. Is it a right triangle? (yes/no)', a: 'yes' },
                { q: 'What is the volume of a sphere with radius 3 cm? (Use π ≈ 3.14, V = 4/3πr³)', a: '113.04' }
            ];
            break;
    }
    
    problems.forEach((prob, i) => {
        currentAnswers[`q${i + 1}`] = prob.a;
        html += `
            <div class="question">
                <div class="question-number">Question ${i + 1}</div>
                <div class="question-text">${prob.q}</div>
                <input type="text" class="answer-input" data-question="q${i + 1}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i + 1}"></div>
            </div>
        `;
    });
    
    return html;
}

function generateDecimals(difficulty = 'medium') {
    let html = '<div class="instructions">Practice with decimals! 🔢</div>';
    
    for (let i = 1; i <= 8; i++) {
        let num1, num2, answer, operation;
        
        switch(difficulty) {
            case 'easy':
                // Tenths only
                if (i <= 4) {
                    num1 = (Math.random() * 5).toFixed(1);
                    num2 = (Math.random() * 5).toFixed(1);
                    answer = (parseFloat(num1) + parseFloat(num2)).toFixed(1);
                    operation = '+';
                } else {
                    num1 = (Math.random() * 5 + 3).toFixed(1);
                    num2 = (Math.random() * 3).toFixed(1);
                    answer = (parseFloat(num1) - parseFloat(num2)).toFixed(1);
                    operation = '-';
                }
                break;
            case 'medium':
                // Hundredths
                if (i <= 4) {
                    num1 = (Math.random() * 10).toFixed(2);
                    num2 = (Math.random() * 10).toFixed(2);
                    answer = (parseFloat(num1) + parseFloat(num2)).toFixed(2);
                    operation = '+';
                } else {
                    num1 = (Math.random() * 10 + 5).toFixed(2);
                    num2 = (Math.random() * 5).toFixed(2);
                    answer = (parseFloat(num1) - parseFloat(num2)).toFixed(2);
                    operation = '-';
                }
                break;
            case 'hard':
                // Mixed operations
                const ops = ['+', '-', '×'];
                operation = ops[Math.floor(Math.random() * ops.length)];
                num1 = (Math.random() * 10).toFixed(2);
                num2 = (Math.random() * 10).toFixed(2);
                
                if (operation === '+') {
                    answer = (parseFloat(num1) + parseFloat(num2)).toFixed(2);
                } else if (operation === '-') {
                    answer = Math.abs(parseFloat(num1) - parseFloat(num2)).toFixed(2);
                } else {
                    answer = (parseFloat(num1) * parseFloat(num2)).toFixed(2);
                }
                break;
            case 'expert':
                // Division with decimals
                if (i <= 4) {
                    num1 = (Math.random() * 20).toFixed(2);
                    num2 = (Math.random() * 5 + 1).toFixed(1);
                    answer = (parseFloat(num1) / parseFloat(num2)).toFixed(2);
                    operation = '÷';
                } else {
                    num1 = (Math.random() * 10).toFixed(2);
                    num2 = (Math.random() * 10).toFixed(2);
                    answer = (parseFloat(num1) * parseFloat(num2)).toFixed(2);
                    operation = '×';
                }
                break;
        }
        
        currentAnswers[`q${i}`] = answer;
        
        html += `
            <div class="question">
                <div class="question-number">Question ${i}</div>
                <div class="question-text">${num1} ${operation} ${num2} = ?</div>
                <input type="text" class="answer-input" data-question="q${i}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i}"></div>
            </div>
        `;
    }
    
    return html;
}

// Reading worksheet generators
function generateReadingWorksheet(topic, difficulty) {
    let html = '';
    
    switch(topic) {
        case 'comprehension':
            html = generateComprehension(difficulty);
            break;
        case 'vocabulary':
            html = generateVocabulary(difficulty);
            break;
        case 'grammar':
            html = generateGrammar(difficulty);
            break;
        case 'writing':
            html = generateWriting();
            break;
        case 'poetry':
            html = generatePoetry();
            break;
        case 'spelling':
            html = generateSpelling(difficulty);
            break;
    }
    
    worksheetContent.innerHTML = html;
}

function generateComprehension(difficulty = 'medium') {
    let passages = [];
    
    switch(difficulty) {
        case 'easy':
            passages = [{
                title: 'My Pet Dog',
                text: `I have a dog named Max. He is brown and white. Max likes to play fetch in the park. He runs very fast! Max also likes to eat treats. His favorite treat is a bone. Every night, Max sleeps in his bed next to mine. He is my best friend.`,
                questions: [
                    { q: 'What is the dog\'s name?', a: 'max' },
                    { q: 'What colors is Max?', a: 'brown and white' },
                    { q: 'What does Max like to play?', a: 'fetch' },
                    { q: 'What is Max\'s favorite treat?', a: 'bone' }
                ]
            }];
            break;
        case 'medium':
            passages = [{
                title: 'The Clever Dolphin',
                text: `Dolphins are among the smartest animals on Earth. They live in oceans and can swim very fast. Dolphins use special sounds called echolocation to find food and navigate through the water. They are very social animals and often travel in groups called pods. Dolphins can learn tricks and even recognize themselves in mirrors, which shows how intelligent they are. They eat fish and squid, and they need to come to the surface to breathe air, just like we do.`,
                questions: [
                    { q: 'What do dolphins use to find food?', a: 'echolocation' },
                    { q: 'What is a group of dolphins called?', a: 'pod' },
                    { q: 'What do dolphins eat?', a: 'fish and squid' },
                    { q: 'Why do dolphins come to the surface?', a: 'to breathe air' }
                ]
            }];
            break;
        case 'hard':
            passages = [{
                title: 'The Amazon Rainforest',
                text: `The Amazon Rainforest is the largest tropical rainforest in the world, covering over 2.1 million square miles across nine countries in South America. It is home to an incredible diversity of life, with scientists estimating that one in ten known species on Earth lives in the Amazon. The rainforest plays a crucial role in regulating the Earth's climate by absorbing carbon dioxide and producing oxygen. Unfortunately, deforestation threatens this vital ecosystem, with thousands of acres being cleared each year for agriculture and development. Conservation efforts are essential to protect this irreplaceable natural treasure.`,
                questions: [
                    { q: 'How many countries does the Amazon span?', a: '9' },
                    { q: 'What fraction of Earth\'s species live in the Amazon?', a: 'one in ten' },
                    { q: 'What does the rainforest absorb?', a: 'carbon dioxide' },
                    { q: 'What is the main threat to the Amazon?', a: 'deforestation' }
                ]
            }];
            break;
        case 'expert':
            passages = [{
                title: 'The Science of Photosynthesis',
                text: `Photosynthesis is the remarkable process by which plants convert light energy into chemical energy. During this process, plants use chlorophyll, the green pigment in their leaves, to capture sunlight. They then combine carbon dioxide from the air with water from the soil to produce glucose, a type of sugar that serves as food for the plant. Oxygen is released as a byproduct of this reaction. This process is fundamental to life on Earth, as it provides the oxygen we breathe and forms the base of most food chains. The chemical equation for photosynthesis is: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. Understanding photosynthesis helps us appreciate the interconnectedness of all living things.`,
                questions: [
                    { q: 'What pigment captures sunlight in plants?', a: 'chlorophyll' },
                    { q: 'What gas do plants take in during photosynthesis?', a: 'carbon dioxide' },
                    { q: 'What sugar do plants produce?', a: 'glucose' },
                    { q: 'What is released as a byproduct?', a: 'oxygen' }
                ]
            }];
            break;
    }
    
    const passage = passages[0];
    let html = `
        <div class="reading-passage">
            <h3>${passage.title}</h3>
            <p>${passage.text}</p>
        </div>
        <div class="instructions">Answer these questions about the passage:</div>
    `;
    
    passage.questions.forEach((q, i) => {
        currentAnswers[`q${i + 1}`] = q.a.toLowerCase();
        html += `
            <div class="question">
                <div class="question-number">Question ${i + 1}</div>
                <div class="question-text">${q.q}</div>
                <input type="text" class="answer-input" data-question="q${i + 1}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i + 1}"></div>
            </div>
        `;
    });
    
    return html;
}

function generateVocabulary(difficulty = 'medium') {
    let html = '<div class="instructions">Match these words with their meanings! 📚</div>';
    
    let words = [];
    
    switch(difficulty) {
        case 'easy':
            words = [
                { word: 'Happy', meaning: 'feeling joy', sentence: 'She was _______ on her birthday.' },
                { word: 'Big', meaning: 'large in size', sentence: 'The elephant is very _______.' },
                { word: 'Fast', meaning: 'moving quickly', sentence: 'The cheetah is a _______ animal.' },
                { word: 'Brave', meaning: 'showing courage', sentence: 'The _______ firefighter saved the cat.' },
                { word: 'Kind', meaning: 'friendly and caring', sentence: 'She is always _______ to others.' }
            ];
            break;
        case 'medium':
            words = [
                { word: 'Magnificent', meaning: 'extremely beautiful or impressive', sentence: 'The _______ castle stood on the hill.' },
                { word: 'Curious', meaning: 'eager to learn or know something', sentence: 'She was _______ about how birds fly.' },
                { word: 'Ancient', meaning: 'very old', sentence: 'They discovered _______ ruins in the desert.' },
                { word: 'Generous', meaning: 'willing to give and share', sentence: 'He was _______ with his time and money.' },
                { word: 'Peculiar', meaning: 'strange or unusual', sentence: 'The cat had a _______ way of sleeping.' }
            ];
            break;
        case 'hard':
            words = [
                { word: 'Resilient', meaning: 'able to recover quickly', sentence: 'The _______ plant survived the storm.' },
                { word: 'Meticulous', meaning: 'very careful and precise', sentence: 'She was _______ in her artwork.' },
                { word: 'Eloquent', meaning: 'fluent and persuasive in speaking', sentence: 'The _______ speaker moved the audience.' },
                { word: 'Diligent', meaning: 'hardworking and careful', sentence: 'The _______ student always did her homework.' },
                { word: 'Compassionate', meaning: 'showing sympathy and concern', sentence: 'The _______ nurse cared for her patients.' }
            ];
            break;
        case 'expert':
            words = [
                { word: 'Ubiquitous', meaning: 'present everywhere', sentence: 'Smartphones are _______ in modern society.' },
                { word: 'Ephemeral', meaning: 'lasting for a very short time', sentence: 'The beauty of the sunset was _______.' },
                { word: 'Pragmatic', meaning: 'dealing with things practically', sentence: 'She took a _______ approach to solving problems.' },
                { word: 'Ambiguous', meaning: 'open to more than one interpretation', sentence: 'The instructions were _______ and confusing.' },
                { word: 'Tenacious', meaning: 'persistent and determined', sentence: 'The _______ athlete never gave up.' }
            ];
            break;
    }
    
    words.forEach((item, i) => {
        currentAnswers[`q${i + 1}`] = item.word.toLowerCase();
        html += `
            <div class="question">
                <div class="question-number">Word ${i + 1}</div>
                <div class="question-text">
                    <strong>${item.word}</strong> - ${item.meaning}<br><br>
                    Fill in the blank: ${item.sentence}
                </div>
                <input type="text" class="answer-input" data-question="q${i + 1}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i + 1}"></div>
            </div>
        `;
    });
    
    return html;
}

function generateGrammar(difficulty = 'medium') {
    let html = '<div class="instructions">Fix these sentences! ✏️</div>';
    
    let problems = [];
    
    switch(difficulty) {
        case 'easy':
            problems = [
                { q: 'Choose the correct verb: The cat (is/are) sleeping.', a: 'is' },
                { q: 'Choose the correct verb: The dogs (is/are) playing.', a: 'are' },
                { q: 'What is the past tense of "jump"?', a: 'jumped' },
                { q: 'What is the past tense of "walk"?', a: 'walked' },
                { q: 'Identify the noun: The big dog barked loudly.', a: 'dog' },
                { q: 'Identify the verb: She runs very fast.', a: 'runs' }
            ];
            break;
        case 'medium':
            problems = [
                { q: 'Choose the correct verb: The dogs (is/are) playing in the park.', a: 'are' },
                { q: 'What type of noun is "happiness"? (common/proper/abstract)', a: 'abstract' },
                { q: 'Add the correct punctuation: What time is it__', a: '?' },
                { q: 'Choose the correct word: (Their/There/They\'re) going to the store.', a: "they're" },
                { q: 'What is the past tense of "run"?', a: 'ran' },
                { q: 'Identify the adjective: The fluffy cat slept peacefully.', a: 'fluffy' }
            ];
            break;
        case 'hard':
            problems = [
                { q: 'Identify the subordinate clause: "Although it was raining, we went outside."', a: 'although it was raining' },
                { q: 'What is the correct form: "Between you and (I/me)"?', a: 'me' },
                { q: 'Choose the correct: "(Who/Whom) did you see at the party?"', a: 'whom' },
                { q: 'What type of sentence is this: "Stop!"', a: 'imperative' },
                { q: 'Identify the gerund: "Swimming is my favorite activity."', a: 'swimming' },
                { q: 'What is the superlative form of "good"?', a: 'best' }
            ];
            break;
        case 'expert':
            problems = [
                { q: 'Identify the appositive: "My friend, a talented artist, won the contest."', a: 'a talented artist' },
                { q: 'What mood is this: "If I were rich, I would travel."', a: 'subjunctive' },
                { q: 'Identify the participial phrase: "Running quickly, she caught the bus."', a: 'running quickly' },
                { q: 'What is the antecedent of "it": "The dog wagged its tail because it was happy."', a: 'dog' },
                { q: 'What type of clause: "Whoever arrives first wins."', a: 'noun clause' },
                { q: 'Identify the infinitive: "To succeed requires hard work."', a: 'to succeed' }
            ];
            break;
    }
    
    problems.forEach((prob, i) => {
        currentAnswers[`q${i + 1}`] = prob.a.toLowerCase();
        html += `
            <div class="question">
                <div class="question-number">Question ${i + 1}</div>
                <div class="question-text">${prob.q}</div>
                <input type="text" class="answer-input" data-question="q${i + 1}" placeholder="Your answer">
                <div class="answer-feedback" data-feedback="q${i + 1}"></div>
            </div>
        `;
    });
    
    return html;
}

function generateWriting() {
    let html = '<div class="instructions">Let your imagination soar! Write your story below. ✨</div>';
    
    const prompts = [
        'If you could have any superpower, what would it be and how would you use it to help others?',
        'Imagine you discovered a secret door in your school. Where does it lead? Describe your adventure.',
        'Write about a day in the life of your pet (or a pet you wish you had).',
        'You wake up one morning and find you can talk to animals. What happens next?'
    ];
    
    const prompt = prompts[Math.floor(Math.random() * prompts.length)];
    
    html += `
        <div class="question">
            <div class="question-text" style="font-size: 1.2em; color: #667eea; margin-bottom: 20px;">
                <strong>Writing Prompt:</strong><br>${prompt}
            </div>
            <textarea class="answer-input" data-question="q1" rows="15" 
                placeholder="Start writing your story here... Remember to use complete sentences, descriptive words, and check your spelling!"></textarea>
        </div>
    `;
    
    // No automatic checking for creative writing
    checkAnswersBtn.style.display = 'none';
    
    return html;
}

function generatePoetry() {
    let html = '<div class="instructions">Create your own poems! 🎭</div>';
    
    const activities = [
        {
            title: 'Rhyming Words',
            prompt: 'Write 3 words that rhyme with "cat":',
            type: 'short'
        },
        {
            title: 'Acrostic Poem',
            prompt: 'Write an acrostic poem using the word SPRING (each line starts with a letter):',
            type: 'long'
        },
        {
            title: 'Haiku',
            prompt: 'Write a haiku about nature (5 syllables, 7 syllables, 5 syllables):',
            type: 'long'
        }
    ];
    
    activities.forEach((activity, i) => {
        html += `
            <div class="question">
                <div class="question-number">${activity.title}</div>
                <div class="question-text">${activity.prompt}</div>
                ${activity.type === 'short' 
                    ? `<input type="text" class="answer-input" data-question="q${i + 1}" placeholder="Your answer">`
                    : `<textarea class="answer-input" data-question="q${i + 1}" rows="6" placeholder="Write your poem here..."></textarea>`
                }
            </div>
        `;
    });
    
    checkAnswersBtn.style.display = 'none';
    
    return html;
}

function generateSpelling(difficulty = 'medium') {
    let html = '<div class="instructions">Spell these words correctly! 🔤</div>';
    
    let words = [];
    
    switch(difficulty) {
        case 'easy':
            words = [
                { word: 'happy', hint: 'feeling joy' },
                { word: 'friend', hint: 'someone you like' },
                { word: 'school', hint: 'place to learn' },
                { word: 'family', hint: 'parents and siblings' },
                { word: 'animal', hint: 'living creature' },
                { word: 'garden', hint: 'place with plants' },
                { word: 'picture', hint: 'an image or photo' },
                { word: 'kitchen', hint: 'room for cooking' }
            ];
            break;
        case 'medium':
            words = [
                { word: 'beautiful', hint: 'very pretty' },
                { word: 'necessary', hint: 'needed or required' },
                { word: 'separate', hint: 'to divide or keep apart' },
                { word: 'different', hint: 'not the same' },
                { word: 'important', hint: 'having great value' },
                { word: 'favorite', hint: 'most liked' },
                { word: 'surprise', hint: 'unexpected event' },
                { word: 'remember', hint: 'to recall' }
            ];
            break;
        case 'hard':
            words = [
                { word: 'definitely', hint: 'without doubt' },
                { word: 'environment', hint: 'the natural world around us' },
                { word: 'rhythm', hint: 'a pattern of beats in music' },
                { word: 'conscience', hint: 'inner sense of right and wrong' },
                { word: 'accommodate', hint: 'to provide space for' },
                { word: 'embarrass', hint: 'to make uncomfortable' },
                { word: 'occurrence', hint: 'an event or incident' },
                { word: 'maintenance', hint: 'keeping in good condition' }
            ];
            break;
        case 'expert':
            words = [
                { word: 'pneumonia', hint: 'lung infection' },
                { word: 'mischievous', hint: 'playfully naughty' },
                { word: 'bureaucracy', hint: 'complex administration' },
                { word: 'entrepreneur', hint: 'business starter' },
                { word: 'pharmaceutical', hint: 'related to medicine' },
                { word: 'conscientious', hint: 'very careful and thorough' },
                { word: 'reconnaissance', hint: 'military observation' },
                { word: 'onomatopoeia', hint: 'word that sounds like its meaning' }
            ];
            break;
    }
    
    words.forEach((item, i) => {
        currentAnswers[`q${i + 1}`] = item.word.toLowerCase();
        html += `
            <div class="question">
                <div class="question-number">Word ${i + 1}</div>
                <div class="question-text">
                    <strong>Hint:</strong> ${item.hint}<br>
                    <em>(Say the word out loud and spell it!)</em>
                </div>
                <input type="text" class="answer-input" data-question="q${i + 1}" placeholder="Spell the word">
                <div class="answer-feedback" data-feedback="q${i + 1}"></div>
            </div>
        `;
    });
    
    return html;
}

// Check answers
function checkAnswers() {
    let correct = 0;
    let total = Object.keys(currentAnswers).length;
    const userAnswers = {};
    
    Object.keys(currentAnswers).forEach(questionId => {
        const input = document.querySelector(`[data-question="${questionId}"]`);
        const feedback = document.querySelector(`[data-feedback="${questionId}"]`);
        
        if (input && feedback) {
            const userAnswer = input.value.trim().toLowerCase();
            const correctAnswer = String(currentAnswers[questionId]).toLowerCase();
            userAnswers[questionId] = input.value.trim();
            
            // Check if answer is correct (with some flexibility for decimals and fractions)
            const isCorrect = userAnswer === correctAnswer || 
                             Math.abs(parseFloat(userAnswer) - parseFloat(correctAnswer)) < 0.01;
            
            if (isCorrect) {
                feedback.className = 'answer-feedback correct';
                feedback.textContent = '✓ Correct! Great job! 🌟';
                correct++;
            } else {
                feedback.className = 'answer-feedback incorrect';
                feedback.textContent = `✗ Not quite. The answer is: ${currentAnswers[questionId]}`;
            }
        }
    });
    
    // Save attempt to database
    saveAttempt(userAnswers, correct, total);
    
    // Show score
    const score = Math.round((correct / total) * 100);
    let message = '';
    
    if (score === 100) {
        message = '🎉 Perfect score! You\'re amazing!';
    } else if (score >= 80) {
        message = '⭐ Great work! Keep it up!';
    } else if (score >= 60) {
        message = '👍 Good effort! Practice makes perfect!';
    } else {
        message = '💪 Keep trying! You\'re learning!';
    }
    
    alert(`You got ${correct} out of ${total} correct! (${score}%)\n\n${message}`);
}

// API Functions
async function loadStudent() {
    try {
        const response = await fetch(`${API_URL}/student`);
        currentStudent = await response.json();
        console.log('Student loaded:', currentStudent);
    } catch (error) {
        console.error('Error loading student:', error);
        currentStudent = { id: 1, name: 'Student', grade: '4th Grade' };
    }
}

async function saveWorksheet(subject, topic, questions, answers) {
    try {
        const response = await fetch(`${API_URL}/worksheets`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                student_id: currentStudent.id,
                subject,
                topic,
                questions,
                answers
            })
        });
        const data = await response.json();
        currentWorksheetId = data.worksheet_id;
        worksheetStartTime = Date.now();
        console.log('Worksheet saved:', data);
    } catch (error) {
        console.error('Error saving worksheet:', error);
    }
}

async function saveAttempt(userAnswers, score, totalQuestions) {
    const timeSpent = worksheetStartTime ? Math.floor((Date.now() - worksheetStartTime) / 1000) : 0;
    
    try {
        const response = await fetch(`${API_URL}/attempts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                worksheet_id: currentWorksheetId,
                student_id: currentStudent.id,
                user_answers: userAnswers,
                score,
                total_questions: totalQuestions,
                time_spent: timeSpent
            })
        });
        const data = await response.json();
        console.log('Attempt saved:', data);
    } catch (error) {
        console.error('Error saving attempt:', error);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Learning Adventure loaded! 🚀');
    await loadStudent();
});
