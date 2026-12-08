const baseImageUrl = "https://image.tmdb.org/t/p/original";

// Check Auth
if (!localStorage.getItem('token')) {
    window.location.href = '/login.html';
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
});

// Setup Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 100) {
        navbar.classList.add('black-bg');
    } else {
        navbar.classList.remove('black-bg');
    }
});

// Search functionality
const searchIcon = document.getElementById('searchIcon');
const searchInput = document.getElementById('searchInput');
const searchContainer = document.querySelector('.search-container');
const mainContent = document.getElementById('mainContent');
const searchResults = document.getElementById('searchResults');
const searchGrid = document.getElementById('searchGrid');
const gridTitle = document.getElementById('gridTitle');
const navLinks = document.querySelectorAll('.nav-links a[data-section]');

let currentSection = 'home';
let currentHeroMovie = null;
let watchlistIds = new Set();

const SECTION_CONFIGS = {
    home: [
        { title: 'Trending Now', fetch: () => requests.fetchTrending(), isLarge: true },
        { title: 'Action Movies', fetch: () => requests.fetchActionMovies(), isLarge: false },
        { title: 'Comedy Movies', fetch: () => requests.fetchComedyMovies(), isLarge: false },
        { title: 'Horror Movies', fetch: () => requests.fetchHorrorMovies(), isLarge: false },
        { title: 'Romance Movies', fetch: () => requests.fetchRomanceMovies(), isLarge: false },
        { title: 'Documentaries', fetch: () => requests.fetchDocumentaries(), isLarge: false }
    ],
    tv: [
        { title: 'Trending TV Shows', fetch: () => requests.fetchTrendingTv(), isLarge: true },
        { title: 'Popular TV Shows', fetch: () => requests.fetchPopularTv(), isLarge: false },
        { title: 'Top Rated TV Shows', fetch: () => requests.fetchTopRatedTv(), isLarge: false },
        { title: 'Action & Adventure TV', fetch: () => requests.fetchActionTv(), isLarge: false },
        { title: 'Comedy TV Shows', fetch: () => requests.fetchComedyTv(), isLarge: false },
        { title: 'Drama Series', fetch: () => requests.fetchDramaTv(), isLarge: false },
        { title: 'Sci-Fi & Fantasy', fetch: () => requests.fetchSciFiTv(), isLarge: false }
    ],
    movies: [
        { title: 'Popular Movies', fetch: () => requests.fetchPopularMovies(), isLarge: true },
        { title: 'Top Rated Movies', fetch: () => requests.fetchTopRatedMovies(), isLarge: false },
        { title: 'Action Movies', fetch: () => requests.fetchActionMovies(), isLarge: false },
        { title: 'Comedy Movies', fetch: () => requests.fetchComedyMovies(), isLarge: false },
        { title: 'Horror Movies', fetch: () => requests.fetchHorrorMovies(), isLarge: false },
        { title: 'Romance Movies', fetch: () => requests.fetchRomanceMovies(), isLarge: false },
        { title: 'Documentaries', fetch: () => requests.fetchDocumentaries(), isLarge: false }
    ],
    new: [
        { title: 'Trending This Week', fetch: () => requests.fetchTrending(), isLarge: true },
        { title: 'Upcoming Movies', fetch: () => requests.fetchUpcomingMovies(), isLarge: false },
        { title: 'Popular Movies', fetch: () => requests.fetchPopularMovies(), isLarge: false },
        { title: 'Popular TV Shows', fetch: () => requests.fetchPopularTv(), isLarge: false },
        { title: 'Top Rated Movies', fetch: () => requests.fetchTopRatedMovies(), isLarge: false }
    ]
};

// Navigation click handlers
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        switchSection(link.dataset.section);
    });
});

document.getElementById('brandLogo').addEventListener('click', () => {
    switchSection('home');
});

function setActiveNav(section) {
    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.section === section);
    });
}

function switchSection(section) {
    currentSection = section;
    setActiveNav(section);
    searchInput.value = '';
    searchContainer.classList.remove('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (section === 'mylist') {
        loadMyList();
    } else {
        loadSection(section);
    }
}

searchIcon.addEventListener('click', () => {
    searchContainer.classList.toggle('active');
    if (searchContainer.classList.contains('active')) {
        searchInput.focus();
    }
});

