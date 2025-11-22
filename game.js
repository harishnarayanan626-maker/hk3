// Game State
const gameState = {
    currentScene: 'start',
    inventory: [],
    puzzlesSolved: [],
    currentAudio: null
};

// Game Scenes
const scenes = {
    start: {
        title: "A Special Journey To My Birthday Baby",
        description: "Welcome! This is a journey created just for you. Click on the items below to explore and collect clues. Solve the puzzles to unlock the final surprise.",
        items: [
            { id: 'photo', text: '💗 Bond', action: 'goToScene', target: 'photoRoom' },
            { id: 'music', text: '🎵 Music Box', action: 'goToScene', target: 'musicRoom' },
            { id: 'letter', text: '💌 Locked Letter', action: 'goToScene', target: 'letterRoom' }
        ]
    },
    
    photoRoom: {
        title: "💗 Bond",
        description: "Our special moments together...",
        items: [
            { id: 'valentines', text: 'Our Valentines Day 💗', action: 'showQuestion', question: 'valentines' },
            { id: 'firstMeet', text: 'First Meet 💗', action: 'showQuestion', question: 'firstMeet' },
            { id: 'back1', text: '← Back', action: 'goToScene', target: 'start' }
        ]
    },
    
    valentinesQuestion: {
        title: "Our Valentines Day 💗",
        description: "When did we celebrate our first Valentine's Day together?",
        question: {
            answer: 'july 1 2025',
            clue: 'HAPPY',
            message: 'You found a clue: "HAPPY"',
            wrongMessage: 'How did you forget that?'
        }
    },
    
    firstMeetQuestion: {
        title: "First Meet 💗",
        description: "When did we first meet?",
        question: {
            answer: 'august 24 2025',
            clue: '18TH',
            message: 'You found a clue: "18TH"',
            wrongMessage: 'How did you forget that?'
        }
    },
    
    musicRoom: {
        title: "🎵 Music Box",
        description: "Our favorite songs...",
        items: [
            { id: 'mySong', text: '🎼 My Fav Song', action: 'playSong', song: 'mySong' },
            { id: 'yourSong', text: '🎹 Your Fav Song', action: 'playSong', song: 'yourSong' },
            { id: 'back2', text: '← Back', action: 'goToScene', target: 'start' }
        ]
    },
    
    mySongScene: {
        title: "🎼 My Fav Song",
        description: "Playing my favorite song for you...",
        songUrl: "myfav_song.mp3",
        clue: 'BIRTHDAY',
        lyrics: [
            "Darling, just hold my hand",
            "Be my girl, I'll be your man",
            "I see my future in your eyes",
            "Baby, I'm dancing in the dark",
            "With you between my arms",
            "Barefoot on the grass",
            "Listening to our favourite song"
        ],
        hasAnimation: true,
        items: [
            { id: 'back3', text: '← Back', action: 'goToScene', target: 'musicRoom' }
        ]
    },
    
    yourSongScene: {
        title: "🎹 Your Fav Song",
        description: "Playing your favorite song...",
        songUrl: "herfav_song.mp3",
        clue: 'MYSEXYY',
        lyrics: [
            "Indru vinnilavil andha eera ninaivil",
            "Kandru thavippadhu oh manam",
            "Kalangi pulambugiren",
            "Koondhal nelivil ezhil kola charivil",
            "Koondhal nelivil ezhil kola charivil",
            "Garuvam azhindhadhadi"
        ],
        hasAnimation: true,
        items: [
            { id: 'back4', text: '← Back', action: 'goToScene', target: 'musicRoom' }
        ]
    },
    
    letterRoom: {
        title: "The Locked Letter",
        description: "This letter is locked with a special code. Combine the clues you've collected to unlock it.",
        items: [],
        puzzle: {
            type: 'code',
            answer: 'HAPPY18THBIRTHDAYMYSEXYY',
            hint: 'Combine all the clues you found in order: Photo Room (2 clues) + Music Room (2 clues)'
        }
    },
    
    finalReveal: {
        title: "💝",
        description: "",
        final: true
    }
};

// Initialize Game
function initGame() {
    renderScene(gameState.currentScene);
}

// Render Scene
function renderScene(sceneId) {
    const scene = scenes[sceneId];
    document.getElementById('scene-title').textContent = scene.title;
    document.getElementById('scene-description').textContent = scene.description;
    document.getElementById('message').textContent = '';
    document.getElementById('message').className = '';
    
    const content = document.getElementById('scene-content');
    content.innerHTML = '';
    
    // Stop any playing audio when changing scenes
    if (gameState.currentAudio) {
        gameState.currentAudio.pause();
        gameState.currentAudio = null;
    }
    
    // Remove animation background when changing scenes
    const animContainer = document.getElementById('animation-container');
    if (animContainer) {
        animContainer.remove();
    }
    
    if (scene.final) {
        showFinalReveal();
        return;
    }
    
    if (scene.puzzle) {
        renderPuzzle(scene.puzzle);
    }
    
    if (scene.question) {
        renderDateQuestion(scene.question, sceneId);
    }
    
    if (scene.songUrl) {
        renderSongPlayer(scene);
    }
    
    if (scene.items) {
        scene.items.forEach(item => {
            const button = document.createElement('button');
            button.className = 'clickable-item';
            button.textContent = item.text;
            button.onclick = () => handleItemClick(item);
            
            // Disable if already collected
            if (item.action === 'collectClue' && gameState.inventory.includes(item.clue)) {
                button.style.opacity = '0.5';
                button.style.cursor = 'not-allowed';
                button.disabled = true;
            }
            
            content.appendChild(button);
        });
    }
}

