const express = require('express');
const router = express.Router();
const { requireRole, verifyToken } = require('../middlewares/authMiddleware');
const {
    initializeDisaster, resolveDisaster, getActiveDisasters, revokeTeamAccess,
    createShelter, getShelters, editShelterCapacity,
    getTeams, createTeam, deleteTeam,
    createResource, patchResource, getResources,
    getDashboardStats
} = require('../controllers/adminController');

router.use(verifyToken, requireRole('Admin'));

// Analytics
router.get('/dashboard/stats', getDashboardStats);

// Disasters & Operations
router.get('/disasters', getActiveDisasters);
router.post('/disaster/initialize', initializeDisaster);
router.patch('/disaster/:id/resolve', resolveDisaster);
router.delete('/team/:team_id/revoke', revokeTeamAccess);

// Shelters
router.post('/shelter', createShelter);
router.patch('/shelter/:id', editShelterCapacity);
router.get('/shelters', getShelters);

// Teams
router.post('/team', createTeam);
router.get('/teams', getTeams);
router.delete('/team/:id', deleteTeam);

// Resources
router.post('/resource', createResource);
router.patch('/resource/:id', patchResource);
router.get('/resources', getResources);

module.exports = router;
