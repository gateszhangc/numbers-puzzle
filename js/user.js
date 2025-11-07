/**
 * User System and Data Management
 * Handles user preferences, statistics, and local data storage
 */

class UserSystem {
    constructor() {
        this.userData = this.loadUserData();
        this.init();
    }
    
    init() {
        this.updateProfileDisplay();
        this.initProfileEvents();
        this.updateUserStatistics();
    }
    
    loadUserData() {
        const defaultUserData = {
            username: 'Guest Player',
            isGuest: true,
            totalGames: 0,
            bestTimes: {
                easy: null,
                medium: null,
                hard: null
            },
            achievements: [],
            joinDate: Date.now(),
            lastPlayed: null,
            preferences: {
                theme: 'light',
                sound: true,
                animations: true,
                difficulty: 'medium'
            }
        };
        
        return { ...defaultUserData, ...this.getStoredUserData() };
    }
    
    getStoredUserData() {
        return JSON.parse(localStorage.getItem('numbersPuzzleUserData') || '{}');
    }
    
    saveUserData() {
        localStorage.setItem('numbersPuzzleUserData', JSON.stringify(this.userData));
    }
    
    updateProfileDisplay() {
        // Update profile header
        const profileName = document.querySelector('.profile-info h3');
        const profileDescription = document.querySelector('.profile-info p');
        const avatar = document.querySelector('.avatar-placeholder');
        
        if (profileName) {
            profileName.textContent = this.userData.username;
        }
        
        if (profileDescription) {
            if (this.userData.isGuest) {
                profileDescription.textContent = 'Start playing to track your progress and achievements!';
            } else {
                profileDescription.textContent = `Joined ${this.formatJoinDate()} • Last played ${this.getLastPlayedString()}`;
            }
        }
        
        if (avatar) {
            // Update avatar based on user status
            if (this.userData.isGuest) {
                avatar.textContent = '👤';
            } else {
                avatar.textContent = '🎯';
            }
        }
        
        // Update register button
        const registerBtn = document.getElementById('register-btn');
        if (registerBtn) {
            if (this.userData.isGuest) {
                registerBtn.textContent = 'Create Account';
                registerBtn.style.display = 'block';
            } else {
                registerBtn.textContent = 'Edit Profile';
                registerBtn.style.display = 'block';
            }
        }
    }
    
    initProfileEvents() {
        const registerBtn = document.getElementById('register-btn');
        if (registerBtn) {
            registerBtn.addEventListener('click', () => {
                this.showRegistrationModal();
            });
        }
    }
    
    showRegistrationModal() {
        // Create a simple registration modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'registration-modal';
        
        modal.innerHTML = `
            <div class="modal-content">
                <h3>Create Your Profile</h3>
                <form id="registration-form">
                    <div class="form-group">
                        <label for="username">Username:</label>
                        <input type="text" id="username" name="username" required 
                               placeholder="Enter your username" maxlength="20">
                    </div>
                    <div class="form-group">
                        <label for="email">Email (optional):</label>
                        <input type="email" id="email" name="email" 
                               placeholder="your@email.com">
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="terms" required>
                            I agree to the Terms of Service
                        </label>
                    </div>
                    <div class="modal-actions">
                        <button type="submit" class="btn btn-primary">Create Account</button>
                        <button type="button" class="btn btn-outline" onclick="closeRegistrationModal()">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        
        // Add modal styles
        const style = document.createElement('style');
        style.textContent = `
            .form-group {
                margin-bottom: 1rem;
                text-align: left;
            }
            .form-group label {
                display: block;
                margin-bottom: 0.5rem;
                font-weight: 500;
            }
            .form-group input[type="text"],
            .form-group input[type="email"] {
                width: 100%;
                padding: 0.75rem;
                border: 1px solid #cbd5e1;
                border-radius: 6px;
                font-size: 1rem;
            }
            .form-group input[type="checkbox"] {
                margin-right: 0.5rem;
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(modal);
        
        // Show modal
        modal.classList.remove('hidden');
        
        // Handle form submission
        const form = document.getElementById('registration-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processRegistration(form);
        });
        
        // Add global function for closing modal
        window.closeRegistrationModal = () => {
            modal.remove();
        };
    }
    
    processRegistration(form) {
        const formData = new FormData(form);
        const username = formData.get('username').trim();
        const email = formData.get('email').trim();
        
        if (username.length < 3) {
            alert('Username must be at least 3 characters long.');
            return;
        }
        
        // Check if username is available
        if (this.isUsernameTaken(username)) {
            alert('This username is already taken. Please choose another one.');
            return;
        }
        
        // Update user data
        this.userData.username = username;
        this.userData.email = email;
        this.userData.isGuest = false;
        this.userData.joinDate = Date.now();
        
        // Save to storage
        this.saveUserData();
        
        // Update display
        this.updateProfileDisplay();
        this.updateUserStatistics();
        
        // Close modal
        window.closeRegistrationModal();
        
        // Show success message
        this.showNotification('Account created successfully!', 'success');
    }
    
