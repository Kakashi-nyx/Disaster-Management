const express = require('express');
const router = express.Router();
const { requireRole, verifyToken } = require('../middlewares/authMiddleware');
const { getMission, logVictim, utilizeResource } = require('../controllers/rescueController');

router.use(verifyToken, requireRole('RescueLeader'));

router.get('/mission', getMission);
router.post('/victim', logVictim);
router.post('/resource/utilize', utilizeResource);

module.exports = router;
