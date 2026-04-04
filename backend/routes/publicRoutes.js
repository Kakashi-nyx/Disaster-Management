const express = require('express');
const router = express.Router();
const { getDisasters, getShelters, getDisasterDetails, searchVictim, reportMissingPerson } = require('../controllers/publicController');

router.get('/disasters', getDisasters);
router.get('/disaster/:id', getDisasterDetails);
router.get('/disaster/:id/search-victim', searchVictim);
router.post('/disaster/:id/missing-person', reportMissingPerson);
router.get('/shelters', getShelters);

module.exports = router;
