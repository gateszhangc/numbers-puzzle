/**
 * Numbers Puzzle Game - Core Game Logic
 * Implements the main game functionality with local storage for persistence
 */

class NumbersPuzzleGame {
    constructor() {
        this.currentGame = null;
        this.gameTimer = null;
        this.startTime = null;
        this.selectedCell = null;
        this.selectedNumber = null;
        this.gameBoard = null;
        this.difficulty = 'medium';
        this.size = 4;
        
        // Load saved data
        this.loadUserData();
        
        // Initialize event listeners
        this.initEventListeners();
    }
    
    initEventListeners() {
        // Difficulty selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectDifficulty(e.target.closest('.difficulty-btn'));
            });
        });
        
        // Number selection
        document.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectNumber(parseInt(e.target.dataset.number) || 'erase');
            });
        });
        
        // Game controls
        const newGameBtn = document.getElementById('new-game-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const hintBtn = document.getElementById('hint-btn');
        const checkBtn = document.getElementById('check-solution-btn');
        const giveUpBtn = document.getElementById('give-up-btn');
        
        if (newGameBtn) newGameBtn.addEventListener('click', () => this.newGame());
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.togglePause());
        if (hintBtn) hintBtn.addEventListener('click', () => this.giveHint());
        if (checkBtn) checkBtn.addEventListener('click', () => this.checkSolution());
        if (giveUpBtn) giveUpBtn.addEventListener('click', () => this.giveUp());
        
        // Modal controls
        const closeModalBtn = document.getElementById('close-modal-btn');
        const playAgainBtn = document.getElementById('play-again-btn');
        const shareScoreBtn = document.getElementById('share-score-btn');
        const saveScoreBtn = document.getElementById('save-score-btn');
        
        if (closeModalBtn) closeModalBtn.addEventListener('click', () => this.closeModal());
        if (playAgainBtn) playAgainBtn.addEventListener('click', () => this.newGame());
        if (shareScoreBtn) shareScoreBtn.addEventListener('click', () => this.shareScore());
        if (saveScoreBtn) saveScoreBtn.addEventListener('click', () => this.saveScore());
    }
    
    selectDifficulty(btn) {
        // Remove active class from all buttons
        document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
        
        // Add active class to selected button
        btn.classList.add('active');
        
        // Get difficulty data
        this.difficulty = btn.dataset.difficulty;
        this.size = parseInt(btn.dataset.size);
        
        // Update game setup section
        const gameSetup = document.getElementById('game-setup');
        const gameArea = document.getElementById('game-area');
        
        if (gameSetup && gameArea) {
            gameSetup.style.display = 'none';
            gameArea.style.display = 'block';
        }
        
        // Start new game
        this.newGame();
    }
    
    newGame() {
        this.currentGame = this.generatePuzzle(this.size);
        this.startTime = Date.now();
        this.selectedCell = null;
        this.selectedNumber = null;
        
        // Update UI
        this.updateGameInfo();
        this.renderGameBoard();
        this.updatePersonalRecords();
        
        // Start timer
        this.startTimer();
        
        // Hide modal if open
        this.closeModal();
    }
    
    generatePuzzle(size) {
        // Generate a solved grid
        const grid = this.generateSolvedGrid(size);
        
        // Create puzzle by removing some numbers
        const puzzle = this.createPuzzleFromSolution(grid, size);
        
        return {
            solution: grid,
            puzzle: puzzle,
            size: size,
            filledCells: this.countFilledCells(puzzle)
        };
    }
    
    generateSolvedGrid(size) {
        const grid = Array(size).fill().map(() => Array(size).fill(0));
        
        // For a numbers puzzle (Latin square), we need each row and column to contain 1-size
        for (let row = 0; row < size; row++) {
            for (let col = 0; col < size; col++) {
                grid[row][col] = ((row + col) % size) + 1;
            }
        }
        
        // Shuffle rows and columns to create different patterns
        this.shuffleGrid(grid, size);
        
        return grid;
    }
    
    shuffleGrid(grid, size) {
        // Shuffle rows
        const rows = Array.from({length: size}, (_, i) => i);
        this.shuffleArray(rows);
        
        // Shuffle columns
        const cols = Array.from({length: size}, (_, i) => i);
        this.shuffleArray(cols);
        
        // Apply shuffles
        const newGrid = Array(size).fill().map(() => Array(size).fill(0));
        
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                newGrid[i][j] = grid[rows[i]][cols[j]];
            }
        }
        
        // Copy back
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                grid[i][j] = newGrid[i][j];
            }
        }
    }
    
    createPuzzleFromSolution(solution, size) {
        const puzzle = solution.map(row => [...row]);
        const cellsToRemove = Math.floor(size * size * 0.4); // Remove 40% of cells
        
        let removed = 0;
        const positions = [];
        
        // Create list of all positions
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                positions.push([i, j]);
            }
        }
        
        // Shuffle positions and remove some
        this.shuffleArray(positions);
        
        for (let i = 0; i < cellsToRemove && i < positions.length; i++) {
            const [row, col] = positions[i];
            puzzle[row][col] = 0;
            removed++;
        }
        
        return puzzle;
    }
    
    countFilledCells(puzzle) {
        let count = 0;
        for (let row of puzzle) {
            for (let cell of row) {
                if (cell !== 0) count++;
            }
        }
        return count;
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    renderGameBoard() {
        if (!this.currentGame) return;
        
        const gameBoard = document.getElementById('game-board');
        if (!gameBoard) return;
        
        // Clear existing content
        gameBoard.innerHTML = '';
        
        // Set board class based on difficulty
        gameBoard.className = `game-board ${this.difficulty}`;
        
        // Create cells
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const cell = document.createElement('div');
                cell.className = 'game-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.setAttribute('role', 'gridcell');
                cell.setAttribute('tabindex', '0');
                
                const value = this.currentGame.puzzle[row][col];
                if (value !== 0) {
                    cell.textContent = value;
                    cell.classList.add('filled');
                    if (this.isPreFilled(row, col)) {
                        cell.classList.add('pre-filled');
                    }
                }
                
                cell.addEventListener('click', () => this.selectCell(row, col));
                cell.addEventListener('keydown', (e) => this.handleCellKeydown(e, row, col));
                
                gameBoard.appendChild(cell);
            }
        }
    }
    
    isPreFilled(row, col) {
        // For simplicity, consider cells that were not removed as pre-filled
        return this.currentGame.puzzle[row][col] === this.currentGame.solution[row][col] && 
               this.currentGame.puzzle[row][col] !== 0;
    }
    
    selectCell(row, col) {
        // Remove previous selection
        if (this.selectedCell) {
            const prevCell = document.querySelector(`[data-row="${this.selectedCell.row}"][data-col="${this.selectedCell.col}"]`);
            if (prevCell) prevCell.classList.remove('selected');
        }
        
        // Select new cell
        this.selectedCell = { row, col };
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell) {
            cell.classList.add('selected');
            cell.focus();
        }
        
        // Auto-place selected number if available
        if (this.selectedNumber !== null) {
            this.placeNumber(row, col, this.selectedNumber);
        }
    }
    
    selectNumber(number) {
        // Remove previous number selection
        document.querySelectorAll('.number-btn').forEach(btn => btn.classList.remove('selected'));
        
        // Select new number
        this.selectedNumber = number;
        const btn = document.querySelector(`[data-number="${number}"]`);
        if (btn) btn.classList.add('selected');
        
        // Auto-place if cell is selected
        if (this.selectedCell && number !== 'erase') {
            this.placeNumber(this.selectedCell.row, this.selectedCell.col, number);
        }
    }
    
    placeNumber(row, col, number) {
        if (!this.currentGame) return;
        
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (!cell || cell.classList.contains('pre-filled')) return;
        
        if (number === 'erase') {
            this.currentGame.puzzle[row][col] = 0;
            cell.textContent = '';
            cell.classList.remove('filled', 'error', 'hint');
        } else {
            this.currentGame.puzzle[row][col] = number;
            cell.textContent = number;
            cell.classList.add('filled');
        }
        
        // Remove error highlighting
        cell.classList.remove('error', 'hint');
        
        // Check for completion
        this.checkCompletion();
        
        // Update progress
        this.updateProgress();
    }
    
    checkCompletion() {
        if (!this.currentGame) return;
        
        // Check if puzzle is solved
        let isComplete = true;
        let isCorrect = true;
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.currentGame.puzzle[row][col] === 0) {
                    isComplete = false;
                } else if (this.currentGame.puzzle[row][col] !== this.currentGame.solution[row][col]) {
                    isCorrect = false;
                }
            }
        }
        
        if (isComplete && isCorrect) {
            this.completeGame();
        } else if (isComplete) {
            // Puzzle is complete but incorrect
            this.highlightErrors();
        }
    }
    
    completeGame() {
        this.stopTimer();
        
        const time = this.formatTime(Date.now() - this.startTime);
        const finalTimeEl = document.getElementById('final-time');
        const finalDifficultyEl = document.getElementById('final-difficulty');
        
        if (finalTimeEl) finalTimeEl.textContent = time;
        if (finalDifficultyEl) finalDifficultyEl.textContent = this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1);
        
        // Show completion modal
        this.showModal('completion-modal');
        
        // Save personal best
        this.savePersonalBest(time);
    }
    
    highlightErrors() {
        // Highlight incorrect cells
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                if (cell && this.currentGame.puzzle[row][col] !== 0 && 
                    this.currentGame.puzzle[row][col] !== this.currentGame.solution[row][col]) {
                    cell.classList.add('error');
                }
            }
        }
        
        // Remove error highlighting after 2 seconds
        setTimeout(() => {
            document.querySelectorAll('.game-cell.error').forEach(cell => {
                cell.classList.remove('error');
            });
        }, 2000);
    }
    
    giveHint() {
        if (!this.selectedCell) {
            // Find first empty cell
            for (let row = 0; row < this.size; row++) {
                for (let col = 0; col < this.size; col++) {
                    if (this.currentGame.puzzle[row][col] === 0) {
                        this.selectCell(row, col);
                        return;
                    }
                }
            }
        }
        
        // Give hint for selected cell
        const { row, col } = this.selectedCell;
        const correctNumber = this.currentGame.solution[row][col];
        
        this.placeNumber(row, col, correctNumber);
        
        // Highlight the hinted cell
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell) {
            cell.classList.add('hint');
            setTimeout(() => cell.classList.remove('hint'), 3000);
        }
    }
    
    checkSolution() {
        this.checkCompletion();
    }
    
    giveUp() {
        if (confirm('Are you sure you want to give up? Your progress will be lost.')) {
            this.newGame();
        }
    }
    
    updateGameInfo() {
        const gameTitle = document.getElementById('game-title');
        const gameDifficulty = document.getElementById('game-difficulty');
        
        if (gameTitle) gameTitle.textContent = `Numbers Puzzle - ${this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1)}`;
        if (gameDifficulty) gameDifficulty.textContent = this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1);
    }
    
    updateProgress() {
        const currentFilled = this.countFilledCells(this.currentGame.puzzle);
        const totalCells = this.size * this.size;
        const percentage = Math.round((currentFilled / totalCells) * 100);
        
        const progressEl = document.getElementById('game-progress');
        if (progressEl) progressEl.textContent = `${percentage}%`;
    }
    
    startTimer() {
        this.gameTimer = setInterval(() => {
            const time = this.formatTime(Date.now() - this.startTime);
            const timerEl = document.getElementById('game-timer');
            if (timerEl) timerEl.textContent = time;
        }, 1000);
        
        // Update immediately
        this.updateGameInfo();
    }
    
    stopTimer() {
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
    }
    
    togglePause() {
        const pauseBtn = document.getElementById('pause-btn');
        if (this.gameTimer) {
            this.stopTimer();
            if (pauseBtn) pauseBtn.textContent = 'Resume';
        } else {
            this.startTimer();
            if (pauseBtn) pauseBtn.textContent = 'Pause';
        }
    }
    
    formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    handleCellKeydown(e, row, col) {
        const key = e.key;
        
        if (key >= '1' && key <= '9') {
            const number = parseInt(key);
            if (number <= this.size) {
                this.placeNumber(row, col, number);
            }
        } else if (key === 'Backspace' || key === 'Delete') {
            this.placeNumber(row, col, 'erase');
        } else if (key === 'ArrowUp' && row > 0) {
            this.selectCell(row - 1, col);
        } else if (key === 'ArrowDown' && row < this.size - 1) {
            this.selectCell(row + 1, col);
        } else if (key === 'ArrowLeft' && col > 0) {
            this.selectCell(row, col - 1);
        } else if (key === 'ArrowRight' && col < this.size - 1) {
            this.selectCell(row, col + 1);
        }
    }
    
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
        }
    }
    
    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }
    
    shareScore() {
        if (navigator.share) {
            const time = this.formatTime(Date.now() - this.startTime);
            navigator.share({
                title: 'Numbers Puzzle Score',
                text: `I just completed a ${this.difficulty} numbers puzzle in ${time}!`,
                url: window.location.href
            });
        } else {
            // Fallback for browsers that don't support Web Share API
            const time = this.formatTime(Date.now() - this.startTime);
            const text = `I just completed a ${this.difficulty} numbers puzzle in ${time}! Play at ${window.location.href}`;
            navigator.clipboard.writeText(text).then(() => {
                alert('Score copied to clipboard!');
            });
        }
    }
    
    saveScore() {
        const time = this.formatTime(Date.now() - this.startTime);
        const gameRecord = {
            difficulty: this.difficulty,
            time: time,
            timestamp: Date.now(),
            size: this.size
        };
        
        // Save to localStorage
        const savedGames = JSON.parse(localStorage.getItem('numbersPuzzleGames') || '[]');
        savedGames.push(gameRecord);
        
        // Keep only last 50 games
        if (savedGames.length > 50) {
            savedGames.splice(0, savedGames.length - 50);
        }
        
        localStorage.setItem('numbersPuzzleGames', JSON.stringify(savedGames));
        
        // Update personal records
        this.updatePersonalRecords();
        
        alert('Score saved successfully!');
    }
    
    savePersonalBest(time) {
        const personalBests = this.getPersonalBests();
        const currentBest = personalBests[this.difficulty];
        
        if (!currentBest || this.compareTimes(time, currentBest) < 0) {
            personalBests[this.difficulty] = time;
            localStorage.setItem('numbersPuzzlePersonalBests', JSON.stringify(personalBests));
        }
    }
    
    updatePersonalRecords() {
        const personalBests = this.getPersonalBests();
        
        ['easy', 'medium', 'hard'].forEach(difficulty => {
            const recordEl = document.getElementById(`${difficulty}-record`);
            if (recordEl) {
                recordEl.textContent = personalBests[difficulty] || '--:--';
            }
        });
    }
    
    getPersonalBests() {
        return JSON.parse(localStorage.getItem('numbersPuzzlePersonalBests') || '{}');
    }
    
    compareTimes(time1, time2) {
        const [min1, sec1] = time1.split(':').map(Number);
        const [min2, sec2] = time2.split(':').map(Number);
        return (min1 * 60 + sec1) - (min2 * 60 + sec2);
    }
    
    loadUserData() {
        // Load any saved user preferences or data
        this.updatePersonalRecords();
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.numbersPuzzleGame = new NumbersPuzzleGame();
});