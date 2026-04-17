const express = require('express');
const router = express.Router();
const { authUser, registerUser, getUserProfile } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/login', authUser);
router.post('/register', protect, authorize('admin', 'kepala_sekolah'), registerUser); // Only admin or kepala_sekolah can create accounts
router.get('/me', protect, getUserProfile);

module.exports = router;
