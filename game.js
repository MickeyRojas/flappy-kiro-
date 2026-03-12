// Flappy Kiro - Game Configuration
const CONFIG = {
    canvas: { width: 800, height: 600 },
    gravity: 0.3,
    jumpStrength: -6,
    maxVelocity: 10,
    minVelocity: -10,
    player: { width: 30, height: 30, startX: 100, startY: 250 },
    wall: { width: 50, spacing: 200, speed: 2, gapSize: 100 },
    autoRestartDelay: 2000,
    colors: { bg: '#87CEEB', ground: '#8B4513', wall: '#2ecc71', score: '#ffffff' }
};

// Game State
let gameState = 'START';
let score = 0;
let canvas, ctx;
let player, walls = [];
let ghostySprite, useFallbackGraphics = false;
let jumpAudio, gameOverAudio, audioEnabled = true;
let gameOverTimer = 0;

// Player Component
class Player {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.x = CONFIG.player.startX;
        this.y = CONFIG.player.startY;
        this.velocity = 0;
    }
    
    update() {
        this.velocity += CONFIG.gravity;
        this.velocity = Math.max(CONFIG.minVelocity, Math.min(CONFIG.maxVelocity, this.velocity));
        this.y += this.velocity;
        this.y = Math.max(0, Math.min(CONFIG.canvas.height - CONFIG.player.height, this.y));
    }
    
    jump() {
        this.velocity = CONFIG.jumpStrength;
    }
    
    getBounds() {
        return { x: this.x, y: this.y, width: CONFIG.player.width, height: CONFIG.player.height };
    }
}

// Wall Component
class Wall {
    constructor(x) {
        this.x = x;
        this.width = CONFIG.wall.width;
        this.gapSize = CONFIG.wall.gapSize;
        this.gapY = Math.random() * (CONFIG.canvas.height - this.gapSize) + this.gapSize / 2;
        this.passed = false;
    }
    
    update() {
        this.x -= CONFIG.wall.speed;
    }
    
    isOffScreen() {
        return this.x + this.width < 0;
    }
    
    checkPassed(playerX) {
        if (!this.passed && playerX > this.x + this.width) {
            this.passed = true;
            return true;
        }
        return false;
    }
    
    getBounds() {
        const topHeight = this.gapY - this.gapSize / 2;
        const bottomY = this.gapY + this.gapSize / 2;
        return {
            top: { x: this.x, y: 0, width: this.width, height: topHeight },
            bottom: { x: this.x, y: bottomY, width: this.width, height: CONFIG.canvas.height - bottomY }
        };
    }
}

// Renderer Component
const Renderer = {
    clear() {
        ctx.clearRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
    },
    
    drawBackground() {
        ctx.fillStyle = CONFIG.colors.bg;
        ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
    },
    
    drawGround() {
        ctx.fillStyle = CONFIG.colors.ground;
        ctx.fillRect(0, CONFIG.canvas.height - 50, CONFIG.canvas.width, 50);
    },
    
    drawPlayer() {
        if (useFallbackGraphics || !ghostySprite.complete) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(player.x, player.y, CONFIG.player.width, CONFIG.player.height);
        } else {
            ctx.drawImage(ghostySprite, player.x, player.y, CONFIG.player.width, CONFIG.player.height);
        }
    },
    
    drawWall(wall) {
        const bounds = wall.getBounds();
        ctx.fillStyle = CONFIG.colors.wall;
        ctx.fillRect(bounds.top.x, bounds.top.y, bounds.top.width, bounds.top.height);
        ctx.fillRect(bounds.bottom.x, bounds.bottom.y, bounds.bottom.width, bounds.bottom.height);
    },
    
    drawScore() {
        ctx.fillStyle = CONFIG.colors.score;
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(score.toString(), CONFIG.canvas.width / 2, 60);
        ctx.fillText(score.toString(), CONFIG.canvas.width / 2, 60);
    },
    
    drawStartScreen() {
        this.clear();
        this.drawBackground();
        this.drawGround();
        this.drawPlayer();
        
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Flappy Kiro', CONFIG.canvas.width / 2, 200);
        ctx.font = '24px Arial';
        ctx.fillText('Press SPACE to start', CONFIG.canvas.width / 2, 250);
    },
    
    drawGameOver() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', CONFIG.canvas.width / 2, 250);
        ctx.font = '32px Arial';
        ctx.fillText('Score: ' + score, CONFIG.canvas.width / 2, 310);
        ctx.font = '20px Arial';
        ctx.fillText('Restarting...', CONFIG.canvas.width / 2, 360);
    }
};

// Collision Detector Component
const CollisionDetector = {
    checkWallCollision(wall) {
        const pBounds = player.getBounds();
        const wBounds = wall.getBounds();
        
        // Check top wall
        if (this.boxCollision(pBounds, wBounds.top)) return true;
        // Check bottom wall
        if (this.boxCollision(pBounds, wBounds.bottom)) return true;
        
        return false;
    },
    
    boxCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    },
    
    checkGroundCollision() {
        return player.y + CONFIG.player.height >= CONFIG.canvas.height - 50;
    },
    
    checkCeilingCollision() {
        return player.y <= 0;
    }
};

