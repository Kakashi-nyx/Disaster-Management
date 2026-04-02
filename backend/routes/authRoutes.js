const express = require('express');
const router = express.Router();
const { adminLogin, officialLogin } = require('../controllers/authController');

router.post('/admin-login', adminLogin);
router.post('/official-login', officialLogin);

module.exports = router;