let searchTimeout;
searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim();

    if (query.length > 0) {
        searchTimeout = setTimeout(async () => {
            mainContent.style.display = 'none';
            searchResults.style.display = 'block';
            gridTitle.innerText = 'Search Results';
            searchGrid.innerHTML = '<p class="skeleton-text">Searching...</p>';
            try {
                const res = await requests.searchMovies(query);
                renderGrid(res.data || [], 'No results found.');
            } catch (err) {
                console.error(err);
                searchGrid.innerHTML = '<p>Error fetching search results</p>';
            }
        }, 500);
    } else if (currentSection === 'mylist') {
        loadMyList();
    } else {
        mainContent.style.display = 'block';
        searchResults.style.display = 'none';
    }
});

function renderGrid(items, emptyMessage) {
    searchGrid.innerHTML = '';
    const renderable = items.filter(item => item.poster_path || item.backdrop_path || item.posterPath);
    if (renderable.length === 0) {
        searchGrid.innerHTML = `<p style="color:#b3b3b3;">${emptyMessage}</p>`;
        return;
    }

    renderable.forEach(item => {
        const path = item.poster_path || item.backdrop_path || item.posterPath;
        const id = item.id || item.movieId;
        const type = item.media_type || item.mediaType || 'movie';
        const img = document.createElement('img');
        img.src = `${baseImageUrl}${path}`;
        img.className = 'row-poster';
        img.alt = item.name || item.title || 'Poster';
        img.addEventListener('click', () => openVideoModal(id, type));
        searchGrid.appendChild(img);
    });
}

async function syncWatchlistIds() {
    try {
        const res = await requests.fetchWatchlist();
        watchlistIds = new Set((res.data || []).map(item => String(item.movieId)));
    } catch (err) {
        console.error('Error syncing watchlist', err);
    }
}

async function loadMyList() {
    mainContent.style.display = 'none';
    searchResults.style.display = 'block';
    gridTitle.innerText = 'My List';
    searchGrid.innerHTML = '<p class="skeleton-text">Loading My List...</p>';
    try {
        const res = await requests.fetchWatchlist();
        const items = res.data || [];
        watchlistIds = new Set(items.map(item => String(item.movieId)));
        renderGrid(items, 'Your list is empty. Use "+ My List" on a featured title to add it.');
    } catch (err) {
        console.error(err);
        searchGrid.innerHTML = '<p>Error loading My List</p>';
    }
}

// Load section rows and hero
async function loadSection(section = 'home') {
    const config = SECTION_CONFIGS[section] || SECTION_CONFIGS.home;
    mainContent.style.display = 'block';
    searchResults.style.display = 'none';

    const rowsContainer = document.getElementById('rowsContainer');
    rowsContainer.innerHTML = '<div class="row skeleton-row"></div>';

    try {
        const [results] = await Promise.all([
            Promise.all(config.map(row => row.fetch())),
            syncWatchlistIds()
        ]);

        if (currentSection !== section) return;

        const firstRowData = results[0]?.data || [];
        const heroCandidates = firstRowData.filter(m => m.backdrop_path);
        const heroPool = heroCandidates.length > 0 ? heroCandidates : firstRowData;
        const heroMovie = heroPool[Math.floor(Math.random() * heroPool.length)];
        if (heroMovie) {
            setupHero(heroMovie);
        }

        rowsContainer.innerHTML = '';
        config.forEach((rowCfg, idx) => {
            createRow(rowCfg.title, results[idx]?.data || [], rowCfg.isLarge, rowsContainer);
        });

        setupSliders();
    } catch (err) {
        console.error("Error loading data", err);
        document.getElementById('heroTitle').innerText = 'Unable to load titles';
        document.getElementById('heroTitle').classList.remove('skeleton-text');
        document.getElementById('heroDescription').innerText = err.message || 'Please try again later.';
        document.getElementById('heroDescription').classList.remove('skeleton-text');
    }
}

function updateHeroMyListButton() {
    const btn = document.getElementById('heroMyList');
    if (!currentHeroMovie) return;
    const inList = watchlistIds.has(String(currentHeroMovie.id));
    btn.innerHTML = inList
        ? '<i class="fas fa-check"></i> In My List'
        : '<i class="fas fa-plus"></i> My List';
}

