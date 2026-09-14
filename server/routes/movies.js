const express = require('express');
const { getTrending, getSearch, getCategory, getVideo } = require('../controllers/movieController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // Only logged in users can browse movies

router.get('/trending', getTrending);
router.get('/search', getSearch);
router.get('/category/:id', getCategory);
router.get('/video/:type/:id', getVideo);

module.exports = router;
