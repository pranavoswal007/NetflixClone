// This controller acts as a proxy/helper if needed, but since we're using TMDB,
// we can also hit TMDB directly from the frontend.
// However, the prompt says: "RESTful API design (/api/movies/trending, /api/movies/search)"
// So we will proxy TMDB requests through our backend.

const TMDB_URL = 'https://api.themoviedb.org/3';

const fetchTMDB = async (endpoint, req) => {
  const url = `${TMDB_URL}${endpoint}?api_key=${process.env.TMDB_API_KEY}&language=en-US`;
  // We use dynamic import for node-fetch if Node < 18, but Node 18+ has native fetch.
  // Assuming native fetch is available.
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch from TMDB');
  }
  return response.json();
};

exports.getTrending = async (req, res, next) => {
  try {
    const data = await fetchTMDB('/trending/all/week', req);
    res.status(200).json({ success: true, data: data.results });
  } catch (err) {
    next(err);
  }
};

exports.getSearch = async (req, res, next) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ success: false, error: 'Query is required' });
    }
    const url = `${TMDB_URL}/search/multi?api_key=${process.env.TMDB_API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=1&include_adult=false`;
    const response = await fetch(url);
    const data = await response.json();
    res.status(200).json({ success: true, data: data.results });
  } catch (err) {
    next(err);
  }
};

exports.getCategory = async (req, res, next) => {
  try {
    const { id } = req.params; // genre id
    const url = `${TMDB_URL}/discover/movie?api_key=${process.env.TMDB_API_KEY}&with_genres=${id}`;
    const response = await fetch(url);
    const data = await response.json();
    res.status(200).json({ success: true, data: data.results });
  } catch (err) {
    next(err);
  }
};

exports.getVideo = async (req, res, next) => {
  try {
      const { id, type } = req.params; // type: movie or tv
      const url = `${TMDB_URL}/${type}/${id}/videos?api_key=${process.env.TMDB_API_KEY}&language=en-US`;
      const response = await fetch(url);
      const data = await response.json();
      res.status(200).json({ success: true, data: data.results });
  } catch(err) {
      next(err);
  }
}
