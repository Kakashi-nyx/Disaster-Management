const db = require('../config/db');

const getDisasters = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vw_public_disasters');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
const getDisasterDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const [disasterRows] = await db.query('SELECT * FROM DISASTER WHERE disaster_id = ?', [id]);
        if(disasterRows.length === 0) return res.status(404).json({ success: false, message: 'Disaster not found' });
        
        const [locationRows] = await db.query('SELECT * FROM LOCATION WHERE disaster_id = ?', [id]);
        
        const [victimStats] = await db.query(`
            SELECT COUNT(v.victim_id) as total_victims 
            FROM VICTIM v
            JOIN LOCATION l ON v.location_id = l.location_id 
            WHERE l.disaster_id = ?
        `, [id]);

        const [operativeStats] = await db.query(`
            SELECT SUM(o.deployed_members) as total_deployed 
            FROM Operates_on o
            JOIN LOCATION l ON o.location_id = l.location_id 
            WHERE l.disaster_id = ?
        `, [id]);

        const stats = {
            total_victims: victimStats[0].total_victims || 0,
            total_deployed: operativeStats[0].total_deployed || 0
        };

        res.json({ success: true, data: { ...disasterRows[0], locations: locationRows, stats } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const searchVictim = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.query;
        if(!name) return res.status(400).json({ success: false, message: 'Name query required' });
        
        const [victims] = await db.query(`
            SELECT v.name, v.age, v.status, s.shelter_name, s.location as shelter_location 
            FROM VICTIM v
            JOIN LOCATION l ON v.location_id = l.location_id
            LEFT JOIN SHELTER s ON v.shelter_id = s.shelter_id
            WHERE l.disaster_id = ? AND v.name LIKE ? LIMIT 5
        `, [id, `%${name}%`]);
        
        res.json({ success: true, data: victims });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const reportMissingPerson = async (req, res) => {
    try {
        const { id } = req.params;
        const { reporter_name, reporter_contact, victim_name, victim_age, victim_gender, last_known_location } = req.body;
        
        await db.query(`
            INSERT INTO MISSING_PERSON_REPORT 
            (disaster_id, reporter_name, reporter_contact, victim_name, victim_age, victim_gender, last_known_location) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [id, reporter_name, reporter_contact, victim_name, victim_age || null, victim_gender, last_known_location]);
        
        res.json({ success: true, message: 'Official missing person report filed.' });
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
module.exports = { getDisasters, getShelters, getDisasterDetails, searchVictim, reportMissingPerson };
