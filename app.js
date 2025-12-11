// App State
let vocabulary = [];
let currentIndex = 0;
let isFlipped = false;

// DOM Elements
const fileInput = document.getElementById('fileInput');
const welcomeScreen = document.getElementById('welcomeScreen');
const flashcardArea = document.getElementById('flashcardArea');
const flashcard = document.getElementById('flashcard');
const frontContent = document.getElementById('frontContent');
const backContent = document.getElementById('backContent');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

// File Upload Handler
fileInput.addEventListener('change', handleFileUpload);

function handleFileUpload(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
        const content = e.target.result;
        parseVocabulary(content);
    };

    reader.readAsText(file, 'UTF-8');
}

// Parse Vocabulary File
function parseVocabulary(content) {
    const lines = content.split('\n');
    vocabulary = [];

    lines.forEach(line => {
        line = line.trim();
        if (line === '') return;

        // Support multiple delimiter formats
        let parts;
        if (line.includes(' = ')) {
            parts = line.split(' = ');
        } else if (line.includes('=')) {
            parts = line.split('=');
        } else if (line.includes(' - ')) {
            parts = line.split(' - ');
        } else if (line.includes(':')) {
            parts = line.split(':');
        } else if (line.includes('\t')) {
            parts = line.split('\t');
        } else {
            return; // Skip invalid lines
        }

        if (parts.length >= 2) {
            const german = parts[0].trim();
            const turkish = parts[1].trim();

            if (german && turkish) {
                vocabulary.push({ german, turkish });
            }
        }
    });

    if (vocabulary.length === 0) {
        alert('Dosyada geçerli kelime bulunamadı. Lütfen formatı kontrol edin.');
        return;
    }

    // Shuffle vocabulary (random ordering)
    shuffleArray(vocabulary);

    // Start flashcard session
    startFlashcards();
}

// Fisher-Yates Shuffle Algorithm
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Start Flashcard Session
function startFlashcards() {
    currentIndex = 0;
    welcomeScreen.classList.add('hidden');
    flashcardArea.classList.remove('hidden');
    showCard();
    updateProgress();
    updateNavigationButtons();
}

// Show Current Card
function showCard() {
    if (vocabulary.length === 0) return;

    // If card is flipped, reset it first and wait for animation
    if (isFlipped) {
        flashcard.classList.remove('flipped');
        isFlipped = false;

        // Wait for flip animation to complete before updating content
        setTimeout(() => {
            updateCardContent();
        }, 320); // Wait for flip animation (600ms / 2 + buffer)
    } else {
        // Card is already showing front, update immediately
        updateCardContent();
    }
}

function updateCardContent() {
    const card = vocabulary[currentIndex];
    frontContent.textContent = card.german;
    backContent.textContent = card.turkish;
}

// Update Progress Bar
function updateProgress() {
    const progress = ((currentIndex + 1) / vocabulary.length) * 100;
    progressFill.style.width = `${progress}%`;
    progressText.textContent = `${currentIndex + 1} / ${vocabulary.length}`;
}

// Update Navigation Buttons
function updateNavigationButtons() {
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === vocabulary.length - 1;
}

// Card Flip Handler
flashcard.addEventListener('click', function () {
    flashcard.classList.toggle('flipped');
    isFlipped = !isFlipped;
});

// Navigation Handlers
prevBtn.addEventListener('click', function () {
    if (currentIndex > 0) {
        currentIndex--;
        showCard();
        updateProgress();
        updateNavigationButtons();
    }
});

nextBtn.addEventListener('click', function () {
    if (currentIndex < vocabulary.length - 1) {
        currentIndex++;
        showCard();
        updateProgress();
        updateNavigationButtons();
    }
});

// Keyboard Navigation
document.addEventListener('keydown', function (e) {
    if (vocabulary.length === 0) return;

    switch (e.key) {
        case 'ArrowLeft':
            if (currentIndex > 0) {
                prevBtn.click();
            }
            break;
        case 'ArrowRight':
            if (currentIndex < vocabulary.length - 1) {
                nextBtn.click();
            }
            break;
        case ' ':
        case 'Enter':
            e.preventDefault();
            flashcard.click();
            break;
    }
});

// Local Storage - Save Progress (Optional Enhancement)
window.addEventListener('beforeunload', function () {
    if (vocabulary.length > 0) {
        localStorage.setItem('flashcard_current_index', currentIndex);
    }
});

// Load saved progress if available
window.addEventListener('load', function () {
    const savedIndex = localStorage.getItem('flashcard_current_index');
    if (savedIndex !== null) {
        currentIndex = parseInt(savedIndex);
    }
});
