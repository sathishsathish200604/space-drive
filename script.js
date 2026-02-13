/* ============================================
   SPACE DRIVE - SCRIPT.JS
   Clean, beginner-friendly game logic
   ============================================ */

// ===== GAME CONFIGURATION =====
// Modify these values to adjust difficulty and gameplay

const CONFIG = {
    // Player settings
    playerSpeed: 8,              // How fast the player moves (pixels per frame)
    playerWidth: 40,             // Player spaceship width
    playerHeight: 50,            // Player spaceship height
    
    // Obstacle settings
    obstacleWidth: 40,           // Asteroid width
    obstacleHeight: 40,          // Asteroid height
    obstacleSpeed: 3,            // Initial falling speed of asteroids
    obstacleSpawnRate: 1500,     // Milliseconds between spawning new asteroids
    
    // Difficulty scaling
    difficultyIncrease: true,    // Set to false to disable difficulty increase
    speedIncreaseRate: 0.0005,   // How much speed increases per frame
    maxSpeed: 8,                 // Maximum obstacle speed
    
    // Score settings
    scoreIncrement: 1,           // Points earned per frame
};

// ===== GAME STATE =====
// This object holds all the current game data

const gameState = {
    isRunning: false,            // Is the game currently active?
    isPaused: false,             // Is the game paused?
    score: 0,                    // Current score
    highScore: 0,                // Best score ever
    playerX: 180,                // Player horizontal position
    obstacles: [],               // Array storing all active obstacles
    currentObstacleSpeed: CONFIG.obstacleSpeed, // Current falling speed
    animationId: null,           // ID for requestAnimationFrame
    lastObstacleTime: 0,         // Timestamp of last obstacle spawn
};

// ===== KEYBOARD INPUT =====
// Track which keys are currently pressed

const keys = {
    left: false,
    right: false,
};

// ===== DOM ELEMENTS =====
// Get references to HTML elements we'll manipulate

const gameArea = document.getElementById('game-area');
const player = document.getElementById('player');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('high-score');
const finalScoreDisplay = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over');
const startScreen = document.getElementById('start-screen');
const startButton = document.getElementById('start-btn');
const restartButton = document.getElementById('restart-btn');

// ===== INITIALIZATION =====
// Set up the game when the page loads

function init() {
    // Load high score from browser storage
    const savedHighScore = localStorage.getItem('spacedriveHighScore');
    if (savedHighScore) {
        gameState.highScore = parseInt(savedHighScore);
        highScoreDisplay.textContent = gameState.highScore;
    }
    
    // Set initial player position
    updatePlayerPosition();
    
    // Add event listeners for buttons
    startButton.addEventListener('click', startGame);
    restartButton.addEventListener('click', restartGame);
    
    // Add keyboard event listeners
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
}

// ===== KEYBOARD HANDLERS =====

function handleKeyDown(event) {
    // Detect arrow keys and A/D keys
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        keys.left = true;
    }
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        keys.right = true;
    }
}

function handleKeyUp(event) {
    // Release keys
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        keys.left = false;
    }
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        keys.right = false;
    }
}

// ===== GAME CONTROL FUNCTIONS =====

function startGame() {
    // Hide start screen
    startScreen.classList.add('hidden');
    
    // Reset game state
    gameState.isRunning = true;
    gameState.score = 0;
    gameState.playerX = 180;
    gameState.obstacles = [];
    gameState.currentObstacleSpeed = CONFIG.obstacleSpeed;
    gameState.lastObstacleTime = Date.now();
    
    // Clear existing obstacles from DOM
    const existingObstacles = document.querySelectorAll('.obstacle');
    existingObstacles.forEach(obs => obs.remove());
    
    // Update displays
    updatePlayerPosition();
    updateScore();
    
    // Start game loop
    gameLoop();
}

function restartGame() {
    // Hide game over screen
    gameOverScreen.classList.add('hidden');
    
    // Start a new game
    startGame();
}

function endGame() {
    // Stop the game
    gameState.isRunning = false;
    cancelAnimationFrame(gameState.animationId);
    
    // Update high score if needed
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        highScoreDisplay.textContent = gameState.highScore;
        
        // Save to browser storage
        localStorage.setItem('spacedriveHighScore', gameState.highScore);
    }
    
    // Show game over screen
    finalScoreDisplay.textContent = gameState.score;
    gameOverScreen.classList.remove('hidden');
}

