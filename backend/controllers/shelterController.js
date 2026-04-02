const db = require('../config/db');

const checkInVictim = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const shelter_id = req.user.shelter_id;
        const { victim_id, status } = req.body;

        await connection.beginTransaction();

        // Update VICTIM
        await connection.query(
            'UPDATE VICTIM SET shelter_id = ?, status = COALESCE(?, status) WHERE victim_id = ?',
            [shelter_id, status, victim_id]
        );

        // Update Shelter capacity
        await connection.query(
            'UPDATE SHELTER SET capacity = capacity - 1 WHERE shelter_id = ? AND capacity > 0',
            [shelter_id]
        );

        await connection.commit();
        res.json({ success: true, message: 'Victim checked in successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
};

const updateCapacity = async (req, res) => {
    try {
        const shelter_id = req.user.shelter_id;
        const { capacity } = req.body;

        await db.query(
            'UPDATE SHELTER SET capacity = ? WHERE shelter_id = ?',
            [capacity, shelter_id]
        );
        res.json({ success: true, message: 'Capacity updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { checkInVictim, updateCapacity };
