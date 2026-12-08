const express = require('express');
const {
  getTrending,
  getSearch,
  getCategory,
  getVideo,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
  getTrendingTv,
  getPopularTv,
  getTopRatedTv,
  getTvCategory
} = require('../controllers/movieController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // Only logged in users can browse movies

router.get('/trending', getTrending);
router.get('/popular', getPopularMovies);
router.get('/top-rated', getTopRatedMovies);
router.get('/upcoming', getUpcomingMovies);
router.get('/search', getSearch);
router.get('/category/:id', getCategory);

router.get('/tv/trending', getTrendingTv);
router.get('/tv/popular', getPopularTv);
router.get('/tv/top-rated', getTopRatedTv);
router.get('/tv/category/:id', getTvCategory);

router.get('/video/:type/:id', getVideo);

module.exports = router;
