const db = require('../config/db');

const getDisasters = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vw_public_disasters');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getShelters = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vw_public_shelters');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getDisasters, getShelters };
