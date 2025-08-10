// UI management system
class UIManager {
    constructor() {
        this.elements = {
            startScreen: document.getElementById('startScreen'),
            gameScreen: document.getElementById('gameScreen'),
            endScreen: document.getElementById('endScreen'),
            startButton: document.getElementById('startButton'),
            playAgainButton: document.getElementById('playAgainButton'),
            backToMenuButton: document.getElementById('backToMenuButton'),
            scoreDisplay: document.getElementById('scoreDisplay'),
            finalScore: document.getElementById('finalScore')
            // Removed idleWarning and warningTimer
        };

        this.currentScreen = 'start';
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.elements.startButton.addEventListener('click', () => {
            this.emit('startGame');
        });

        this.elements.playAgainButton.addEventListener('click', () => {
            this.emit('startGame');
        });

        this.elements.backToMenuButton.addEventListener('click', () => {
            this.showScreen('start');
            if (window.game) {
                window.game.state = 'menu';
                window.game.input.resetMenuNavigation();
            }
        });
    }

    showScreen(screenName) {
        // Hide all screens
        Object.values(this.elements).forEach(element => {
            if (element && element.classList && element.classList.contains('screen')) {
                element.classList.remove('active');
            }
        });

        // Show target screen
        const screenMap = {
            'start': this.elements.startScreen,
            'game': this.elements.gameScreen,
            'end': this.elements.endScreen
        };

        if (screenMap[screenName]) {
            screenMap[screenName].classList.add('active');
            this.currentScreen = screenName;
        }
    }

    updateScore(seconds) {
        this.elements.scoreDisplay.textContent = `Score: ${seconds}`;
    }

    showFinalScore(seconds) {
        this.elements.finalScore.textContent = `Final Score: ${seconds}`;
    }

    // Removed showIdleWarning and hideIdleWarning

    // Simple event system
    emit(eventName, data) {
        if (this.eventHandlers && this.eventHandlers[eventName]) {
            this.eventHandlers[eventName](data);
        }
    }

    on(eventName, handler) {
        if (!this.eventHandlers) {
            this.eventHandlers = {};
        }
        this.eventHandlers[eventName] = handler;
    }
}
