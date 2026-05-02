/* ===========================
   APP.JS - SHARED UTILITIES & HOME PAGE
   =========================== */

// Theme Management
class ThemeManager {
    constructor() {
        this.isDark = this.getPreference();
        this.init();
    }

    getPreference() {
        const saved = localStorage.getItem('theme-preference');
        if (saved) return saved === 'dark';
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    init() {
        this.apply();
        document.addEventListener('DOMContentLoaded', () => this.setup());
    }

    apply() {
        const html = document.documentElement;
        if (this.isDark) {
            html.classList.add('dark-mode');
        } else {
            html.classList.remove('dark-mode');
        }
        localStorage.setItem('theme-preference', this.isDark ? 'dark' : 'light');
    }

    setup() {
        const toggleBtn = document.getElementById('themeToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => this.toggle());
            this.updateIcon();
        }
    }

    toggle() {
        this.isDark = !this.isDark;
        this.apply();
        this.updateIcon();
    }

    updateIcon() {
        const icon = document.querySelector('.theme-icon');
        if (icon) {
            icon.textContent = this.isDark ? '☀️' : '🌙';
        }
    }
}

// Toast Notifications
class Toast {
    static show(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            info: 'ℹ'
        };

        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || 'i'}</span>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease-out reverse';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
}

// Local Storage Manager
class StorageManager {
    static KEY_PREFIX = 'moodboard_';

    static saveBoard(board) {
        const key = `${this.KEY_PREFIX}${board.id}`;
        localStorage.setItem(key, JSON.stringify(board));
    }

    static getBoard(id) {
        const key = `${this.KEY_PREFIX}${id}`;
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }

    static getAllBoards() {
        const boards = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(this.KEY_PREFIX)) {
                boards.push(JSON.parse(localStorage.getItem(key)));
            }
        }
        return boards.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    static deleteBoard(id) {
        const key = `${this.KEY_PREFIX}${id}`;
        localStorage.removeItem(key);
    }
}

// Initialize theme manager
const themeManager = new ThemeManager();

// Home page functionality
document.addEventListener('DOMContentLoaded', () => {
    const loadRecentBtn = document.getElementById('loadRecentBtn');
    const recentModal = document.getElementById('recentModal');
    const closeRecentModal = document.getElementById('closeRecentModal');
    const recentBoardsList = document.getElementById('recentBoardsList');

    if (loadRecentBtn) {
        loadRecentBtn.addEventListener('click', () => {
            showRecentBoards();
            recentModal.classList.add('active');
        });
    }

    if (closeRecentModal) {
        closeRecentModal.addEventListener('click', () => {
            recentModal.classList.remove('active');
        });
    }

    if (recentModal) {
        recentModal.addEventListener('click', (e) => {
            if (e.target === recentModal) {
                recentModal.classList.remove('active');
            }
        });
    }

    function showRecentBoards() {
        const boards = StorageManager.getAllBoards();
        recentBoardsList.innerHTML = '';

        if (boards.length === 0) {
            recentBoardsList.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 2rem;">No saved boards yet. Create one to get started!</p>';
            return;
        }

        boards.forEach(board => {
            const boardItem = document.createElement('div');
            boardItem.className = 'board-item';
            const date = new Date(board.timestamp).toLocaleDateString();
            
            boardItem.innerHTML = `
                <div class="board-info">
                    <div class="board-name">${board.title || 'Untitled Board'}</div>
                    <div class="board-date">${date}</div>
                </div>
                <div class="board-actions">
                    <button class="load-board-btn" data-id="${board.id}">📂</button>
                    <button class="delete-board-btn" data-id="${board.id}">🗑️</button>
                </div>
            `;

            const loadBtn = boardItem.querySelector('.load-board-btn');
            const deleteBtn = boardItem.querySelector('.delete-board-btn');

            loadBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                // Send board ID to editor via URL parameter or session storage
                sessionStorage.setItem('load_board_id', board.id);
                window.location.href = '/editor';
            });

            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('Delete this board?')) {
                    StorageManager.deleteBoard(board.id);
                    showRecentBoards();
                    Toast.show('Board deleted', 'info');
                }
            });

            recentBoardsList.appendChild(boardItem);
        });
    }
});
