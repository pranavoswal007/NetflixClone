const express = require('express');
const { getWatchlist, addToWatchlist, removeFromWatchlist } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.route('/watchlist').get(getWatchlist).post(addToWatchlist);
router.route('/watchlist/:movieId').delete(removeFromWatchlist);

module.exports = router;
