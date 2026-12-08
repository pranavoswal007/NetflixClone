const WatchHistory = require('../models/WatchHistory');
const { readDB, writeDB } = require('../utils/jsonDb');

exports.getWatchlist = async (req, res, next) => {
  try {
    if (global.dbMode === 'json') {
      const db = readDB();
      const watchlist = db.watchHistory
        .filter(item => item.user === req.user.id)
        .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
      return res.status(200).json({ success: true, data: watchlist });
    }

    const watchlist = await WatchHistory.find({ user: req.user.id }).sort('-addedAt');
    res.status(200).json({ success: true, data: watchlist });
  } catch (err) {
    next(err);
  }
};

exports.addToWatchlist = async (req, res, next) => {
  try {
    const { movieId, title, posterPath, mediaType } = req.body;

    if (global.dbMode === 'json') {
      const db = readDB();
      const existing = db.watchHistory.find(item => item.user === req.user.id && String(item.movieId) === String(movieId));
      if (existing) {
        return res.status(400).json({ success: false, error: 'Already in watchlist' });
      }
      const item = {
        _id: Date.now().toString(),
        user: req.user.id,
        movieId,
        title,
        posterPath,
        mediaType,
        addedAt: new Date().toISOString()
      };
      db.watchHistory.push(item);
      writeDB(db);
      return res.status(201).json({ success: true, data: item });
    }

    const existing = await WatchHistory.findOne({ user: req.user.id, movieId });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Already in watchlist' });
    }

    const item = await WatchHistory.create({
      user: req.user.id,
      movieId,
      title,
      posterPath,
      mediaType
    });

    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

exports.removeFromWatchlist = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    
    if (global.dbMode === 'json') {
      const db = readDB();
      db.watchHistory = db.watchHistory.filter(item => !(item.user === req.user.id && String(item.movieId) === String(movieId)));
      writeDB(db);
      return res.status(200).json({ success: true, data: {} });
    }

    await WatchHistory.findOneAndDelete({ user: req.user.id, movieId });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
