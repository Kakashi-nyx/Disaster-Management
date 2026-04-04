const db = require('../config/db');

const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

// 1. Disaster & Team Dispatch Management
const initializeDisaster = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const { type, date, severity, description, location_name, district, deployments } = req.body;

        await connection.beginTransaction();

        const [disasterRes] = await connection.query(
            'INSERT INTO DISASTER (type, date, severity, description) VALUES (?, ?, ?, ?)',
            [type, date, severity, description]
        );
        const disaster_id = disasterRes.insertId;

        const [locationRes] = await connection.query(
            'INSERT INTO LOCATION (name, district, disaster_id) VALUES (?, ?, ?)',
            [location_name, district, disaster_id]
        );
        const location_id = locationRes.insertId;

        const dispatches = [];
        if (deployments && deployments.length > 0) {
            for (const dep of deployments) {
                const { team_id, members } = dep;
                let mission_code = generateRandomCode();
                let success = false;
                while (!success) {
                    try {
                        await connection.query(
                            'INSERT INTO Operates_on (location_id, team_id, mission_code, deployed_members) VALUES (?, ?, ?, ?)',
                            [location_id, team_id, mission_code, members || 0]
                        );
                        success = true;
                    } catch (err) {
                        if (err.code === 'ER_DUP_ENTRY') mission_code = generateRandomCode();
                        else throw err;
                    }
                }
                
                // Fetch team name for friendly return
                const [teamRow] = await connection.query('SELECT team_name FROM RESCUE_TEAM WHERE team_id = ?', [team_id]);
                dispatches.push({ team_id, team_name: teamRow[0]?.team_name, mission_code, members });
            }
        }

        await connection.commit();
        res.json({ success: true, data: { disaster_id, location_id, dispatches } });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
};

const resolveDisaster = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const { id } = req.params;
        await connection.beginTransaction();

        await connection.query("UPDATE DISASTER SET severity = 'Resolved' WHERE disaster_id = ?", [id]);

        await connection.commit();
        res.json({ success: true, message: 'Disaster resolved.' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
};

const getActiveDisasters = async (req, res) => {
    try {
        const { status } = req.query;
        let query = `
            SELECT d.*, l.name as location_name, l.district, l.location_id,
              (
                SELECT GROUP_CONCAT(CONCAT(t.team_name, ': ', o.mission_code) SEPARATOR ', ')
                FROM Operates_on o
                JOIN RESCUE_TEAM t ON o.team_id = t.team_id
                WHERE o.location_id = l.location_id
              ) as team_codes
            FROM DISASTER d
            LEFT JOIN LOCATION l ON d.disaster_id = l.disaster_id
        `;
        
        if (status !== 'all') {
            query += " WHERE d.severity != 'Resolved'";
        }
        query += " ORDER BY d.date DESC";

        const [rows] = await db.query(query);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const revokeTeamAccess = async (req, res) => {
    try {
        const { team_id } = req.params;
        await db.query('DELETE FROM Operates_on WHERE team_id = ?', [team_id]);
        res.json({ success: true, message: 'Team access revoked successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

// 2. Shelter Management
const createShelter = async (req, res) => {
    try {
        const { shelter_name, capacity, location } = req.body;
        let facility_code = generateRandomCode();
        let attempts = 0; let success = false;
        
        while (!success && attempts < 5) {
            try {
                const [result] = await db.query(
                    'INSERT INTO SHELTER (shelter_name, capacity, location, facility_code) VALUES (?, ?, ?, ?)',
                    [shelter_name, capacity, location, facility_code]
                );
                success = true;
            } catch (err) {
                if (err.code === 'ER_DUP_ENTRY') { facility_code = generateRandomCode(); attempts++; }
                else throw err;
            }
        }
        res.json({ success: true, data: { facility_code } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getShelters = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM SHELTER ORDER BY capacity DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const editShelterCapacity = async (req, res) => {
    try {
        const { id } = req.params;
        const { capacity } = req.body;
        await db.query('UPDATE SHELTER SET capacity = ? WHERE shelter_id = ?', [capacity, id]);
        res.json({ success: true, message: 'Shelter capacity successfully modified.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. Teams
const getTeams = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT t.*, 
            (t.total_members - COALESCE((SELECT SUM(o.deployed_members) FROM Operates_on o 
             JOIN LOCATION l ON o.location_id = l.location_id
             JOIN DISASTER d ON l.disaster_id = d.disaster_id
             WHERE o.team_id = t.team_id AND d.severity != 'Resolved'), 0)) as available_members,
            (SELECT COUNT(*) FROM Operates_on o 
             JOIN LOCATION l ON o.location_id = l.location_id
             JOIN DISASTER d ON l.disaster_id = d.disaster_id
             WHERE o.team_id = t.team_id AND d.severity != 'Resolved') as active_deployments
            FROM RESCUE_TEAM t
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const createTeam = async (req, res) => {
    try {
        const { team_name, leader, contact, specialization, total_members } = req.body;
        const [result] = await db.query(
            'INSERT INTO RESCUE_TEAM (team_name, leader, contact, specialization, total_members) VALUES (?, ?, ?, ?, ?)',
            [team_name, leader, contact, specialization, total_members || 10]
        );
        res.json({ success: true, data: { team_id: result.insertId } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteTeam = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM RESCUE_TEAM WHERE team_id = ?', [id]);
        res.json({ success: true, message: 'Rescue team deleted successfully.' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED') {
            return res.status(400).json({ success: false, message: 'Cannot delete this team because they have active or historical deployment records.' });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. Inventory
const createResource = async (req, res) => {
    try {
        const { resource_name, type, quantity } = req.body;
        const [result] = await db.query(
            'INSERT INTO RESOURCE (resource_name, type, quantity) VALUES (?, ?, ?)',
            [resource_name, type, quantity]
        );
        res.json({ success: true, data: { resource_id: result.insertId } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const patchResource = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;
        await db.query('UPDATE RESOURCE SET quantity = ? WHERE resource_id = ?', [quantity, id]);
        res.json({ success: true, message: 'Resource inventory updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getResources = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM RESOURCE');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 5. Dashboard
const getDashboardStats = async (req, res) => {
    try {
        const [[disastersQuery], [capacityQuery], [victimsQuery], [teamsQuery]] = await Promise.all([
            db.query("SELECT COUNT(*) as count FROM DISASTER WHERE severity != 'Resolved'"),
            db.query("SELECT SUM(capacity) as total_capacity FROM SHELTER"),
            db.query("SELECT COUNT(*) as count FROM VICTIM"),
            db.query("SELECT COUNT(DISTINCT o.team_id) as deployed_count FROM Operates_on o JOIN LOCATION l ON o.location_id = l.location_id JOIN DISASTER d ON l.disaster_id = d.disaster_id WHERE d.severity != 'Resolved'")
        ]);

        res.json({
            success: true,
            data: {
                active_disasters: disastersQuery[0].count,
                total_shelter_capacity: capacityQuery[0].total_capacity || 0,
                recent_victims: victimsQuery[0].count,
                deployed_teams: teamsQuery[0].deployed_count
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    initializeDisaster, resolveDisaster, getActiveDisasters, revokeTeamAccess,
    createShelter, getShelters, editShelterCapacity,
    getTeams, createTeam, deleteTeam,
    createResource, patchResource, getResources,
    getDashboardStats
};
