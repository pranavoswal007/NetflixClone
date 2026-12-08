// Proxy TMDB requests through our backend.
// Prefer api.tmdb.org because api.themoviedb.org can hit TLS ECONNRESET on some networks,
// falling back to api.themoviedb.org if needed.
const TMDB_BASE_URLS = ['https://api.tmdb.org/3', 'https://api.themoviedb.org/3'];

/**
 * Fetch a TMDB v3 endpoint with automatic base URL fallback.
 * @param {string} endpoint - Path starting with '/' (e.g. '/trending/all/week')
 * @param {Record<string, string | number | boolean>} [params] - Extra query parameters
 * @returns {Promise<any>} Parsed JSON response from TMDB
 */
const fetchTMDB = async (endpoint, params = {}) => {
  const searchParams = new URLSearchParams({
    api_key: process.env.TMDB_API_KEY,
    language: 'en-US',
    ...params
  });

  let lastError;
  for (const baseUrl of TMDB_BASE_URLS) {
    try {
      const response = await fetch(`${baseUrl}${endpoint}?${searchParams.toString()}`);
      if (!response.ok) {
        throw new Error(`TMDB responded with status ${response.status}`);
      }
      return await response.json();
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Failed to fetch from TMDB');
};

/**
 * Create an Express handler that proxies a TMDB list endpoint and optionally tags media_type.
 * @param {string | ((req: import('express').Request) => string)} endpointOrBuilder
 * @param {Record<string, string | number | boolean> | ((req: import('express').Request) => Record<string, string | number | boolean>)} [paramsOrBuilder]
 * @param {string} [defaultMediaType]
 */
const createListHandler = (endpointOrBuilder, paramsOrBuilder = {}, defaultMediaType) => {
  return async (req, res, next) => {
    try {
      const endpoint = typeof endpointOrBuilder === 'function' ? endpointOrBuilder(req) : endpointOrBuilder;
      const params = typeof paramsOrBuilder === 'function' ? paramsOrBuilder(req) : paramsOrBuilder;
      const data = await fetchTMDB(endpoint, params);
      const results = (data.results || []).map(item =>
        defaultMediaType && !item.media_type ? { ...item, media_type: defaultMediaType } : item
      );
      res.status(200).json({ success: true, data: results });
    } catch (err) {
      next(err);
    }
  };
};

exports.getTrending = createListHandler('/trending/all/week');
exports.getPopularMovies = createListHandler('/movie/popular', {}, 'movie');
exports.getTopRatedMovies = createListHandler('/movie/top_rated', {}, 'movie');
exports.getUpcomingMovies = createListHandler('/movie/upcoming', {}, 'movie');
exports.getCategory = createListHandler('/discover/movie', req => ({ with_genres: req.params.id }), 'movie');

exports.getTrendingTv = createListHandler('/trending/tv/week', {}, 'tv');
exports.getPopularTv = createListHandler('/tv/popular', {}, 'tv');
exports.getTopRatedTv = createListHandler('/tv/top_rated', {}, 'tv');
exports.getTvCategory = createListHandler('/discover/tv', req => ({ with_genres: req.params.id }), 'tv');

exports.getSearch = async (req, res, next) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ success: false, error: 'Query is required' });
    }
    const data = await fetchTMDB('/search/multi', {
      query,
      page: 1,
      include_adult: false
    });
    res.status(200).json({ success: true, data: data.results || [] });
  } catch (err) {
    next(err);
  }
};

exports.getVideo = async (req, res, next) => {
  try {
    const { id, type } = req.params; // type: movie or tv
    const data = await fetchTMDB(`/${type}/${id}/videos`);
    res.status(200).json({ success: true, data: data.results || [] });
  } catch (err) {
    next(err);
  }
};