function setupHero(movie) {
    currentHeroMovie = movie;
    const hero = document.getElementById('heroBanner');
    if (movie.backdrop_path) {
        hero.style.backgroundImage = `url("${baseImageUrl}${movie.backdrop_path}")`;
    }

    document.getElementById('heroTitle').innerText = movie.title || movie.name || movie.original_name || 'Featured';
    document.getElementById('heroTitle').classList.remove('skeleton-text');

    let desc = movie.overview || '';
    if (desc.length > 150) {
        desc = desc.substring(0, 150) + '...';
    }
    document.getElementById('heroDescription').innerText = desc;
    document.getElementById('heroDescription').classList.remove('skeleton-text');
    updateHeroMyListButton();
}

document.getElementById('heroPlay').addEventListener('click', () => {
    if (!currentHeroMovie) return;
    openVideoModal(currentHeroMovie.id, currentHeroMovie.media_type || 'movie');
});

document.getElementById('heroMyList').addEventListener('click', async () => {
    if (!currentHeroMovie) return;
    const movieId = String(currentHeroMovie.id);
    try {
        if (watchlistIds.has(movieId)) {
            await requests.removeFromWatchlist(movieId);
            watchlistIds.delete(movieId);
        } else {
            await requests.addToWatchlist({
                movieId,
                title: currentHeroMovie.title || currentHeroMovie.name || currentHeroMovie.original_name || 'Untitled',
                posterPath: currentHeroMovie.poster_path || currentHeroMovie.backdrop_path || '',
                mediaType: currentHeroMovie.media_type || 'movie'
            });
            watchlistIds.add(movieId);
        }
        updateHeroMyListButton();
    } catch (err) {
        console.error('Watchlist update error:', err);
    }
});

function createRow(title, movies, isLarge, container) {
    const row = document.createElement('div');
    row.className = 'row';

    const h2 = document.createElement('h2');
    h2.innerText = title;
    row.appendChild(h2);

    const postersContainer = document.createElement('div');
    postersContainer.className = 'row-posters-container';

    const posters = document.createElement('div');
    posters.className = 'row-posters';

    movies.forEach(movie => {
        const imgPath = isLarge ? (movie.poster_path || movie.backdrop_path) : (movie.backdrop_path || movie.poster_path);
        if (!imgPath) return;

        const img = document.createElement('img');
        img.className = `row-poster ${isLarge ? 'row-posterLarge' : ''}`;
        img.src = `${baseImageUrl}${imgPath}`;
        img.alt = movie.name || movie.title || 'Poster';

        img.addEventListener('click', () => {
            openVideoModal(movie.id, movie.media_type || 'movie');
        });

        posters.appendChild(img);
    });

    postersContainer.appendChild(posters);
    row.appendChild(postersContainer);
    container.appendChild(row);
}

// Video Modal Logic
const videoModal = document.getElementById('videoModal');
const closeBtn = document.querySelector('.close-btn');
const videoContainer = document.getElementById('videoContainer');

closeBtn.addEventListener('click', closeVideoModal);
window.addEventListener('click', (e) => {
    if (e.target == videoModal) closeVideoModal();
});

async function openVideoModal(id, type) {
    videoModal.style.display = 'block';
    videoContainer.innerHTML = '<p style="color:white;text-align:center;padding-top:20%;">Loading Trailer...</p>';

    try {
        const res = await requests.fetchVideo(id, type);
        const trailers = (res.data || []).filter(vid => vid.type === 'Trailer' && vid.site === 'YouTube');

        if (trailers.length > 0) {
            const trailer = trailers[0];
            videoContainer.innerHTML = `<iframe src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=0" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
        } else {
            videoContainer.innerHTML = `
            <video controls autoplay name="media">
                <source src="http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" type="video/mp4">
            </video>`;
        }
    } catch (err) {
        videoContainer.innerHTML = '<p style="color:white;text-align:center;padding-top:20%;">Trailer not available</p>';
    }
}

function closeVideoModal() {
    videoModal.style.display = 'none';
    videoContainer.innerHTML = '';
}

loadSection('home');
