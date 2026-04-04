const db = require('../config/db');

const getMission = async (req, res) => {
    try {
        const { location_id } = req.user;
        const [rows] = await db.query(
            `SELECT l.name AS location_name, l.district, d.*
             FROM LOCATION l
             JOIN DISASTER d ON l.disaster_id = d.disaster_id
             WHERE l.location_id = ?`,
            [location_id]
        );
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const logVictim = async (req, res) => {
    try {
        // Automatically inject location_id from JWT token payload (req.user)
        const location_id = req.user.location_id; 
        const { name, age, gender, injury, status } = req.body;

        const [result] = await db.query(
            'INSERT INTO VICTIM (name, age, gender, injury, status, location_id) VALUES (?, ?, ?, ?, ?, ?)',
            [name, age, gender, injury, status, location_id]
        );
        res.json({ success: true, data: { victim_id: result.insertId } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const utilizeResource = async (req, res) => {
    // Requires transactions
    const connection = await db.getConnection();
    try {
        const { resource_id, disaster_id } = req.body;
        await connection.beginTransaction();

        // Decrement quantity in RESOURCE table
        await connection.query(
            'UPDATE RESOURCE SET quantity = quantity - 1 WHERE resource_id = ? AND quantity > 0',
            [resource_id]
        );

        // Update or insert into Utilize table
        // Use INSERT IGNORE just in case they utilize it multiple times and it's physically one usage record logically
        await connection.query(
            'INSERT IGNORE INTO Utilize (disaster_id, resource_id) VALUES (?, ?)',
            [disaster_id, resource_id]
        );

        await connection.commit();
        res.json({ success: true, message: 'Resource utilized successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
};

const getMissingReports = async (req, res) => {
    try {
        const { location_id } = req.user;
        const [reports] = await db.query(`
            SELECT m.* 
            FROM MISSING_PERSON_REPORT m
            JOIN LOCATION l ON m.disaster_id = l.disaster_id
            WHERE l.location_id = ?
            ORDER BY m.status DESC, m.report_id DESC
        `, [location_id]);
        res.json({ success: true, data: reports });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const markReportFound = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('UPDATE MISSING_PERSON_REPORT SET status = ? WHERE report_id = ?', ['Found', id]);
        res.json({ success: true, message: 'Person verified as safely found!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getMission, logVictim, utilizeResource, getMissingReports, markReportFound };