    isUsernameTaken(username) {
        // In a real application, this would check against a server database
        // For now, we'll check local storage for simplicity
        const existingUsers = JSON.parse(localStorage.getItem('numbersPuzzleAllUsers') || '[]');
        return existingUsers.includes(username);
    }
    
    recordGameCompletion(difficulty, time, usedHint = false) {
        // Update total games count
        this.userData.totalGames++;
        this.userData.lastPlayed = Date.now();
        
        // Check if this is a personal best
        const currentBest = this.userData.bestTimes[difficulty];
        if (!currentBest || this.compareTimes(time, currentBest) < 0) {
            this.userData.bestTimes[difficulty] = time;
            this.checkAchievements(difficulty, time, true);
        } else {
            this.checkAchievements(difficulty, time, false);
        }
        
        // Check for streak achievements
        this.updateGameStreak();
        
        // Save data
        this.saveUserData();
        
        // Update display
        this.updateUserStatistics();
        this.updateProfileDisplay();
    }
    
    checkAchievements(difficulty, time, isNewRecord) {
        const achievements = this.userData.achievements;
        
        // First game achievement
        if (!achievements.includes('first_game')) {
            achievements.push('first_game');
        }
        
        // New record achievement
        if (isNewRecord && !achievements.includes(`${difficulty}_record`)) {
            achievements.push(`${difficulty}_record`);
        }
        
        // Speed achievements
        const timeInSeconds = this.timeToSeconds(time);
        const speedAchievements = {
            'speed_demon_30': 30,
            'speed_demon_60': 60,
            'speed_demon_120': 120
        };
        
        Object.entries(speedAchievements).forEach(([achievement, maxTime]) => {
            if (timeInSeconds <= maxTime && !achievements.includes(achievement)) {
                achievements.push(achievement);
            }
        });
        
        // Total games achievements
        const totalGames = this.userData.totalGames;
        const gameAchievements = {
            'dedicated_10': 10,
            'dedicated_50': 50,
            'dedicated_100': 100,
            'addicted_500': 500
        };
        
        Object.entries(gameAchievements).forEach(([achievement, minGames]) => {
            if (totalGames >= minGames && !achievements.includes(achievement)) {
                achievements.push(achievement);
            }
        });
    }
    
    updateGameStreak() {
        // Simple streak tracking based on consecutive days
        const today = new Date().toDateString();
        const lastPlayed = this.userData.lastPlayed ? new Date(this.userData.lastPlayed).toDateString() : null;
        
        if (lastPlayed === today) {
            // Already played today, no change
            return;
        }
        
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastPlayed === yesterday.toDateString()) {
            // Played yesterday, increment streak
            this.userData.currentStreak = (this.userData.currentStreak || 0) + 1;
        } else {
            // First game or missed day, reset streak
            this.userData.currentStreak = 1;
        }
        
        // Check streak achievements
        const streakAchievements = {
            'streak_3': 3,
            'streak_7': 7,
            'streak_30': 30,
            'streak_100': 100
        };
        
        Object.entries(streakAchievements).forEach(([achievement, streak]) => {
            if (this.userData.currentStreak >= streak && 
                !this.userData.achievements.includes(achievement)) {
                this.userData.achievements.push(achievement);
            }
        });
    }
    
    timeToSeconds(timeString) {
        const [minutes, seconds] = timeString.split(':').map(Number);
        return minutes * 60 + seconds;
    }
    
    compareTimes(time1, time2) {
        return this.timeToSeconds(time1) - this.timeToSeconds(time2);
    }
    
    updateUserStatistics() {
        // Update statistics display
        const elements = {
            'total-games': this.userData.totalGames,
            'best-time': this.getBestTimeOverall(),
            'global-rank': this.calculateGlobalRank(),
            'perfect-games': this.calculatePerfectGames()
        };
        
        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }
    
    getBestTimeOverall() {
        const times = Object.values(this.userData.bestTimes).filter(time => time);
        if (times.length === 0) return '--:--';
        
        return times.reduce((best, current) => {
            return this.compareTimes(current, best) < 0 ? current : best;
        });
    }
    
    calculateGlobalRank() {
        // Simulate global ranking based on total games
        // In a real application, this would come from server data
        const baseRank = 10000;
        const rankAdjustment = Math.floor(Math.random() * 1000);
        return `#${baseRank + rankAdjustment}`;
    }
    
    calculatePerfectGames() {
        // Simulate perfect games (no hints used)
        return Math.floor(this.userData.totalGames * 0.7);
    }
    
    formatJoinDate() {
        const date = new Date(this.userData.joinDate);
        const now = new Date();
        const diffTime = now - date;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 30) return `${diffDays} days ago`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
        return date.toLocaleDateString();
    }
    
    getLastPlayedString() {
        if (!this.userData.lastPlayed) return 'Never';
        
        const date = new Date(this.userData.lastPlayed);
        const now = new Date();
        const diffTime = now - date;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    }
    
    showNotification(message, type = 'info') {
        if (window.numbersPuzzleMain && window.numbersPuzzleMain.showNotification) {
            window.numbersPuzzleMain.showNotification(message, type);
        }
    }
}

// Initialize user system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.profile-main')) {
        window.userSystem = new UserSystem();
    }
});