// ===== GAME LOOP =====
// This function runs every frame (60 times per second)

function gameLoop() {
    if (!gameState.isRunning) return;
    
    // Update game logic
    updatePlayer();
    updateObstacles();
    spawnObstacles();
    checkCollisions();
    updateScore();
    
    // Increase difficulty over time
    if (CONFIG.difficultyIncrease) {
        increaseDifficulty();
    }
    
    // Request next frame
    gameState.animationId = requestAnimationFrame(gameLoop);
}

// ===== PLAYER MOVEMENT =====

function updatePlayer() {
    // Get game area boundaries
    const gameWidth = gameArea.offsetWidth;
    
    // Move player based on key input
    if (keys.left) {
        gameState.playerX -= CONFIG.playerSpeed;
    }
    if (keys.right) {
        gameState.playerX += CONFIG.playerSpeed;
    }
    
    // Keep player within boundaries
    if (gameState.playerX < 0) {
        gameState.playerX = 0;
    }
    if (gameState.playerX > gameWidth - CONFIG.playerWidth) {
        gameState.playerX = gameWidth - CONFIG.playerWidth;
    }
    
    // Update visual position
    updatePlayerPosition();
}

function updatePlayerPosition() {
    // Apply the position to the player element
    player.style.left = gameState.playerX + 'px';
}

// ===== OBSTACLE MANAGEMENT =====

function spawnObstacles() {
    const currentTime = Date.now();
    
    // Check if it's time to spawn a new obstacle
    if (currentTime - gameState.lastObstacleTime > CONFIG.obstacleSpawnRate) {
        createObstacle();
        gameState.lastObstacleTime = currentTime;
    }
}

function createObstacle() {
    // Create obstacle element
    const obstacle = document.createElement('div');
    obstacle.classList.add('obstacle');
    
    // Random horizontal position
    const gameWidth = gameArea.offsetWidth;
    const randomX = Math.random() * (gameWidth - CONFIG.obstacleWidth);
    
    // Set initial position (top of screen)
    obstacle.style.left = randomX + 'px';
    obstacle.style.top = '-50px';
    
    // Add to DOM
    gameArea.appendChild(obstacle);
    
    // Add to game state array
    gameState.obstacles.push({
        element: obstacle,
        x: randomX,
        y: -50,
    });
}

function updateObstacles() {
    const gameHeight = gameArea.offsetHeight;
    
    // Loop through all obstacles
    for (let i = gameState.obstacles.length - 1; i >= 0; i--) {
        const obstacle = gameState.obstacles[i];
        
        // Move obstacle down
        obstacle.y += gameState.currentObstacleSpeed;
        obstacle.element.style.top = obstacle.y + 'px';
        
        // Remove obstacles that went off screen
        if (obstacle.y > gameHeight) {
            obstacle.element.remove();
            gameState.obstacles.splice(i, 1);
        }
    }
}

// ===== COLLISION DETECTION =====

function checkCollisions() {
    // Get player boundaries
    const playerLeft = gameState.playerX;
    const playerRight = gameState.playerX + CONFIG.playerWidth;
    const playerTop = gameArea.offsetHeight - 30 - CONFIG.playerHeight;
    const playerBottom = gameArea.offsetHeight - 30;
    
    // Check each obstacle
    for (let obstacle of gameState.obstacles) {
        const obsLeft = obstacle.x;
        const obsRight = obstacle.x + CONFIG.obstacleWidth;
        const obsTop = obstacle.y;
        const obsBottom = obstacle.y + CONFIG.obstacleHeight;
        
        // Check if rectangles overlap (collision)
        if (
            playerLeft < obsRight &&
            playerRight > obsLeft &&
            playerTop < obsBottom &&
            playerBottom > obsTop
        ) {
            // Collision detected!
            endGame();
            return;
        }
    }
}

// ===== SCORE & DIFFICULTY =====

function updateScore() {
    // Increase score every frame
    gameState.score += CONFIG.scoreIncrement;
    scoreDisplay.textContent = Math.floor(gameState.score);
}

function increaseDifficulty() {
    // Gradually increase obstacle speed
    if (gameState.currentObstacleSpeed < CONFIG.maxSpeed) {
        gameState.currentObstacleSpeed += CONFIG.speedIncreaseRate;
    }
}

// ===== START THE GAME =====
// Initialize when page loads

window.addEventListener('load', init);
