// Sample movies for "Surprise Me" feature
const sampleMovies = [
    "The Dark Knight",
    "Inception",
    "Parasite",
    "The Shawshank Redemption",
    "Pulp Fiction",
    "The Matrix",
    "Forrest Gump",
    "Interstellar",
    "The Godfather",
    "Spirited Away",
    "Avengers: Endgame",
    "La La Land",
    "Goodfellas",
    "Back to the Future",
    "The Lion King"
];

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    // Show empty state initially
    document.getElementById('emptyState').style.display = 'block';
    
    // Add Enter key support
    document.getElementById('movieInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            getRecommendations();
        }
    });
});

// Fill movie input with tag click
function fillMovie(movieName) {
    const input = document.getElementById('movieInput');
    input.value = movieName;
    input.focus();
}

// Load random movie for "Surprise Me"
function loadRandomMovie() {
    const randomMovie = sampleMovies[Math.floor(Math.random() * sampleMovies.length)];
    fillMovie(randomMovie);
    
    // Show a fun notification
    showNotification(`✨ Try "${randomMovie}"!`, 'info');
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : 'var(--primary)'};
        color: white;
        border-radius: 10px;
        box-shadow: var(--shadow);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// CSS animations for notifications
const style = document.createElement('style');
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

async function getRecommendations() {
    const movie = document.getElementById('movieInput').value.trim();
    
    if (!movie) {
        showNotification('Please enter a movie title', 'error');
        return;
    }
    
    // UI State
    const resultsDiv = document.getElementById('results');
    const loader = document.getElementById('loader');
    const emptyState = document.getElementById('emptyState');
    const noResults = document.getElementById('noResults');
    
    // Hide everything except loader
    resultsDiv.innerHTML = '';
    resultsDiv.style.display = 'none';
    emptyState.style.display = 'none';
    noResults.style.display = 'none';
    loader.style.display = 'block';
    
    try {
        const response = await fetch(
            `http://127.0.0.1:8000/recommend?movie=${encodeURIComponent(movie)}`
        );
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        // Update results header
        document.getElementById('resultsTitle').textContent = `Recommendations for "${movie}"`;
        
        if (!data.results || data.results.length === 0) {
            noResults.style.display = 'block';
            document.getElementById('resultsCount').textContent = '0 movies';
            return;
        }
        
        // Update results count
        document.getElementById('resultsCount').textContent = `${data.results.length} movies found`;
        
        // Clear and show results grid
        resultsDiv.innerHTML = '';
        resultsDiv.style.display = 'grid';
        
        // Create movie cards
        data.results.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'movie-card';
            
            // Calculate similarity percentage for bar
            const similarityPercent = Math.round(item.similarity * 100);
            
            card.innerHTML = `
                <div class="movie-header">
                    <div class="movie-rank">#${index + 1}</div>
                    <h3 class="movie-title">${item.title}</h3>
                </div>
                <div class="movie-body">
                    <div class="movie-genres">
                        ${item.genres.split(' ').filter(g => g).map(genre => 
                            `<span class="genre-tag">${genre}</span>`
                        ).join('')}
                    </div>
                </div>
                <div class="movie-footer">
                    <div class="similarity-score">
                        <span>Match:</span>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${similarityPercent}%"></div>
                        </div>
                        <span class="score-value">${item.similarity}</span>
                    </div>
                    <button class="action-btn" onclick="showMovieDetails('${item.title.replace(/'/g, "\\'")}')">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            `;
            
            // Add staggered animation
            card.style.animation = `fadeInUp 0.5s ease-out ${index * 0.1}s both`;
            resultsDiv.appendChild(card);
        });
        
        // Add fade-in animation
        const fadeStyle = document.createElement('style');
        fadeStyle.textContent = `
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        `;
        document.head.appendChild(fadeStyle);
        
    } catch (error) {
        console.error('Error:', error);
        showNotification('Failed to fetch recommendations. Please try again.', 'error');
        noResults.style.display = 'block';
    } finally {
        loader.style.display = 'none';
    }
}

// Placeholder for movie details (could be extended with API integration)
function showMovieDetails(movieTitle) {
    showNotification(`Details for "${movieTitle}" would open here`, 'info');
    // In a real app, you would fetch and display more movie details
}