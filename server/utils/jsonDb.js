const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../../data.json');

const readDB = () => {
    if (!fs.existsSync(dbPath)) {
        fs.writeFileSync(dbPath, JSON.stringify({ users: [], watchHistory: [] }));
    }
    return JSON.parse(fs.readFileSync(dbPath));
};

const writeDB = (data) => {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

module.exports = { readDB, writeDB };
