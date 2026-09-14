const API_URL = 'http://localhost:5001/api';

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
    fetchActionMovies: () => fetchAPI('/movies/category/28'),
    fetchComedyMovies: () => fetchAPI('/movies/category/35'),
    fetchHorrorMovies: () => fetchAPI('/movies/category/27'),
    fetchRomanceMovies: () => fetchAPI('/movies/category/10749'),
    fetchDocumentaries: () => fetchAPI('/movies/category/99'),
    searchMovies: (query) => fetchAPI(`/movies/search?q=${query}`),
    fetchVideo: (id, type) => fetchAPI(`/movies/video/${type}/${id}`)
};
