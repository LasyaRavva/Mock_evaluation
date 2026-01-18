const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db.json');

const readDB = () => {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(data);
    }catch(error) {
        console.error('Error reading database:', error);
        return { products: [], orders: [] };
    };
};

const writeDB = (data) => {
    try {
        fs.writeFileSync(DB_PATH,JSON.stringify(data, null, 2), 'utf-8');
        return true;
    } catch(error) {
        console.error('Error writing to database:', error);
        return false;
    }
}

const getCurrentDate = () => {
    const date = new Date();
    return date.toISOString().split('T')[0];
}

const generateId = (items) => {
    return items.length > 0 ? Math.max(...items.map(item => item.id)) + 1 : 1;
}

module.exports = {
    readDB,
    writeDB,
    getCurrentDate,
    generateId
};