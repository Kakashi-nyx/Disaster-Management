const express = require('express');
const router = express.Router();
const { requireRole, verifyToken } = require('../middlewares/authMiddleware');
const { getMission, logVictim, utilizeResource, getMissingReports, markReportFound } = require('../controllers/rescueController');

router.use(verifyToken, requireRole('RescueLeader'));

router.get('/mission', getMission);
router.post('/victim', logVictim);
router.post('/resource/utilize', utilizeResource);
router.get('/missing-reports', getMissingReports);
router.patch('/missing-reports/:id/found', markReportFound);

module.exports = router;
