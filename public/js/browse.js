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

searchIcon.addEventListener('click', () => {
    searchContainer.classList.toggle('active');
    if(searchContainer.classList.contains('active')) {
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
            searchGrid.innerHTML = '<p class="skeleton-text">Searching...</p>';
            try {
                const res = await requests.searchMovies(query);
                renderSearch(res.data);
            } catch (err) {
                console.error(err);
                searchGrid.innerHTML = '<p>Error fetching search results</p>';
            }
        }, 500); // Debounce
    } else {
        mainContent.style.display = 'block';
        searchResults.style.display = 'none';
    }
});

function renderSearch(movies) {
    searchGrid.innerHTML = '';
    movies.forEach(movie => {
        if (!movie.poster_path && !movie.backdrop_path) return;
        const img = document.createElement('img');
        img.src = `${baseImageUrl}${movie.poster_path || movie.backdrop_path}`;
        img.className = 'row-poster';
        img.alt = movie.name || movie.title;
        img.addEventListener('click', () => openVideoModal(movie.id, movie.media_type || 'movie'));
        searchGrid.appendChild(img);
    });
}

// Load Data
async function loadData() {
    try {
        const [trending, action, comedy, horror, romance, docs] = await Promise.all([
            requests.fetchTrending(),
            requests.fetchActionMovies(),
            requests.fetchComedyMovies(),
            requests.fetchHorrorMovies(),
            requests.fetchRomanceMovies(),
            requests.fetchDocumentaries()
        ]);

        // Setup Hero
        const heroMovie = trending.data[Math.floor(Math.random() * trending.data.length)];
        setupHero(heroMovie);

        // Setup Rows
        const rowsContainer = document.getElementById('rowsContainer');
        rowsContainer.innerHTML = ''; // clear skeleton
        
        createRow('Trending Now', trending.data, true, rowsContainer);
        createRow('Action Movies', action.data, false, rowsContainer);
        createRow('Comedy Movies', comedy.data, false, rowsContainer);
        createRow('Horror Movies', horror.data, false, rowsContainer);
        createRow('Romance Movies', romance.data, false, rowsContainer);
        createRow('Documentaries', docs.data, false, rowsContainer);

        setupSliders();

    } catch (err) {
        console.error("Error loading data", err);
    }
}

function setupHero(movie) {
    const hero = document.getElementById('heroBanner');
    hero.style.backgroundImage = `url("${baseImageUrl}${movie.backdrop_path}")`;
    
    document.getElementById('heroTitle').innerText = movie.title || movie.name || movie.original_name;
    document.getElementById('heroTitle').classList.remove('skeleton-text');
    
    let desc = movie.overview;
    if (desc.length > 150) {
        desc = desc.substring(0, 150) + '...';
    }
    document.getElementById('heroDescription').innerText = desc;
    document.getElementById('heroDescription').classList.remove('skeleton-text');

    document.getElementById('heroPlay').addEventListener('click', () => {
        openVideoModal(movie.id, movie.media_type || 'movie');
    });
}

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
        const imgPath = isLarge ? movie.poster_path : movie.backdrop_path;
        if (!imgPath) return;

        const img = document.createElement('img');
        img.className = `row-poster ${isLarge ? 'row-posterLarge' : ''}`;
        img.src = `${baseImageUrl}${imgPath}`;
        img.alt = movie.name || movie.title;
        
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
        const trailers = res.data.filter(vid => vid.type === 'Trailer' && vid.site === 'YouTube');
        
        if (trailers.length > 0) {
            const trailer = trailers[0];
            videoContainer.innerHTML = `<iframe src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=0" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
        } else {
            videoContainer.innerHTML = `
            <video controls autoplay name="media">
                <source src="http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" type="video/mp4">
            </video>`;
        }
    } catch(err) {
        videoContainer.innerHTML = '<p style="color:white;text-align:center;padding-top:20%;">Trailer not available</p>';
    }
}

function closeVideoModal() {
    videoModal.style.display = 'none';
    videoContainer.innerHTML = '';
}

loadData();