// Handle Item Click
function handleItemClick(item) {
    if (item.action === 'goToScene') {
        gameState.currentScene = item.target;
        renderScene(item.target);
    } else if (item.action === 'collectClue') {
        if (!gameState.inventory.includes(item.clue)) {
            gameState.inventory.push(item.clue);
            updateInventory();
            showMessage(item.message, 'success');
            
            // Re-render to disable button
            setTimeout(() => renderScene(gameState.currentScene), 1000);
        }
    } else if (item.action === 'showQuestion') {
        if (item.question === 'valentines') {
            gameState.currentScene = 'valentinesQuestion';
            renderScene('valentinesQuestion');
        } else if (item.question === 'firstMeet') {
            gameState.currentScene = 'firstMeetQuestion';
            renderScene('firstMeetQuestion');
        }
    } else if (item.action === 'playSong') {
        if (item.song === 'mySong') {
            gameState.currentScene = 'mySongScene';
            renderScene('mySongScene');
        } else if (item.song === 'yourSong') {
            gameState.currentScene = 'yourSongScene';
            renderScene('yourSongScene');
        }
    }
}

// Render Date Question
function renderDateQuestion(question, sceneId) {
    const content = document.getElementById('scene-content');
    
    const questionDiv = document.createElement('div');
    questionDiv.style.gridColumn = '1 / -1';
    questionDiv.style.textAlign = 'center';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'puzzle-input';
    input.placeholder = 'Enter the date...';
    input.id = 'date-answer';
    
    const submitBtn = document.createElement('button');
    submitBtn.className = 'submit-btn';
    submitBtn.textContent = 'Submit';
    submitBtn.onclick = () => checkDateAnswer(question, sceneId);
    
    const backBtn = document.createElement('button');
    backBtn.className = 'clickable-item';
    backBtn.textContent = '← Back';
    backBtn.style.marginTop = '20px';
    backBtn.onclick = () => {
        gameState.currentScene = 'photoRoom';
        renderScene('photoRoom');
    };
    
    questionDiv.appendChild(input);
    questionDiv.appendChild(document.createElement('br'));
    questionDiv.appendChild(submitBtn);
    questionDiv.appendChild(backBtn);
    
    content.appendChild(questionDiv);
}

// Render Song Player
function renderSongPlayer(scene) {
    const content = document.getElementById('scene-content');
    
    // Add animation background if scene has animation
    if (scene.hasAnimation) {
        createAnimationBackground();
    }
    
    const playerDiv = document.createElement('div');
    playerDiv.style.gridColumn = '1 / -1';
    playerDiv.style.textAlign = 'center';
    playerDiv.style.marginBottom = '20px';
    playerDiv.style.position = 'relative';
    playerDiv.style.zIndex = '10';
    
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.autoplay = true;
    audio.style.width = '100%';
    audio.style.maxWidth = '500px';
    audio.style.marginBottom = '20px';
    
    const source = document.createElement('source');
    source.src = scene.songUrl;
    source.type = 'audio/mpeg';
    
    audio.appendChild(source);
    playerDiv.appendChild(audio);
    
    // Add lyrics display
    if (scene.lyrics) {
        const lyricsDiv = document.createElement('div');
        lyricsDiv.className = 'lyrics-container';
        lyricsDiv.id = 'lyrics-display';
        scene.lyrics.forEach(line => {
            const lyricLine = document.createElement('p');
            lyricLine.className = 'lyric-line';
            lyricLine.textContent = line;
            lyricsDiv.appendChild(lyricLine);
        });
        playerDiv.appendChild(lyricsDiv);
    }
    
    gameState.currentAudio = audio;
    
    // Add clue collection when song plays
    audio.addEventListener('play', () => {
        if (!gameState.inventory.includes(scene.clue)) {
            gameState.inventory.push(scene.clue);
            updateInventory();
            showMessage(`You found a clue: "${scene.clue}"`, 'success');
        }
    });
    
    content.insertBefore(playerDiv, content.firstChild);
}

// Blast Element Function
function blastElement(element) {
    element.style.animation = 'blast 0.5s ease-out forwards';
    setTimeout(() => element.remove(), 500);
}

