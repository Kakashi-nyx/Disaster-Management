const express = require('express');
const router = express.Router();
const { getDisasters, getShelters } = require('../controllers/publicController');

router.get('/disasters', getDisasters);
router.get('/shelters', getShelters);

module.exports = router;
