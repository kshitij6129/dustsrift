// Input handling system
class InputManager {
    constructor() {
        this.keys = {
            left: false,
            right: false,
            up: false,
            down: false,
            enter: false,
            escape: false
        };

        this.lastInputTime = Date.now();

        this.menuNavigation = {
            selectedButton: 0, // 0 = first button, 1 = second button
            maxButtons: 1      // Only one button for single player
        };
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.handleKeyDown(e);
        });

        document.addEventListener('keyup', (e) => {
            this.handleKeyUp(e);
        });

        // Prevent arrow keys from scrolling the page
        document.addEventListener('keydown', (e) => {
            if ([37, 38, 39, 40].includes(e.keyCode)) {
                e.preventDefault();
            }
        });
    }

    handleKeyDown(e) {
        switch (e.keyCode) {
            // Arrow key controls for single player
            case 37: // Left arrow
                this.keys.left = true;
                if (window.game && window.game.state === 'playing') {
                    this.updateInputTime();
                }
                this.handleMenuNavigation('left');
                break;
            case 39: // Right arrow
                this.keys.right = true;
                if (window.game && window.game.state === 'playing') {
                    this.updateInputTime();
                }
                this.handleMenuNavigation('right');
                break;
            case 38: // Up arrow
                this.keys.up = true;
                if (window.game && window.game.state === 'playing') {
                    this.updateInputTime();
                }
                break;
            case 40: // Down arrow
                this.keys.down = true;
                if (window.game && window.game.state === 'playing') {
                    this.updateInputTime();
                }
                break;
            case 13: // Enter key
                this.keys.enter = true;
                this.updateInputTime();
                this.handleMenuAction();
                break;
            case 27: // Escape key
                this.keys.escape = true;
                this.updateInputTime();
                break;
        }
    }

    handleKeyUp(e) {
        switch (e.keyCode) {
            case 37: // Left arrow
                this.keys.left = false;
                break;
            case 39: // Right arrow
                this.keys.right = false;
                break;
            case 38: // Up arrow
                this.keys.up = false;
                break;
            case 40: // Down arrow
                this.keys.down = false;
                break;
            case 13: // Enter key
                this.keys.enter = false;
                break;
            case 27: // Escape key
                this.keys.escape = false;
                break;
        }
    }

    handleMenuNavigation(direction) {
        if (!window.game) return;

        if (window.game.state === 'menu') {
            // Only one button on menu, always select the first
            this.menuNavigation.selectedButton = 0;
        } else if (window.game.state === 'gameOver') {
            // Two buttons: Play Again (0), Back to Menu (1)
            if (direction === 'left' || direction === 'up') {
                this.menuNavigation.selectedButton =
                    (this.menuNavigation.selectedButton + this.menuNavigation.maxButtons) % (this.menuNavigation.maxButtons + 1);
            } else if (direction === 'right' || direction === 'down') {
                this.menuNavigation.selectedButton =
                    (this.menuNavigation.selectedButton + 1) % (this.menuNavigation.maxButtons + 1);
            }
        }
        this.updateButtonHighlight();
    }

    handleMenuAction() {
        if (window.game) {
            if (window.game.state === 'menu') {
                // Only Single Player
                window.game.startSinglePlayer();
            } else if (window.game.state === 'gameOver') {
                // Check which button is selected
                if (this.menuNavigation.selectedButton === 0) {
                    // Play Again
                    window.game.startSinglePlayer();
                } else if (this.menuNavigation.selectedButton === 1) {
                    // Back to Menu
                    window.game.ui.showScreen('start');
                    window.game.state = 'menu';
                    this.resetMenuNavigation();
                }
            }
        }
    }

    updateButtonHighlight() {
        // Remove previous highlights
        document.querySelectorAll('.game-button').forEach(button => {
            button.classList.remove('keyboard-selected');
        });

        // Add highlight to selected button
        if (window.game && window.game.state === 'gameOver') {
            const buttons = ['playAgainButton', 'backToMenuButton'];
            const selectedElement = document.getElementById(buttons[this.menuNavigation.selectedButton]);
            if (selectedElement) {
                selectedElement.classList.add('keyboard-selected');
            }
        } else if (window.game && window.game.state === 'menu') {
            const buttons = ['startButton'];
            const selectedElement = document.getElementById(buttons[this.menuNavigation.selectedButton]);
            if (selectedElement) {
                selectedElement.classList.add('keyboard-selected');
            }
        }
    }

    resetMenuNavigation() {
        this.menuNavigation.selectedButton = 0;
        this.updateButtonHighlight();
    }

    updateInputTime() {
        this.lastInputTime = Date.now();
    }

    hasInput() {
        return this.keys.left || this.keys.right || this.keys.up || this.keys.down;
    }

    isGameplayInput() {
        return this.keys.left || this.keys.right || this.keys.up || this.keys.down;
    }

    getIdleTime() {
        return Date.now() - this.lastInputTime;
    }

    getInput() {
        return { ...this.keys };
    }
}
