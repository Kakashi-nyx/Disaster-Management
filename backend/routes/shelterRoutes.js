const express = require('express');
const router = express.Router();
const { requireRole, verifyToken } = require('../middlewares/authMiddleware');
const { checkInVictim, updateCapacity } = require('../controllers/shelterController');

router.use(verifyToken, requireRole('ShelterManager'));

router.patch('/capacity', updateCapacity);
router.patch('/check-in', checkInVictim);

module.exports = router;
