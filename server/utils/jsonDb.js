const fs = require('fs');
const path = require('path');

const bundledDbPath = path.join(__dirname, '../../data.json');
// Vercel Functions have a read-only filesystem outside /tmp
const dbPath = process.env.VERCEL ? '/tmp/netflix-clone-data.json' : bundledDbPath;

const readDB = () => {
    if (!fs.existsSync(dbPath)) {
        const initial = fs.existsSync(bundledDbPath)
            ? fs.readFileSync(bundledDbPath, 'utf8')
            : JSON.stringify({ users: [], watchHistory: [] });
        fs.writeFileSync(dbPath, initial);
    }
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
};

const writeDB = (data) => {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

module.exports = { readDB, writeDB };
