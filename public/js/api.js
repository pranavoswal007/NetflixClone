const API_URL = '/api';

const fetchAPI = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });
        
        const data = await response.json();

        if (response.status === 401 && !endpoint.startsWith('/auth/')) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login.html';
            throw new Error(data.error || 'Session expired. Please sign in again.');
        }

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

const requests = {
    login: (data) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    signup: (data) => fetchAPI('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),
    fetchTrending: () => fetchAPI('/movies/trending'),
    fetchPopularMovies: () => fetchAPI('/movies/popular'),
    fetchTopRatedMovies: () => fetchAPI('/movies/top-rated'),
    fetchUpcomingMovies: () => fetchAPI('/movies/upcoming'),
    fetchActionMovies: () => fetchAPI('/movies/category/28'),
    fetchComedyMovies: () => fetchAPI('/movies/category/35'),
    fetchHorrorMovies: () => fetchAPI('/movies/category/27'),
    fetchRomanceMovies: () => fetchAPI('/movies/category/10749'),
    fetchDocumentaries: () => fetchAPI('/movies/category/99'),
    fetchTrendingTv: () => fetchAPI('/movies/tv/trending'),
    fetchPopularTv: () => fetchAPI('/movies/tv/popular'),
    fetchTopRatedTv: () => fetchAPI('/movies/tv/top-rated'),
    fetchActionTv: () => fetchAPI('/movies/tv/category/10759'),
    fetchComedyTv: () => fetchAPI('/movies/tv/category/35'),
    fetchDramaTv: () => fetchAPI('/movies/tv/category/18'),
    fetchSciFiTv: () => fetchAPI('/movies/tv/category/10765'),
    searchMovies: (query) => fetchAPI(`/movies/search?q=${encodeURIComponent(query)}`),
    fetchVideo: (id, type) => fetchAPI(`/movies/video/${type}/${id}`),
    fetchWatchlist: () => fetchAPI('/user/watchlist'),
    addToWatchlist: (item) => fetchAPI('/user/watchlist', { method: 'POST', body: JSON.stringify(item) }),
    removeFromWatchlist: (movieId) => fetchAPI(`/user/watchlist/${movieId}`, { method: 'DELETE' })
};
