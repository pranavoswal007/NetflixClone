const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./server/config/db');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.set('trust proxy', 1);
const dbReady = connectDB();

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure database mode is initialized before handling API routes
app.use('/api', async (_req, _res, next) => {
    await dbReady;
    next();
});

// Define Routes
app.use('/api/auth', require('./server/routes/auth'));
app.use('/api/movies', require('./server/routes/movies'));
app.use('/api/user', require('./server/routes/user'));

// Error handling middleware
app.use((err, _req, res, _next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, error: err.message || 'Server Error' });
});

if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
