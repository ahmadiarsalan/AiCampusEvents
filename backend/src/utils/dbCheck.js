const db = require('../config/database');
const integrity = db.prepare('PRAGMA integrity_check').get();
const foreignKeys = db.prepare('PRAGMA foreign_key_check').all();
console.log(JSON.stringify({ integrity, foreignKeyViolations: foreignKeys.length }, null, 2));
db.close();
