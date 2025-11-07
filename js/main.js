/**
 * Main JavaScript functionality for Numbers Puzzle website
 * Handles navigation, user interface interactions, and general site functionality
 */

class NumbersPuzzleMain {
    constructor() {
        this.init();
    }
    
    init() {
        this.initNavigation();
        this.initSmoothScrolling();
        this.initAnimations();
        this.loadPageData();
        this.initAccessibility();
    }
    
    initNavigation() {
        // Mobile menu toggle
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                navToggle.classList.toggle('active');
                
                // Update aria-expanded for accessibility
                const isExpanded = navMenu.classList.contains('active');
                navToggle.setAttribute('aria-expanded', isExpanded);
            });
        }
        
        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                if (navMenu) navMenu.classList.remove('active');
                if (navToggle) navToggle.classList.remove('active');
            });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (navMenu && navToggle && 
                !navMenu.contains(e.target) && 
                !navToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        });
    }
    
    initSmoothScrolling() {
        // Handle smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
    
    initAnimations() {
        // Intersection Observer for fade-in animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe elements that should animate
        document.querySelectorAll('.feature-card, .step, .stat, .winner-card, .help-section, .about-section').forEach(el => {
            observer.observe(el);
        });
    }
    
    loadPageData() {
        // Load dynamic content based on current page
        const currentPage = this.getCurrentPage();
        
        switch (currentPage) {
            case 'index':
                this.loadHomePageData();
                break;
            case 'leaderboard':
                this.loadLeaderboardData();
                break;
            case 'profile':
                this.loadProfileData();
                break;
        }
    }
    
    getCurrentPage() {
        const path = window.location.pathname;
        const page = path.split('/').pop().split('.')[0];
        return page || 'index';
    }
    
    loadHomePageData() {
        // Animate statistics counters
        this.animateCounters();
        
        // Load recent winners (mock data for now)
        this.loadRecentWinners();
    }
    
    animateCounters() {
        const counters = [
            { id: 'total-players', target: 10000, suffix: '+' },
            { id: 'puzzles-solved', target: 50000, suffix: '+' },
            { id: 'average-rating', target: 4.8, suffix: '/5' }
        ];
        
        counters.forEach(counter => {
            const element = document.getElementById(counter.id);
            if (element) {
                this.animateCounter(element, 0, counter.target, counter.suffix, 2000);
            }
        });
    }
    
    animateCounter(element, start, end, suffix, duration) {
        const startTime = performance.now();
        const range = end - start;
        
        const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth animation
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (range * easeOutCubic));
            
            element.textContent = current + suffix;
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = end + suffix;
            }
        };
        
        requestAnimationFrame(updateCounter);
    }
    
    loadRecentWinners() {
        // In a real application, this would fetch data from an API
        // For now, we'll use the static data already in the HTML
    }
    
    loadLeaderboardData() {
        // Initialize leaderboard functionality
        this.initLeaderboardTabs();
        this.initTimeFilter();
        this.initRefreshButton();
    }
    
    initLeaderboardTabs() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const leaderboardTable = document.querySelector('.table-body');
        
        if (tabButtons.length === 0) return;
        
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Remove active class from all tabs
                tabButtons.forEach(tab => tab.classList.remove('active'));
                // Add active class to clicked tab
                button.classList.add('active');
                
                // Update leaderboard content
                const difficulty = button.dataset.difficulty;
                this.updateLeaderboardContent(difficulty);
            });
        });
    }
    
    updateLeaderboardContent(difficulty) {
        // In a real application, this would fetch data from an API
        // For now, we'll just update the header text
        const header = document.querySelector('.leaderboard-header h3');
        if (header) {
            const difficultyText = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
            header.textContent = `Top Players - ${difficultyText} Difficulty`;
        }
    }
    
    initTimeFilter() {
        const timeFilter = document.querySelector('.time-filter');
        if (timeFilter) {
            timeFilter.addEventListener('change', () => {
                // In a real application, this would filter the leaderboard data
                console.log('Time filter changed to:', timeFilter.value);
            });
        }
    }
    
    initRefreshButton() {
        const refreshBtn = document.getElementById('refresh-leaderboard');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                // Add loading state
                refreshBtn.textContent = 'Refreshing...';
                refreshBtn.disabled = true;
                
                // Simulate API call
                setTimeout(() => {
                    refreshBtn.textContent = 'Refresh';
                    refreshBtn.disabled = false;
                    // In a real application, this would refresh the leaderboard data
                }, 1000);
            });
        }
    }
    
    loadProfileData() {
        // Load user profile data
        this.loadUserStatistics();
        this.loadPersonalRecords();
        this.loadRecentGames();
    }
    
    loadUserStatistics() {
        // In a real application, this would fetch user statistics from an API
        const savedGames = JSON.parse(localStorage.getItem('numbersPuzzleGames') || '[]');
        const personalBests = JSON.parse(localStorage.getItem('numbersPuzzlePersonalBests') || '{}');
        
        // Update statistics display
        this.updateElementText('total-games', savedGames.length);
        this.updateElementText('best-time', this.getBestTime(personalBests) || '--:--');
        this.updateElementText('perfect-games', savedGames.filter(game => 
            this.isPerfectGame(game)
        ).length);
    }
    
    updateElementText(id, text) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = text;
        }
    }
    
    getBestTime(personalBests) {
        const times = Object.values(personalBests).filter(time => time);
        if (times.length === 0) return null;
        
        return times.reduce((best, current) => {
            return this.compareTimes(current, best) < 0 ? current : best;
        });
    }
    
    isPerfectGame(game) {
        // In a real application, this would check if the game was completed without hints
        return true; // Simplified for demo
    }
    
    compareTimes(time1, time2) {
        const [min1, sec1] = time1.split(':').map(Number);
        const [min2, sec2] = time2.split(':').map(Number);
        return (min1 * 60 + sec1) - (min2 * 60 + sec2);
    }
    
    loadPersonalRecords() {
        const personalBests = JSON.parse(localStorage.getItem('numbersPuzzlePersonalBests') || '{}');
        
        Object.entries(personalBests).forEach(([difficulty, time]) => {
            const recordEl = document.getElementById(`${difficulty}-record`);
            if (recordEl) {
                recordEl.textContent = time;
            }
        });
    }
    
    loadRecentGames() {
        const savedGames = JSON.parse(localStorage.getItem('numbersPuzzleGames') || '[]');
        const recentGamesContainer = document.querySelector('.recent-games-list');
        
        if (recentGamesContainer) {
            // Display last 5 games
            const games = savedGames.slice(-5).reverse();
            recentGamesContainer.innerHTML = games.map(game => `
                <div class="game-item">
                    <span class="game-difficulty">${game.difficulty.charAt(0).toUpperCase() + game.difficulty.slice(1)}</span>
                    <span class="game-time">${game.time}</span>
                    <span class="game-date">${this.formatDate(game.timestamp)}</span>
                    <span class="game-status success">Completed</span>
                </div>
            `).join('');
        }
    }
    
    formatDate(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffTime = now - date;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    }
    
    initAccessibility() {
        // Add keyboard navigation support
        this.initKeyboardNavigation();
        
        // Improve focus management
        this.initFocusManagement();
        
        // Add ARIA labels where needed
        this.updateAriaLabels();
    }
    
    initKeyboardNavigation() {
        // Handle keyboard navigation for game elements
        document.addEventListener('keydown', (e) => {
            // Global keyboard shortcuts
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'h':
                        e.preventDefault();
                        window.location.href = '/';
                        break;
                    case 'g':
                        e.preventDefault();
                        window.location.href = 'game.html';
                        break;
                    case 'l':
                        e.preventDefault();
                        window.location.href = 'leaderboard.html';
                        break;
                }
            }
        });
    }
    
    initFocusManagement() {
        // Ensure proper focus management for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // Close any open modals
                document.querySelectorAll('.modal:not(.hidden)').forEach(modal => {
                    modal.classList.add('hidden');
                });
                
                // Close mobile menu
                const navMenu = document.querySelector('.nav-menu.active');
                if (navMenu) {
                    navMenu.classList.remove('active');
                }
            }
        });
    }
    
    updateAriaLabels() {
        // Add missing ARIA labels
        const gameCells = document.querySelectorAll('.game-cell');
        gameCells.forEach((cell, index) => {
            if (!cell.getAttribute('aria-label')) {
                const row = parseInt(cell.dataset.row) + 1;
                const col = parseInt(cell.dataset.col) + 1;
                cell.setAttribute('aria-label', `Cell ${row},${col}`);
            }
        });
    }
    
    // Utility methods
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#dc2626' : type === 'success' ? '#16a34a' : '#2563eb'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        
        // Add animation keyframes if not already present
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Add to document
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.numbersPuzzleMain = new NumbersPuzzleMain();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden, pause any running timers
        if (window.numbersPuzzleGame && window.numbersPuzzleGame.gameTimer) {
            window.numbersPuzzleGame.stopTimer();
        }
    } else {
        // Page is visible, resume timers
        if (window.numbersPuzzleGame && !window.numbersPuzzleGame.gameTimer) {
            // Don't automatically resume, let user decide
        }
    }
});