// Audio Manager Component
const AudioManager = {
    init() {
        try {
            jumpAudio = new Audio('assets/jump.wav');
            gameOverAudio = new Audio('assets/game_over.wav');
            
            jumpAudio.onerror = () => {
                console.warn('Jump audio failed to load');
                audioEnabled = false;
            };
            gameOverAudio.onerror = () => {
                console.warn('Game over audio failed to load');
                audioEnabled = false;
            };
        } catch (e) {
            console.warn('Audio initialization failed:', e);
            audioEnabled = false;
        }
    },
    
    playJump() {
        if (audioEnabled && jumpAudio) {
            jumpAudio.currentTime = 0;
            jumpAudio.play().catch(e => console.warn('Jump sound failed:', e));
        }
    },
    
    playGameOver() {
        if (audioEnabled && gameOverAudio) {
            gameOverAudio.currentTime = 0;
            gameOverAudio.play().catch(e => console.warn('Game over sound failed:', e));
        }
    }
};

// Input Handler Component
const InputHandler = {
    init() {
        document.addEventListener('keydown', this.handleKeyPress.bind(this));
    },
    
    handleKeyPress(event) {
        if (event.code !== 'Space') return;
        
        event.preventDefault();
        
        if (gameState === 'START') {
            GameEngine.start();
        } else if (gameState === 'PLAYING') {
            player.jump();
            AudioManager.playJump();
        }
    }
};

// Game Engine Component
const GameEngine = {
    init() {
        canvas = document.getElementById('gameCanvas');
        ctx = canvas.getContext('2d');
        
        if (!ctx) {
            document.body.innerHTML = '<div style="text-align:center;padding:50px;">Your browser does not support HTML5 Canvas. Please use a modern browser.</div>';
            return;
        }
        
        player = new Player();
        AudioManager.init();
        InputHandler.init();
        
        this.loadAssets();
    },
    
    loadAssets() {
        ghostySprite = new Image();
        ghostySprite.src = 'assets/ghosty.png';
        
        ghostySprite.onerror = () => {
            console.warn('Sprite failed to load, using fallback graphics');
            useFallbackGraphics = true;
        };
        
        ghostySprite.onload = () => {
            Renderer.drawStartScreen();
            this.gameLoop();
        };
        
        // Start even if sprite fails
        setTimeout(() => {
            if (!ghostySprite.complete) {
                useFallbackGraphics = true;
                Renderer.drawStartScreen();
                this.gameLoop();
            }
        }, 1000);
    },
    
    start() {
        gameState = 'PLAYING';
        score = 0;
        walls = [];
        player.reset();
        this.spawnWall();
    },
    
    update() {
        player.update();
        
        walls.forEach(wall => wall.update());
        walls = walls.filter(wall => !wall.isOffScreen());
        
        if (walls.length === 0 || walls[walls.length - 1].x <= CONFIG.canvas.width - CONFIG.wall.spacing) {
            this.spawnWall();
        }
        
        if (this.checkCollisions()) {
            this.gameOver();
            return;
        }
        
        this.updateScore();
    },
    
    render() {
        Renderer.clear();
        Renderer.drawBackground();
        Renderer.drawGround();
        walls.forEach(wall => Renderer.drawWall(wall));
        Renderer.drawPlayer();
        Renderer.drawScore();
    },
    
    gameLoop() {
        try {
            if (gameState === 'PLAYING') {
                this.update();
                this.render();
            } else if (gameState === 'START') {
                Renderer.drawStartScreen();
            } else if (gameState === 'GAME_OVER') {
                gameOverTimer += 16;
                if (gameOverTimer >= CONFIG.autoRestartDelay) {
                    gameOverTimer = 0;
                    gameState = 'START';
                    Renderer.drawStartScreen();
                }
            }
            
            requestAnimationFrame(() => this.gameLoop());
        } catch (error) {
            console.error('Game error:', error);
            ctx.fillStyle = '#000000';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('An error occurred. Please refresh the page.', CONFIG.canvas.width / 2, CONFIG.canvas.height / 2);
        }
    },
    
    spawnWall() {
        walls.push(new Wall(CONFIG.canvas.width));
    },
    
    checkCollisions() {
        for (let wall of walls) {
            if (CollisionDetector.checkWallCollision(wall)) return true;
        }
        if (CollisionDetector.checkGroundCollision()) return true;
        if (CollisionDetector.checkCeilingCollision()) return true;
        return false;
    },
    
    updateScore() {
        walls.forEach(wall => {
            if (wall.checkPassed(player.x)) {
                score++;
            }
        });
    },
    
    gameOver() {
        gameState = 'GAME_OVER';
        AudioManager.playGameOver();
        Renderer.drawGameOver();
    }
};

// Initialize game when page loads
window.onload = () => {
    GameEngine.init();
};
