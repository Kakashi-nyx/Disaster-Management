const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const adminLogin = async (req, res) => {
    try {
        const { username, password } = req.body;

        const [rows] = await db.query('SELECT * FROM SYSTEM_USERS WHERE username = ?', [username]);
        
        if (rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const user = rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);
        
        if (!validPassword) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign({ user_id: user.user_id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '12h' });

        res.json({ success: true, data: { token, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error during admin login' });
    }
};

const officialLogin = async (req, res) => {
    try {
        const { code } = req.body;

        if (!code) {
            return res.status(400).json({ success: false, message: 'Code is required' });
        }

        // Query 1: Check Teams / Mission Code
        const [teamRows] = await db.query(`
            SELECT o.*, d.severity
            FROM Operates_on o
            JOIN LOCATION l ON o.location_id = l.location_id
            JOIN DISASTER d ON l.disaster_id = d.disaster_id
            WHERE o.mission_code = ?
        `, [code]);

        if (teamRows.length > 0) {
            const team = teamRows[0];
            
            // Invalidate mission code if disaster is over
            if (team.severity === 'Resolved') {
                return res.status(401).json({ success: false, message: 'This mission code has expired. The disaster protocol was resolved.' });
            }

            const token = jwt.sign({ 
                role: 'RescueLeader', 
                team_id: team.team_id, 
                location_id: team.location_id 
            }, process.env.JWT_SECRET, { expiresIn: '12h' });
            
            return res.json({ success: true, data: { token, role: 'RescueLeader' } });
        }

        // Query 2: Check Shelters / Facility Code
        const [shelterRows] = await db.query('SELECT * FROM SHELTER WHERE facility_code = ?', [code]);
        if (shelterRows.length > 0) {
            const shelter = shelterRows[0];
            const token = jwt.sign({ 
                role: 'ShelterManager', 
                shelter_id: shelter.shelter_id 
            }, process.env.JWT_SECRET, { expiresIn: '12h' });
            
            return res.json({ success: true, data: { token, role: 'ShelterManager' } });
        }

        res.status(401).json({ success: false, message: 'Invalid mission or facility code' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error during official login' });
    }
};

module.exports = { adminLogin, officialLogin };