// Create Animation Background
function createAnimationBackground() {
    // Remove existing animation if any
    const existing = document.getElementById('animation-container');
    if (existing) existing.remove();
    
    const animContainer = document.createElement('div');
    animContainer.id = 'animation-container';
    animContainer.className = 'animation-background';
    
    // Create butterflies
    for (let i = 0; i < 15; i++) {
        const butterfly = document.createElement('div');
        butterfly.className = 'butterfly';
        butterfly.textContent = '🦋';
        butterfly.style.left = Math.random() * 100 + '%';
        butterfly.style.animationDelay = Math.random() * 5 + 's';
        butterfly.style.animationDuration = (Math.random() * 10 + 10) + 's';
        butterfly.style.cursor = 'pointer';
        butterfly.onclick = () => blastElement(butterfly);
        animContainer.appendChild(butterfly);
    }
    
    // Create hearts
    for (let i = 0; i < 20; i++) {
        const heart = document.createElement('div');
        heart.className = 'flying-heart';
        heart.textContent = '❤️';
        heart.style.left = Math.random() * 100 + '%';
        heart.style.animationDelay = Math.random() * 5 + 's';
        heart.style.animationDuration = (Math.random() * 8 + 8) + 's';
        heart.style.cursor = 'pointer';
        heart.onclick = () => blastElement(heart);
        animContainer.appendChild(heart);
    }
    
    document.body.appendChild(animContainer);
}

// Check Date Answer
function checkDateAnswer(question, sceneId) {
    const input = document.getElementById('date-answer');
    const answer = input.value.trim().toLowerCase();
    
    if (answer === question.answer) {
        if (!gameState.inventory.includes(question.clue)) {
            gameState.inventory.push(question.clue);
            updateInventory();
        }
        showMessage(question.message, 'success');
        setTimeout(() => {
            gameState.currentScene = 'photoRoom';
            renderScene('photoRoom');
        }, 1500);
    } else {
        showMessage(question.wrongMessage, 'error');
    }
}

// Render Puzzle
function renderPuzzle(puzzle) {
    const content = document.getElementById('scene-content');
    
    const puzzleDiv = document.createElement('div');
    puzzleDiv.style.gridColumn = '1 / -1';
    puzzleDiv.style.textAlign = 'center';
    
    const hint = document.createElement('p');
    hint.textContent = `💡 Hint: ${puzzle.hint}`;
    hint.style.marginBottom = '20px';
    hint.style.color = '#6c757d';
    hint.style.fontStyle = 'italic';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'puzzle-input';
    input.placeholder = 'Enter the code...';
    input.id = 'puzzle-answer';
    
    const submitBtn = document.createElement('button');
    submitBtn.className = 'submit-btn';
    submitBtn.textContent = 'Unlock Letter';
    submitBtn.onclick = () => checkPuzzle(puzzle);
    
    const backBtn = document.createElement('button');
    backBtn.className = 'clickable-item';
    backBtn.textContent = '← Back';
    backBtn.style.marginTop = '20px';
    backBtn.onclick = () => {
        gameState.currentScene = 'start';
        renderScene('start');
    };
    
    puzzleDiv.appendChild(hint);
    puzzleDiv.appendChild(input);
    puzzleDiv.appendChild(document.createElement('br'));
    puzzleDiv.appendChild(submitBtn);
    puzzleDiv.appendChild(backBtn);
    
    content.appendChild(puzzleDiv);
}

// Check Puzzle Answer
function checkPuzzle(puzzle) {
    const input = document.getElementById('puzzle-answer');
    const answer = input.value.trim().toUpperCase().replace(/\s+/g, '');
    
    if (answer === puzzle.answer) {
        showMessage('✨ Correct! Unlocking your surprise...', 'success');
        setTimeout(() => {
            gameState.currentScene = 'finalReveal';
            renderScene('finalReveal');
        }, 2000);
    } else {
        showMessage('Not quite right. Keep exploring to find all the clues!', 'error');
    }
}

// Show Final Reveal
function showFinalReveal() {
    const content = document.getElementById('scene-content');
    content.innerHTML = `
        <div class="final-reveal">
            <div class="heart">❤️</div>
            <h2>To My Amazing Girlfriend</h2>
            <p>Every moment with you feels precious, and every memory we create is a treasure I hold close to my heart, Karu.</p>
            <p>From our very first date to every adventure after… From our favorite songs that speak for us, to the quiet moments where silence feels like comfort — life with you just feels right.</p>
            <p>You make my days brighter, my heart softer, and every challenge easier to face.</p>
            <p><strong>I love you, Karu — endlessly, deeply, and always.</strong></p>
            <p><strong>Forever yours. ❤️✨</strong></p>
            <div class="heart">💝</div>
            <p style="margin-top: 30px; font-size: 16px; color: #6c757d;">
                This game was made with love, just for you.
            </p>
        </div>
    `;
}

// Update Inventory Display
function updateInventory() {
    const inventoryItems = document.getElementById('inventory-items');
    inventoryItems.innerHTML = '';
    
    // Define the correct order of clues
    const clueOrder = ['HAPPY', '18TH', 'BIRTHDAY', 'MYSEXYY'];
    
    // Sort inventory based on the defined order
    const sortedInventory = gameState.inventory.sort((a, b) => {
        return clueOrder.indexOf(a) - clueOrder.indexOf(b);
    });
    
    sortedInventory.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'inventory-item';
        itemDiv.textContent = item;
        inventoryItems.appendChild(itemDiv);
    });
}

// Show Message
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = type;
}

// Start the game
initGame();
