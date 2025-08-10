// Main game class that orchestrates everything
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Game state
        this.state = 'menu'; // menu, playing, gameOver
        this.score = 0;
        this.gameStartTime = 0;
        
        // Game systems
        this.ui = new UIManager();
        this.input = new InputManager();
        this.ship = new Ship(this.canvas.width / 2, this.canvas.height / 2);
        this.asteroids = new AsteroidSystem(this.canvas);
        this.starfield = new Starfield(this.canvas);
        
        // Removed idle death/self-destruct system
        
        // Game loop
        this.lastTime = 0;
        this.setupGame();
        this.gameLoop();
    }

    setupGame() {
        // Initial screen
        this.ui.showScreen('start');
        this.state = 'menu';
        
        // Make game instance globally accessible for input manager
        window.game = this;
        
        // Initialize keyboard navigation
        this.input.resetMenuNavigation();
    }

    startSinglePlayer() {
        this.state = 'playing';
        this.score = 0;
        this.gameStartTime = Date.now();
        
        // Reset single ship
        this.ship = new Ship(this.canvas.width / 2, this.canvas.height / 2, 0);
        this.asteroids.reset();
        
        // Reset input timer
        this.input.updateInputTime();
        
        // Show game screen and hide score display for single player
        this.ui.showScreen('game');
        document.getElementById('scoreDisplay').style.display = 'block';
    }

    resetMenuNavigation() {
        this.input.resetMenuNavigation();
    }

    update(deltaTime) {
        if (this.state !== 'playing') return;
        this.updateSinglePlayer(deltaTime);
    }

    updateSinglePlayer(deltaTime) {
        // Update score
        this.score = Math.floor((Date.now() - this.gameStartTime) / 1000);
        this.ui.updateScore(this.score);

        // Get input and update ship
        const inputState = this.input.getInput();
        this.ship.update(inputState, this.canvas);

        // Update asteroids
        this.asteroids.update(this.ship.x, this.ship.y);

        // Update starfield with ship velocity for parallax
        this.starfield.update(this.ship.vx, this.ship.vy);

        // Check collisions
        if (this.asteroids.checkCollision(this.ship)) {
            this.gameOver();
        }
    }

    // Removed checkIdleDeath and all self-destruct/idle warning logic

    gameOver() {
        this.state = 'gameOver';
        this.ui.showFinalScore(this.score);
        this.ui.showScreen('end');
        this.input.resetMenuNavigation();
    }

    draw() {
        // Enhanced background with gradient
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, Math.max(this.canvas.width, this.canvas.height)
        );
        gradient.addColorStop(0, '#000818');
        gradient.addColorStop(0.5, '#000412');
        gradient.addColorStop(1, '#000000');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.state === 'playing') {
            // Draw starfield
            this.starfield.draw(this.ctx);
            
            // Draw asteroids
            this.asteroids.draw(this.ctx);
            
            // Draw ship
            this.ship.draw(this.ctx);
            
            // Add subtle scan lines effect
            this.drawScanLines();
        }
    }

    drawScanLines() {
        const time = Date.now() * 0.001;
        this.ctx.strokeStyle = `rgba(0, 255, 255, ${0.05 + Math.sin(time) * 0.02})`;
        this.ctx.lineWidth = 1;
        this.ctx.globalCompositeOperation = 'screen';
        
        for (let y = 0; y < this.canvas.height; y += 4) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
        
        this.ctx.globalCompositeOperation = 'source-over';
    }

    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Update and draw
        this.update(deltaTime);
        this.draw();

        // Continue loop
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// Start the game when page loads
window.addEventListener('load', () => {
    new Game();
});
